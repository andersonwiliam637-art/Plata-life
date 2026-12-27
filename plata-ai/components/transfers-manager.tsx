'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import { ArrowDownUp, CircleAlert, CheckCircle2, Trash2 } from 'lucide-react';
type Account = { id: string; name: string; currency: string };
type Transfer = { id: string; amount: string; occurred_on: string; note: string | null; from_account_id: string; from_account: string; to_account_id: string; to_account: string };
type Props = { accounts: Account[]; onTransferred: () => Promise<void> };
function guatemalaToday() { return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Guatemala' }).format(new Date()); }
const money = (value: number) => new Intl.NumberFormat('es-GT', { style: 'currency', currency: 'GTQ', maximumFractionDigits: 2 }).format(value);

export default function TransfersManager({ accounts, onTransferred }: Props) {
  const [items, setItems] = useState<Transfer[]>([]); const [fromId, setFromId] = useState(''); const [toId, setToId] = useState('');
  const [amount, setAmount] = useState(''); const [date, setDate] = useState(guatemalaToday()); const [note, setNote] = useState('');
  const [loading, setLoading] = useState(true); const [saving, setSaving] = useState(false); const [error, setError] = useState(''); const [message, setMessage] = useState('');
  const load = useCallback(async () => { try { const response = await fetch('/api/transfers', { cache: 'no-store' }); const result = await response.json(); if (!response.ok) throw new Error(result.error || 'No se pudieron cargar las transferencias.'); setItems(result.transfers ?? []); } catch (cause) { setError(cause instanceof Error ? cause.message : 'No se pudieron cargar las transferencias.'); } finally { setLoading(false); } }, []);
  useEffect(() => { void load(); }, [load]);
  const effectiveFromId = accounts.some(account => account.id === fromId) ? fromId : (accounts[0]?.id ?? '');
  const effectiveToId = accounts.some(account => account.id === toId && account.id !== effectiveFromId)
    ? toId
    : (accounts.find(account => account.id !== effectiveFromId)?.id ?? '');
  async function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); setSaving(true); setError(''); setMessage(''); try { const response = await fetch('/api/transfers', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ from_account_id: effectiveFromId, to_account_id: effectiveToId, amount, occurred_on: date, note }) }); const result = await response.json(); if (!response.ok) throw new Error(result.error || 'No se pudo registrar la transferencia.'); setAmount(''); setNote(''); setMessage('Transferencia interna registrada. Los dos saldos se actualizaron.'); await Promise.all([load(), onTransferred()]); } catch (cause) { setError(cause instanceof Error ? cause.message : 'No se pudo registrar la transferencia.'); } finally { setSaving(false); } }
  async function remove(item: Transfer) { if (!window.confirm('¿Eliminar esta transferencia? Se eliminarán juntos los dos registros del movimiento.')) return; setError(''); setMessage(''); try { const response = await fetch('/api/transfers/' + item.id, { method: 'DELETE' }); const result = await response.json(); if (!response.ok) throw new Error(result.error || 'No se pudo eliminar.'); setMessage('Transferencia eliminada y saldos recalculados.'); await Promise.all([load(), onTransferred()]); } catch (cause) { setError(cause instanceof Error ? cause.message : 'No se pudo eliminar la transferencia.'); } }

  return <section className="life-card transfer-manager" id="transferencias">
    <div className="life-card-heading"><div className="life-icon finance"><ArrowDownUp size={20}/></div><div><h3>Transferencias entre mis cuentas</h3><p>Mueve tu dinero dentro de Plata-Life, sin enviar fondos al banco.</p></div></div>
    {error && <div className="life-alert error"><CircleAlert size={16}/>{error}</div>}{message && <div className="life-alert success"><CheckCircle2 size={16}/>{message}</div>}
    {accounts.length < 2 ? <p className="life-empty">Crea al menos dos cuentas para transferir dinero entre ellas.</p> : <form className="life-form transfer-form" onSubmit={submit}>
      <div className="form-two"><label>Desde<select required value={effectiveFromId} onChange={event => setFromId(event.target.value)}>{accounts.map(account => <option key={account.id} value={account.id}>{account.name}</option>)}</select></label><label>Hacia<select required value={effectiveToId} onChange={event => setToId(event.target.value)}>{accounts.map(account => <option key={account.id} value={account.id}>{account.name}</option>)}</select></label></div>
      <div className="form-two"><label>Monto (Q)<input type="number" min="0.01" max="100000000" step="0.01" required value={amount} onChange={event => setAmount(event.target.value)} placeholder="0.00"/></label><label>Fecha<input type="date" required value={date} onChange={event => setDate(event.target.value)}/></label></div>
      <label>Concepto (opcional)<input maxLength={160} value={note} onChange={event => setNote(event.target.value)} placeholder="Ej. Ahorro de quincena"/></label>
      <button className="life-submit" disabled={saving || !effectiveFromId || !effectiveToId || effectiveFromId === effectiveToId}><ArrowDownUp size={16}/>{saving ? 'Registrando…' : 'Transferir entre cuentas'}</button>
      {effectiveFromId === effectiveToId && <small className="life-planning-hint">Selecciona dos cuentas diferentes.</small>}
    </form>}
    <div className="life-list-title">Transferencias recientes</div>
    {loading ? <p className="life-muted">Cargando transferencias…</p> : items.length === 0 ? <p className="life-empty">Todavía no has movido dinero entre tus cuentas.</p> : <div className="life-list">{items.slice(0, 8).map(item => <div className="life-row transfer-row" key={item.id}><span className="row-symbol workout"><ArrowDownUp size={16}/></span><div className="row-main"><b>{item.from_account} → {item.to_account}</b><small>{item.note || 'Transferencia interna'} · {item.occurred_on}</small></div><strong>{money(Number(item.amount))}</strong><button className="life-icon-button" type="button" onClick={() => void remove(item)} aria-label="Eliminar transferencia"><Trash2 size={14}/></button></div>)}</div>}
    <p className="report-footnote">Esto solo cambia tus saldos registrados en la aplicación. No realiza pagos ni transferencias bancarias reales.</p>
  </section>;
}
