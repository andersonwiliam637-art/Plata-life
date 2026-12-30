'use client';

import { FormEvent, useEffect, useState } from "react";
import { Bot, LoaderCircle, Send, Sparkles } from "lucide-react";

type Message = { role: "user" | "assistant"; content: string };
type Suggestion = { kind: "expense" | "income"; amount: number; category: string; note: string; occurred_on: string };
type Account = { id: string; name: string };
type Props = { accounts: Account[]; onTransactionCreated: () => Promise<void> | void };
type Usage = { used: number; limit: number; remaining: number };

export default function PlataAssistant({ accounts, onTransactionCreated }: Props) {
  const [messages, setMessages] = useState<Message[]>([{ role: "assistant" as const, content: "Hola, soy Plata. Puedo ayudarte a entender tus gastos, revisar tus hábitos financieros y preparar movimientos para que tú los confirmes." }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [usage, setUsage] = useState<Usage | null>(null);
  const [suggestion, setSuggestion] = useState<Suggestion | null>(null);
  const [accountId, setAccountId] = useState("");

  async function refreshUsage() {
    const response = await fetch("/api/assistant", { cache: "no-store" });
    if (response.ok) { const data = await response.json(); setUsage(data.usage); }
  }
  useEffect(() => {
    let active = true;
    fetch("/api/assistant", { cache: "no-store" })
      .then(async (response) => response.ok ? response.json() : null)
      .then((data) => { if (active && data?.usage) setUsage(data.usage); })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);
  useEffect(() => {
    if (accounts.length && !accounts.some((account) => account.id === accountId)) setAccountId(accounts[0].id);
  }, [accounts, accountId]);

  async function sendMessage(event: FormEvent) {
    event.preventDefault();
    const message = input.trim();
    if (!message || loading) return;
    const next = [...messages, { role: "user" as const, content: message }].slice(-7);
    setMessages(next); setInput(""); setLoading(true); setError(""); setSuggestion(null);
    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, history: next.slice(0, -1).slice(-6) }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudo consultar al asistente.");
      setMessages((current) => [...current, { role: "assistant" as const, content: String(data.answer ?? "") }].slice(-8));
      setSuggestion(data.suggestion ?? null);
      setUsage(data.usage);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Ocurrió un error.");
      setMessages((current) => [...current, { role: "assistant" as const, content: "No pude completar esa consulta. Inténtalo otra vez." }].slice(-8));
      void refreshUsage();
    } finally { setLoading(false); }
  }

  async function confirmSuggestion() {
    if (!suggestion) return;
    if (!accountId) { setError("Crea o selecciona una cuenta antes de registrar el movimiento."); return; }
    setSaving(true); setError("");
    try {
      const response = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...suggestion, kind: suggestion.kind, account_id: accountId, amount: suggestion.amount, category: suggestion.category, note: suggestion.note, occurred_on: suggestion.occurred_on }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudo guardar el movimiento.");
      setSuggestion(null);
      setMessages((current) => [...current, { role: "assistant" as const, content: "Listo. Registré el movimiento después de tu confirmación." }].slice(-8));
      await onTransactionCreated();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No se pudo registrar.");
    } finally { setSaving(false); }
  }

  return <section className="ai-tool assistant-tool" id="assistant" aria-labelledby="assistant-title">
    <div className="ai-tool-heading">
      <span className="ai-tool-icon assistant-icon"><Bot size={19}/></span>
      <div><h3 id="assistant-title">Plata · Tu asistente financiero</h3><p>Pregunta por tus gastos o pide ayuda para organizar tus movimientos.</p></div>
    </div>
    {usage && <div className="ai-usage">Consultas este mes: <b>{usage.used}/{usage.limit}</b> · Incluido en tu plan</div>}
    <div className="assistant-messages" aria-live="polite">
      {messages.map((message, index) => <div className={message.role === "user" ? "assistant-message user-message" : "assistant-message bot-message"} key={index}>
        {message.role === "assistant" && <Sparkles size={15}/>}<span>{message.content}</span>
      </div>)}
      {loading && <div className="assistant-message bot-message"><LoaderCircle size={15} className="ai-spin"/>Pensando…</div>}
    </div>
    {suggestion && <div className="assistant-suggestion">
      <b>Movimiento preparado para tu revisión</b>
      <p>{suggestion.kind === "expense" ? "Gasto" : "Ingreso"} · Q{suggestion.amount.toFixed(2)} · {suggestion.category} · {suggestion.occurred_on}</p>
      {suggestion.note && <small>{suggestion.note}</small>}
      <label>Registrar en<select value={accountId} onChange={(event) => setAccountId(event.target.value)}>{accounts.map((account) => <option key={account.id} value={account.id}>{account.name}</option>)}</select></label>
      <button className="life-submit" type="button" onClick={() => void confirmSuggestion()} disabled={saving || !accounts.length}>{saving ? "Guardando…" : "Confirmar y registrar"}</button>
      <button className="ai-text-button" type="button" onClick={() => setSuggestion(null)}>Cancelar</button>
    </div>}
    {error && <p className="ai-error" role="alert">{error}</p>}
    <form className="assistant-input" onSubmit={sendMessage}>
      <textarea value={input} onChange={(event) => setInput(event.target.value)} placeholder="Ej. ¿En qué categoría gasté más este mes?" maxLength={1200} rows={2}/>
      <button type="submit" aria-label="Enviar pregunta" disabled={loading || !input.trim() || (usage !== null && usage.remaining <= 0)}><Send size={17}/></button>
    </form>
    <p className="ai-disclaimer">Plata solo consulta tus datos y prepara propuestas. No mueve dinero ni registra operaciones sin tu confirmación.</p>
  </section>;
}
