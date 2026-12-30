'use client';

import { FormEvent, useEffect, useState } from "react";
import { Camera, CheckCircle2, LoaderCircle, ScanLine } from "lucide-react";

type Draft = { merchant: string; amount: string; currency: string; date: string; category: string; note: string; account_id: string | null };
type Props = { accountId: string; onTransactionCreated: () => Promise<void> | void };
type Usage = { used: number; limit: number; remaining: number };

async function optimizeReceiptImage(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("No se pudo preparar la imagen.");
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.82));
    if (!blob || blob.size > 3_000_000) throw new Error("La foto sigue siendo demasiado pesada. Intenta tomarla con menor resolución.");
    return new File([blob], "comprobante.jpg", { type: "image/jpeg", lastModified: Date.now() });
  } finally {
    bitmap.close();
  }
}

export default function ReceiptScanner({ accountId, onTransactionCreated }: Props) {
  const [file, setFile] = useState<File | null>(null);
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [usage, setUsage] = useState<Usage | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [duplicate, setDuplicate] = useState(false);

  async function refreshUsage() {
    const response = await fetch("/api/receipts/scan", { cache: "no-store" });
    if (response.ok) {
      const data = await response.json();
      setUsage(data.usage);
    }
  }
  useEffect(() => {
    let active = true;
    fetch("/api/receipts/scan", { cache: "no-store" })
      .then(async (response) => response.ok ? response.json() : null)
      .then((data) => { if (active && data?.usage) setUsage(data.usage); })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);

  async function scan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file || !consent) return;
    setLoading(true); setError(""); setNotice(""); setDraft(null);
    try {
      const form = new FormData();
      const optimized = await optimizeReceiptImage(file);
      form.append("file", optimized);
      form.append("consent", "true");
      if (accountId) form.append("account_id", accountId);
      const response = await fetch("/api/receipts/scan", { method: "POST", body: form });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudo leer el comprobante.");
      setDraft(data.draft);
      setDuplicate(Boolean(data.possibleDuplicate));
      setUsage(data.usage);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No se pudo escanear.");
      void refreshUsage();
    } finally { setLoading(false); }
  }

  async function saveDraft() {
    if (!draft) return;
    const amount = Number(draft.amount);
    if (!Number.isFinite(amount) || amount <= 0) { setError("Revisa el total antes de guardar."); return; }
    setSaving(true); setError(""); setNotice("");
    try {
      const response = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "expense", amount, category: draft.category, note: [draft.merchant, draft.note].filter(Boolean).join(" · ").slice(0, 160), occurred_on: draft.date, account_id: draft.account_id || accountId || undefined }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudo registrar el gasto.");
      setDraft(null); setFile(null); setConsent(false); setDuplicate(false);
      setNotice("Gasto registrado en tus movimientos.");
      await refreshUsage();
      await onTransactionCreated();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No se pudo registrar el gasto.");
    } finally { setSaving(false); }
  }

  return <section className="ai-tool receipt-tool" aria-labelledby="receipt-title">
    <div className="ai-tool-heading">
      <span className="ai-tool-icon"><ScanLine size={19}/></span>
      <div><h4 id="receipt-title">Escanear factura o recibo</h4><p>Registra gastos sin escribirlos desde cero.</p></div>
    </div>
    {usage && <div className="ai-usage">Escaneos este mes: <b>{usage.used}/{usage.limit}</b> · Incluido en tu plan</div>}
    <form onSubmit={scan} className="ai-tool-form">
      <label className="receipt-file"><Camera size={18}/><span>{file ? file.name : "Tomar foto o elegir imagen"}</span>
        <input type="file" accept="image/jpeg,image/png,image/webp" capture="environment" onChange={(event) => { setFile(event.target.files?.[0] ?? null); setDraft(null); setError(""); }} />
      </label>
      <label className="ai-consent"><input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)}/> Autorizo enviar esta imagen a Google Gemini para leerla. Plata-Life no guardará la foto.</label>
      <button className="life-submit" type="submit" disabled={!file || !consent || loading || (usage !== null && usage.remaining <= 0)}>
        {loading ? <LoaderCircle size={17} className="ai-spin"/> : <ScanLine size={17}/>}
        {loading ? "Leyendo comprobante…" : "Escanear comprobante"}
      </button>
    </form>
    {error && <p className="ai-error" role="alert">{error}</p>}
    {notice && <p className="ai-success"><CheckCircle2 size={16}/>{notice}</p>}
    {draft && <div className="receipt-review">
      <h5>Revisa los datos extraídos</h5>
      {duplicate && <p className="ai-warning">Encontramos un movimiento con la misma fecha y total. Comprueba que no sea un duplicado antes de continuar.</p>}
      {draft.currency !== "GTQ" && <p className="ai-warning">La factura parece estar en {draft.currency}. Plata-Life registra en GTQ: convierte el importe y corrige el total antes de guardar.</p>}
      <label>Comercio<input value={draft.merchant} onChange={(event) => setDraft({ ...draft, merchant: event.target.value })} maxLength={120}/></label>
      <div className="ai-review-grid">
        <label>Total a registrar en GTQ<input type="number" min="0.01" step="0.01" value={draft.amount} onChange={(event) => setDraft({ ...draft, amount: event.target.value })}/></label>
        <label>Fecha<input type="date" value={draft.date} onChange={(event) => setDraft({ ...draft, date: event.target.value })}/></label>
      </div>
      <label>Categoría<select value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value })}>{["Comida","Transporte","Vivienda","Salud","Fitness","Compras","Servicios","Otros"].map((item) => <option key={item}>{item}</option>)}</select></label>
      <label>Nota<input value={draft.note} onChange={(event) => setDraft({ ...draft, note: event.target.value })} maxLength={140}/></label>
      <button type="button" className="life-submit" onClick={() => void saveDraft()} disabled={saving}>{saving ? "Guardando…" : "Confirmar y registrar gasto"}</button>
      <button type="button" className="ai-text-button" onClick={() => setDraft(null)}>Descartar lectura</button>
    </div>}
  </section>;
}
