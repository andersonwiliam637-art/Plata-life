'use client';
import { useCallback, useEffect, useState } from 'react';
import { Activity, ArrowDownLeft, ArrowUpRight, CheckCircle2, CircleAlert, Dumbbell, Plus, Wallet } from 'lucide-react';
import FinancePlanning from '@/components/finance-planning';
import ReceiptScanner from '@/components/receipt-scanner';
import PlataAssistant from '@/components/plata-assistant';
import AccountManager, { type FinancialAccount } from '@/components/account-manager';
import RoutineManager from '@/components/routine-manager';
import GuidedRoutines from '@/components/guided-routines';
import TransfersManager from '@/components/transfers-manager';
import RecurringManager from '@/components/recurring-manager';
import FinancialReports from '@/components/financial-reports';
import SubscriptionPanel from '@/components/subscription-panel';
import LatamRecipes from '@/components/latam-recipes';
import type { PlanCode } from '@/lib/billing/plans';

type Transaction = { id:string; account_id:string; account_name?:string; kind:'income'|'expense'; amount:string; category:string; note:string|null; occurred_on:string };
type Workout = { id:string; title:string; duration_minutes:number; notes:string|null; completed_on:string };
const today = () => new Intl.DateTimeFormat('en-CA',{timeZone:'America/Guatemala'}).format(new Date());
const money = (n:number) => new Intl.NumberFormat('es-GT',{style:'currency',currency:'GTQ',maximumFractionDigits:2}).format(n);
export default function LifeWorkspace(){
 const [transactions,setTransactions]=useState<Transaction[]>([]),[workouts,setWorkouts]=useState<Workout[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState(''),[notice,setNotice]=useState('');
 const [kind,setKind]=useState<'expense'|'income'>('expense'),[amount,setAmount]=useState(''),[category,setCategory]=useState('Comida'),[note,setNote]=useState(''),[date,setDate]=useState(today());
 const [title,setTitle]=useState('Entrenamiento general'),[duration,setDuration]=useState('45'),[workoutNotes,setWorkoutNotes]=useState(''),[workoutDate,setWorkoutDate]=useState(today()),[saving,setSaving]=useState(false);
 const [editingTransactionId,setEditingTransactionId]=useState<string|null>(null),[editingWorkoutId,setEditingWorkoutId]=useState<string|null>(null);
 const [monthlySummary,setMonthlySummary]=useState({income:0,expense:0}),[workoutCount,setWorkoutCount]=useState(0);
 const [accounts,setAccounts]=useState<FinancialAccount[]>([]),[selectedAccountId,setSelectedAccountId]=useState('');
 const [planningRefresh,setPlanningRefresh]=useState(0);
 const [billing,setBilling]=useState<{plan:PlanCode;status:string;currentPeriodEnd:string|null;cancelAtPeriodEnd:boolean;loading:boolean}>({plan:'free',status:'loading',currentPeriodEnd:null,cancelAtPeriodEnd:false,loading:true});
 const load=useCallback(async()=>{try{const [tr,wo,ac]=await Promise.all([fetch('/api/transactions',{cache:'no-store'}),fetch('/api/workouts',{cache:'no-store'}),fetch('/api/accounts',{cache:'no-store'})]);const tj=await tr.json(),wj=await wo.json(),aj=await ac.json();setError('');if(!tr.ok)throw new Error(tj.error||'Error cargando finanzas.');if(!wo.ok)throw new Error(wj.error||'Error cargando entrenamientos.');if(!ac.ok)throw new Error(aj.error||'Error cargando cuentas.');setTransactions(tj.transactions||[]);setWorkouts(wj.workouts||[]);setMonthlySummary({income:Number(tj.summary?.income??0),expense:Number(tj.summary?.expense??0)});setWorkoutCount(Number(wj.totalCount??wj.workouts?.length??0));setAccounts(aj.accounts||[]);setSelectedAccountId(current=>current&&aj.accounts?.some((a:FinancialAccount)=>a.id===current)?current:(aj.accounts?.[0]?.id??''));}catch(e){setError(e instanceof Error?e.message:'No se pudieron cargar los datos.');}finally{setLoading(false);}},[]);
 const refreshFinancialData=useCallback(async()=>{await load();setPlanningRefresh(value=>value+1);},[load]);
 useEffect(()=>{void load();},[load]);
 useEffect(()=>{let active=true;void (async()=>{try{const response=await fetch('/api/billing',{cache:'no-store'});if(!response.ok)throw new Error('billing unavailable');const data=await response.json();if(active&&['free','pro','premium'].includes(data.plan))setBilling({plan:data.plan,status:String(data.status??'free'),currentPeriodEnd:data.currentPeriodEnd??null,cancelAtPeriodEnd:Boolean(data.cancelAtPeriodEnd),loading:false});}catch{if(active)setBilling(current=>({...current,status:'unavailable',loading:false}));}})();return()=>{active=false;};},[]);
 const summary={...monthlySummary,balance:monthlySummary.income-monthlySummary.expense};
 async function createAccountFromManager(account:FinancialAccount){setAccounts(current=>[...current,account]);setSelectedAccountId(account.id);setNotice('Cuenta creada correctamente.');}
 function archiveAccountFromManager(accountId:string){const next=accounts.filter(account=>account.id!==accountId);setAccounts(next);if(selectedAccountId===accountId)setSelectedAccountId(next[0]?.id??'');}
 async function addTransaction(e:React.FormEvent){
  e.preventDefault();setSaving(true);setNotice('');setError('');
  try{
    const endpoint=editingTransactionId?'/api/transactions/'+editingTransactionId:'/api/transactions';
    const r=await fetch(endpoint,{method:editingTransactionId?'PATCH':'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind,amount,category,note,occurred_on:date,account_id:selectedAccountId||undefined})});
    const j=await r.json();if(!r.ok)throw new Error(j.error||'No se pudo guardar.');
    setTransactions(prev=>editingTransactionId?prev.map(item=>item.id===editingTransactionId?j.transaction:{...item,...j.transaction}):[j.transaction,...prev]);
    await refreshFinancialData();
    setEditingTransactionId(null);setAmount('');setNote('');setNotice(editingTransactionId?'Movimiento actualizado.':'Movimiento guardado correctamente.');
  }catch(e){setError(e instanceof Error?e.message:'No se pudo guardar.');}finally{setSaving(false);}
}
 async function addWorkout(e:React.FormEvent){
  e.preventDefault();setSaving(true);setNotice('');setError('');
  try{
    const endpoint=editingWorkoutId?'/api/workouts/'+editingWorkoutId:'/api/workouts';
    const r=await fetch(endpoint,{method:editingWorkoutId?'PATCH':'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({title,duration_minutes:duration,notes:workoutNotes,completed_on:workoutDate})});
    const j=await r.json();if(!r.ok)throw new Error(j.error||'No se pudo guardar.');
    setWorkouts(prev=>editingWorkoutId?prev.map(item=>item.id===editingWorkoutId?j.workout:{...item,...j.workout}):[j.workout,...prev]);
    await load();
    setEditingWorkoutId(null);setWorkoutNotes('');setNotice(editingWorkoutId?'Entrenamiento actualizado.':'Entrenamiento registrado. ¡Buen trabajo!');
  }catch(e){setError(e instanceof Error?e.message:'No se pudo guardar.');}finally{setSaving(false);}
}

 function editTransaction(t:Transaction){setEditingTransactionId(t.id);setSelectedAccountId(t.account_id);setKind(t.kind);setAmount(t.amount);setCategory(t.category);setNote(t.note||'');setDate(t.occurred_on);setNotice('Editando movimiento.');}
 function cancelTransactionEdit(){setEditingTransactionId(null);setAmount('');setNote('');setNotice('Edición cancelada.');}
 async function deleteTransaction(t:Transaction){if(!window.confirm('¿Eliminar este movimiento?'))return;setError('');setNotice('');try{const r=await fetch('/api/transactions/'+t.id,{method:'DELETE'});const j=await r.json();if(!r.ok)throw new Error(j.error||'No se pudo eliminar.');setTransactions(prev=>prev.filter(item=>item.id!==t.id));await refreshFinancialData();setNotice('Movimiento eliminado.');}catch(e){setError(e instanceof Error?e.message:'No se pudo eliminar.');}}
 function editWorkout(w:Workout){setEditingWorkoutId(w.id);setTitle(w.title);setDuration(String(w.duration_minutes));setWorkoutNotes(w.notes||'');setWorkoutDate(w.completed_on);setNotice('Editando entrenamiento.');}
 function cancelWorkoutEdit(){setEditingWorkoutId(null);setWorkoutNotes('');setNotice('Edición cancelada.');}
 async function deleteWorkout(w:Workout){if(!window.confirm('¿Eliminar este entrenamiento?'))return;setError('');setNotice('');try{const r=await fetch('/api/workouts/'+w.id,{method:'DELETE'});const j=await r.json();if(!r.ok)throw new Error(j.error||'No se pudo eliminar.');setWorkouts(prev=>prev.filter(item=>item.id!==w.id));await load();setNotice('Entrenamiento eliminado.');}catch(e){setError(e instanceof Error?e.message:'No se pudo eliminar.');}}

 return <div className="life-workspace">
  <div className="life-intro"><div><span className="eyebrow">PLATA LIFE · TU BIENESTAR, EN UN SOLO LUGAR</span><h2>Tu dinero y tus hábitos, con claridad.</h2><p>Registra datos reales. La aplicación no inventa saldos ni resultados.</p></div><div className="life-status"><span className="status-dot"/> Finanzas + Fitness</div></div>
  {error&&<div className="life-alert error"><CircleAlert size={18}/><span>{error}</span><button type="button" onClick={()=>void load()}>Reintentar</button></div>}{notice&&<div className="life-alert success"><CheckCircle2 size={18}/>{notice}<button type="button" onClick={()=>setNotice('')} aria-label="Cerrar aviso">×</button></div>}
  <div className="life-metrics"><article><span><Wallet size={17}/> Balance del mes</span><strong>{loading?'…':money(summary.balance)}</strong><small>Ingresos menos gastos registrados este mes</small></article><article><span><ArrowDownLeft size={17}/> Ingresos</span><strong>{loading?'…':money(summary.income)}</strong><small>Mes actual · GTQ</small></article><article><span><ArrowUpRight size={17}/> Gastos</span><strong>{loading?'…':money(summary.expense)}</strong><small>Mes actual · GTQ</small></article><article><span><Activity size={17}/> Entrenamientos</span><strong>{loading?'…':workoutCount}</strong><small>Sesiones registradas en total</small></article></div>
  <AccountManager accounts={accounts} onCreated={createAccountFromManager} onArchived={archiveAccountFromManager}/>
  <TransfersManager accounts={accounts} onTransferred={refreshFinancialData}/>
  <div className="life-columns"><section className="life-card" id="finanzas"><div className="life-card-heading"><div className="life-icon finance"><Wallet size={20}/></div><div><h3>Control de dinero</h3><p>Ingresos y gastos personales</p></div></div><form className="life-form" onSubmit={addTransaction}><div className="segmented"><button type="button" className={kind==='expense'?'selected':''} onClick={()=>{setKind('expense');setCategory('Comida')}}>Gasto</button><button type="button" className={kind==='income'?'selected':''} onClick={()=>{setKind('income');setCategory('Ingreso')}}>Ingreso</button></div><label>Monto (Q)<input type="number" min="0.01" max="100000000" step="0.01" required value={amount} onChange={e=>setAmount(e.target.value)} placeholder="0.00"/></label><label>Cuenta<select required value={selectedAccountId} onChange={e=>setSelectedAccountId(e.target.value)}>{accounts.map(account=><option key={account.id} value={account.id}>{account.name}</option>)}</select></label><div className="form-two"><label>Categoría<select value={category} onChange={e=>setCategory(e.target.value)}>{(kind==='income'?['Ingreso','Salario','Trabajo','Ventas','Otros']:['Comida','Transporte','Vivienda','Salud','Fitness','Compras','Servicios','Otros']).map(c=><option key={c}>{c}</option>)}</select></label><label>Fecha<input type="date" required value={date} onChange={e=>setDate(e.target.value)}/></label></div><label>Nota (opcional)<input maxLength={160} value={note} onChange={e=>setNote(e.target.value)} placeholder="Ej. compra semanal"/></label><button className="life-submit" disabled={saving||loading}><Plus size={17}/>{saving?'Guardando…':editingTransactionId?'Actualizar movimiento':'Guardar movimiento'}</button>{editingTransactionId&&<button type="button" className="life-cancel" onClick={cancelTransactionEdit}>Cancelar edición</button>}</form><ReceiptScanner accountId={selectedAccountId} onTransactionCreated={refreshFinancialData}/><div className="life-list-title">Movimientos recientes</div>{loading?<p className="life-muted">Cargando movimientos…</p>:transactions.length===0?<p className="life-empty">Todavía no hay movimientos. Registra el primero para comenzar a ver tus patrones.</p>:<div className="life-list">{transactions.slice(0,5).map(t=><div className="life-row life-row-managed" key={t.id}><span className={`row-symbol ${t.kind}`}>{t.kind==='income'?<ArrowDownLeft size={17}/>:<ArrowUpRight size={17}/>}</span><div className="row-main"><b>{t.note||t.category}</b><small>{t.category} · {t.occurred_on}</small></div><strong className={t.kind==='income'?'positive':'negative'}>{t.kind==='income'?'+':'−'}{money(Number(t.amount))}</strong><div className="life-row-actions"><button type="button" onClick={()=>editTransaction(t)}>Editar</button><button type="button" onClick={()=>void deleteTransaction(t)}>Eliminar</button></div></div>)}</div>}</section>
  <section className="life-card" id="fitness"><div className="life-card-heading"><div className="life-icon fitness"><Dumbbell size={20}/></div><div><h3>Actividad física</h3><p>Constancia antes que perfección</p></div></div><form className="life-form" onSubmit={addWorkout}><label>Entrenamiento<input required minLength={2} maxLength={80} value={title} onChange={e=>setTitle(e.target.value)} placeholder="Ej. Fuerza · tren superior"/></label><div className="form-two"><label>Duración (min)<input type="number" min="1" max="600" step="1" required value={duration} onChange={e=>setDuration(e.target.value)}/></label><label>Fecha<input type="date" required value={workoutDate} onChange={e=>setWorkoutDate(e.target.value)}/></label></div><label>Notas (opcional)<textarea maxLength={500} value={workoutNotes} onChange={e=>setWorkoutNotes(e.target.value)} placeholder="Ejercicios, series, sensaciones…" rows={3}/></label><button className="life-submit fitness-submit" disabled={saving||loading}><Plus size={17}/>{saving?'Guardando…':editingWorkoutId?'Actualizar entrenamiento':'Registrar entrenamiento'}</button>{editingWorkoutId&&<button type="button" className="life-cancel" onClick={cancelWorkoutEdit}>Cancelar edición</button>}</form><div className="life-list-title">Últimas sesiones</div>{loading?<p className="life-muted">Cargando sesiones…</p>:workouts.length===0?<p className="life-empty">Tu progreso comienza con una sesión registrada. No hay datos de entrenamiento inventados.</p>:<div className="life-list">{workouts.slice(0,5).map(w=><div className="life-row life-row-managed" key={w.id}><span className="row-symbol workout"><Dumbbell size={17}/></span><div className="row-main"><b>{w.title}</b><small>{w.completed_on}{w.notes?` · ${w.notes}`:''}</small></div><strong>{w.duration_minutes} min</strong><div className="life-row-actions"><button type="button" onClick={()=>editWorkout(w)}>Editar</button><button type="button" onClick={()=>void deleteWorkout(w)}>Eliminar</button></div></div>)}</div>}</section></div>
  <SubscriptionPanel plan={billing.plan} status={billing.status} loading={billing.loading} currentPeriodEnd={billing.currentPeriodEnd} cancelAtPeriodEnd={billing.cancelAtPeriodEnd} />
  <GuidedRoutines plan={billing.plan} />
  <LatamRecipes plan={billing.plan} />
  <RoutineManager onWorkoutCreated={load}/>
  <FinancePlanning refreshKey={planningRefresh}/>
  <RecurringManager accounts={accounts} onTransactionCreated={refreshFinancialData}/>
  <FinancialReports /><PlataAssistant accounts={accounts} onTransactionCreated={refreshFinancialData}/>
  <div className="life-principle"><ShieldCheckIcon/><span><b>Privacidad por diseño:</b> cada consulta se filtra por la sesión autenticada del usuario y usa consultas SQL parametrizadas. La conexión y el aislamiento por usuario deben superar pruebas con dos cuentas antes de producción.</span></div>
 </div>;
}
function ShieldCheckIcon(){return <CheckCircle2 size={18}/>}
