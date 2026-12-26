'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import { BellRing, CalendarClock, CheckCircle2, CircleAlert, Plus, Trash2 } from 'lucide-react';
type Account = { id: string; name: string; currency: string };
type RecurringItem = { id: string; description: string; transaction_type: 'income' | 'expense'; amount: string; currency: string; frequency: string; next_due_on: string; reminder_days: number; account_id: string; account_name: string; category: string; days_until: number | string };
type Props = { accounts: Account[]; onTransactionCreated: () => Promise<void> };
function guatemalaToday() { return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Guatemala' }).format(new Date()); }
const money = (value: number) => new Intl.NumberFormat('es-GT', { style: 'currency', currency: 'GTQ', maximumFractionDigits: 2 }).format(value);
const frequencyNames: Record<string, string> = { weekly: 'Cada semana', biweekly: 'Cada quincena', monthly: 'Cada mes', yearly: 'Cada año' };

export default function RecurringManager({ accounts, onTransactionCreated }: Props) {
  const [items, setItems] = useState<RecurringItem[]>([]); const [description, setDescription] = useState(''); const [type, setType] = useState<'expense' | 'income'>('expense');
  const [amount, setAmount] = useState(''); const [accountId, setAccountId] = useState(''); const [category, setCategory] = useState('Servicios'); const [frequency, setFrequency] = useState('monthly');
  const [nextDue, setNextDue] = useState(guatemalaToday()); const [reminderDays, setReminderDays] = useState('3'); const [loading, setLoading] = useState(true); const [saving, setSaving] = useState(false); const [error, setError] = useState(''); const [message, setMessage] = useState(''); const [payingId, setPayingId] = useState<string | null>(null);
  const load = useCallback(async () => { setLoading(true); try { const response = await fetch('/api/recurring', { cache: 'no-store' }); const result = await response.json(); if (!response.ok) throw new Error(result.error || 'No se pudieron cargar los recordatorios.'); setItems(result.items ?? []); } catch (cause) { setError(cause instanceof Error ? cause.message : 'No se pudieron cargar los recordatorios.'); } finally { setLoading(false); } }, []);
  useEffect(() => { void load(); }, [load]);
  useEffect(() => { if (!accountId && accounts[0]) setAccountId(accounts[0].id); }, [accounts, accountId]);
  async function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); setSaving(true); setError(''); setMessage(''); try { const response = await fetch('/api/recurring', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ description, transaction_type: type, amount, account_id: accountId, category, frequency, next_due_on: nextDue, reminder_days: Number(reminderDays) }) }); const result = await response.json(); if (!response.ok) throw new Error(result.error || 'No se pudo crear el recordatorio.'); setDescription(''); setAmount(''); setMessage('Recordatorio creado.'); await load(); } catch (cause) { setError(cause instanceof Error ? cause.message : 'No se pudo crear el recordatorio.'); } finally { setSaving(false); } }
  async function markPaid(item: RecurringItem) {
    if (payingId) return;
    if (!window.confirm('¿Registrar Q' + Number(item.amount).toFixed(2) + ' como ' + (item.transaction_type === 'expense' ? 'gasto' : 'ingreso') + ' y avanzar la próxima fecha?')) return;
    setPayingId(item.id); setError(''); setMessage('');
    try {
      const response = await fetch('/api/recurring/' + item.id + '/pay', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ expected_due_on: item.next_due_on }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'No se pudo registrar el movimiento.');
      setMessage('Movimiento registrado. Próxima fecha: ' + result.next_due_on + '.');
      await Promise.all([load(), onTransactionCreated()]);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo registrar el movimiento.');
    } finally { setPayingId(null); }
  }
  async function deactivate(item: RecurringItem) { if (!window.confirm('¿Desactivar el recordatorio "' + item.description + '"?')) return; setError(''); try { const response = await fetch('/api/recurring/' + item.id, { method: 'DELETE' }); const result = await response.json(); if (!response.ok) throw new Error(result.error || 'No se pudo desactivar.'); setMessage('Recordatorio desactivado.'); await load(); } catch (cause) { setError(cause instanceof Error ? cause.message : 'No se pudo desactivar el recordatorio.'); } }
  const dueItems = items.filter(item => Number(item.days_until) <= item.reminder_days);
  return <section className="life-card recurring-manager" id="recordatorios">
    <div className="life-card-heading"><div className="life-icon finance"><CalendarClock size={20}/></div><div><h3>Pagos e ingresos recurrentes</h3><p>Programa fechas y recibe avisos dentro de la aplicación.</p></div></div>
    {dueItems.length > 0 && <div className="recurring-alerts"><div className="recurring-alert-title"><BellRing size={16}/> {dueItems.length} aviso(s) requieren tu atención</div>{dueItems.map(item => { const days = Number(item.days_until); return <p key={item.id}>{item.description}: {days < 0 ? 'vencido hace ' + Math.abs(days) + ' día(s)' : days === 0 ? 'vence hoy' : 'vence en ' + days + ' día(s)'}.</p>; })}</div>}
    {error && <div className="life-alert error"><CircleAlert size={16}/>{error}</div>}{message && <div className="life-alert success"><CheckCircle2 size={16}/>{message}</div>}
    <form className="life-form recurring-form" onSubmit={submit}>
      <label>Nombre<input required minLength={2} maxLength={120} value={description} onChange={event => setDescription(event.target.value)} placeholder="Ej. Internet, alquiler, salario"/></label>
      <div className="segmented"><button type="button" className={type === 'expense' ? 'selected' : ''} onClick={() => { setType('expense'); setCategory('Servicios'); }}>Pago</button><button type="button" className={type === 'income' ? 'selected' : ''} onClick={() => { setType('income'); setCategory('Ingreso'); }}>Ingreso</button></div>
      <div className="form-two"><label>Monto (Q)<input type="number" min="0.01" max="100000000" step="0.01" required value={amount} onChange={event => setAmount(event.target.value)} placeholder="0.00"/></label><label>Frecuencia<select value={frequency} onChange={event => setFrequency(event.target.value)}><option value="weekly">Semanal</option><option value="biweekly">Quincenal</option><option value="monthly">Mensual</option><option value="yearly">Anual</option></select></label></div>
      <div className="form-two"><label>Cuenta<select required value={accountId} onChange={event => setAccountId(event.target.value)}>{accounts.map(account => <option key={account.id} value={account.id}>{account.name}</option>)}</select></label><label>Próxima fecha<input type="date" required value={nextDue} onChange={event => setNextDue(event.target.value)}/></label></div>
      <div className="form-two"><label>Categoría<select value={category} onChange={event => setCategory(event.target.value)}>{(type === 'income' ? ['Ingreso', 'Salario', 'Trabajo', 'Ventas', 'Otros'] : ['Comida', 'Transporte', 'Vivienda', 'Salud', 'Fitness', 'Compras', 'Servicios', 'Otros']).map(value => <option key={value}>{value}</option>)}</select></label><label>Avisar con<select value={reminderDays} onChange={event => setReminderDays(event.target.value)}><option value="0">El día de vencimiento</option><option value="1">1 día antes</option><option value="3">3 días antes</option><option value="7">7 días antes</option><option value="14">14 días antes</option></select></label></div>
      <button className="life-submit" disabled={saving || accounts.length === 0}><Plus size={16}/>{saving ? 'Guardando…' : 'Crear recordatorio'}</button>
    </form>
    <div className="life-list-title">Próximos compromisos</div>
    {loading ? <p className="life-muted">Cargando recordatorios…</p> : items.length === 0 ? <p className="life-empty">Programa pagos como alquiler, internet, teléfono o ingresos de quincena para mantenerlos bajo control.</p> : <div className="life-list">{items.map(item => { const days = Number(item.days_until); return <div className="life-row recurring-row" key={item.id}><span className={'row-symbol ' + (item.transaction_type === 'income' ? 'income' : 'expense')}><CalendarClock size={16}/></span><div className="row-main"><b>{item.description}</b><small>{item.account_name} · {item.category} · {frequencyNames[item.frequency]} · {item.next_due_on}</small><small className={days <= item.reminder_days ? 'due-text' : ''}>{days < 0 ? 'Vencido hace ' + Math.abs(days) + ' día(s)' : days === 0 ? 'Vence hoy' : 'Faltan ' + days + ' día(s)'}</small></div><strong className={item.transaction_type === 'income' ? 'positive' : 'negative'}>{money(Number(item.amount))}</strong><div className="recurring-actions"><button type="button" disabled={payingId !== null} onClick={() => void markPaid(item)}>{payingId === item.id ? 'Registrando…' : 'Registrar ' + (item.transaction_type === 'income' ? 'ingreso' : 'pago')}</button><button type="button" className="subtle" onClick={() => void deactivate(item)} aria-label="Desactivar recordatorio"><Trash2 size={14}/></button></div></div>; })}</div>}
    <p className="report-footnote">Los avisos aparecen al abrir Plata-Life. No se envían notificaciones push ni se hacen cargos automáticos a tu banco.</p>
  </section>;
}
