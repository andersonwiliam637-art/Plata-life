type GeminiPart = { text: string } | { inlineData: { mimeType: string; data: string } };

export async function generateGeminiJson<T>(args: { prompt: string; schema: Record<string, unknown>; image?: { mimeType: string; base64: string } }): Promise<{ data: T; inputTokens: number; outputTokens: number }> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_NOT_CONFIGURED");
  if (process.env.GEMINI_PAID_TIER_CONFIRMED !== "true") throw new Error("GEMINI_PAID_TIER_REQUIRED");
  const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
  const parts: GeminiPart[] = [{ text: args.prompt }];
  if (args.image) parts.push({ inlineData: { mimeType: args.image.mimeType, data: args.image.base64 } });
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
    body: JSON.stringify({ contents: [{ role: "user", parts }], generationConfig: { temperature: 0.1, maxOutputTokens: 900, responseMimeType: "application/json", responseSchema: args.schema } }),
    signal: AbortSignal.timeout(30000),
    cache: "no-store",
  });
  if (response.status === 429) throw new Error("GEMINI_RATE_LIMIT");
  if (!response.ok) {
    const body = await response.text();
    console.error("Gemini request failed", response.status, body.slice(0, 500));
    throw new Error("GEMINI_UPSTREAM_ERROR");
  }
  const payload = await response.json() as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>; usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number } };
  const text = payload.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("").trim();
  if (!text) throw new Error("GEMINI_EMPTY_RESPONSE");
  let data: T;
  try { data = JSON.parse(text) as T; } catch { throw new Error("GEMINI_INVALID_JSON"); }
  return { data, inputTokens: Number(payload.usageMetadata?.promptTokenCount ?? 0), outputTokens: Number(payload.usageMetadata?.candidatesTokenCount ?? 0) };
}
