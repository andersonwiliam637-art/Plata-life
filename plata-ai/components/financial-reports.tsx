'use client';

import { useCallback, useEffect, useState } from 'react';
import { BarChart3, Download, Printer, TrendingDown, TrendingUp, Wallet } from 'lucide-react';

type Monthly = { month_key: string; label: string; income: string; expense: string };
type Category = { category: string; amount: string; transaction_count: number };
type ReportData = {
  months: number; monthly: Monthly[]; categories: Category[];
  summary: { income: string; expense: string; net: string; savings_rate: number };
};
const money = (value: number) => new Intl.NumberFormat('es-GT', { style: 'currency', currency: 'GTQ', maximumFractionDigits: 2 }).format(value);

export default function FinancialReports() {
  const [months, setMonths] = useState<3 | 6 | 12>(6);
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const response = await fetch('/api/reports?months=' + months, { cache: 'no-store' });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'No se pudo generar el informe.');
      setData(result);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'No se pudo generar el informe.'); }
    finally { setLoading(false); }
  }, [months]);
  useEffect(() => { void load(); }, [load]);

  function exportCsv() {
    if (!data) return;
    const rows = [
      ['Mes', 'Ingresos GTQ', 'Gastos GTQ', 'Flujo neto GTQ'],
      ...data.monthly.map(item => [item.month_key, item.income, item.expense, (Number(item.income) - Number(item.expense)).toFixed(2)]),
      [], ['Categoría', 'Gastos GTQ', 'Movimientos'],
      ...data.categories.map(item => [item.category, item.amount, String(item.transaction_count)]),
    ];
    const csv = '\uFEFF' + rows.map(row => row.map(value => '"' + String(value ?? '').replace(/"/g, '""') + '"').join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'plata-life-informe-financiero.csv'; anchor.click(); URL.revokeObjectURL(url);
  }

  const maximum = Math.max(1, ...(data?.monthly ?? []).flatMap(item => [Number(item.income), Number(item.expense)]));
  const categoryMaximum = Math.max(1, ...(data?.categories ?? []).map(item => Number(item.amount)));
  return (
    <section className="life-reports" id="informes">
      <div className="life-section-title"><span className="eyebrow">ESTADÍSTICAS Y ANÁLISIS</span><h2>Entiende cómo se mueve tu dinero.</h2><p>Informes calculados con tus movimientos reales. Las transferencias internas no se cuentan como ingresos ni gastos.</p></div>
      <div className="report-toolbar">
        <div className="report-range" role="group" aria-label="Periodo del informe">
          {[3, 6, 12].map(value => <button key={value} type="button" className={months === value ? 'selected' : ''} onClick={() => setMonths(value as 3 | 6 | 12)}>{value} meses</button>)}
        </div>
        <div className="report-actions"><button type="button" onClick={exportCsv} disabled={!data || loading}><Download size={15}/> CSV / Excel</button><button type="button" onClick={() => window.print()} disabled={!data || loading}><Printer size={15}/> Guardar PDF</button></div>
      </div>
      {error && <div className="life-alert error">{error}<button type="button" onClick={() => void load()}>Reintentar</button></div>}
      {loading && <p className="life-muted">Calculando tus estadísticas…</p>}
      {!loading && data && <>
        <div className="report-metrics">
          <article><span><TrendingUp size={16}/> Ingresos</span><strong>{money(Number(data.summary.income))}</strong><small>Periodo seleccionado</small></article>
          <article><span><TrendingDown size={16}/> Gastos</span><strong>{money(Number(data.summary.expense))}</strong><small>Periodo seleccionado</small></article>
          <article><span><Wallet size={16}/> Flujo neto</span><strong className={Number(data.summary.net) >= 0 ? 'positive' : 'negative'}>{money(Number(data.summary.net))}</strong><small>Ingresos menos gastos</small></article>
          <article><span><BarChart3 size={16}/> Tasa de ahorro</span><strong>{data.summary.savings_rate.toFixed(1)}%</strong><small>Flujo neto / ingresos</small></article>
        </div>
        <div className="report-grid">
          <section className="life-card report-card">
            <div className="life-card-heading"><div className="life-icon finance"><BarChart3 size={20}/></div><div><h3>Ingresos y gastos por mes</h3><p>Comparación mensual en GTQ</p></div></div>
            {data.monthly.every(item => Number(item.income) === 0 && Number(item.expense) === 0) ? <p className="life-empty">Cuando registres movimientos, aquí aparecerá la evolución de tus ingresos y gastos.</p> : <div className="report-chart" role="img" aria-label="Gráfico mensual de ingresos y gastos">{data.monthly.map(item => <div className="report-month" key={item.month_key}><div className="report-bars"><span className="report-bar income-bar" style={{ height: Math.max(2, Number(item.income) / maximum * 150) + 'px' }} title={'Ingresos ' + money(Number(item.income))}/><span className="report-bar expense-bar" style={{ height: Math.max(2, Number(item.expense) / maximum * 150) + 'px' }} title={'Gastos ' + money(Number(item.expense))}/></div><small>{item.label}</small></div>)}</div>}
            <div className="report-legend"><span><i className="income-dot"/> Ingresos</span><span><i className="expense-dot"/> Gastos</span></div>
          </section>
          <section className="life-card report-card">
            <div className="life-card-heading"><div className="life-icon finance"><TrendingDown size={20}/></div><div><h3>Gastos por categoría</h3><p>Principales categorías del periodo</p></div></div>
            {data.categories.length === 0 ? <p className="life-empty">Todavía no hay gastos para clasificar.</p> : <div className="report-category-list">{data.categories.map(item => <div className="report-category" key={item.category}><div><b>{item.category}</b><strong>{money(Number(item.amount))}</strong></div><div className="report-track"><span style={{ width: Math.max(2, Number(item.amount) / categoryMaximum * 100) + '%' }}/></div><small>{item.transaction_count} movimientos</small></div>)}</div>}
          </section>
        </div>
        <p className="report-footnote">Los informes no incluyen transferencias internas. Si no registras un movimiento, no se estima ni inventa.</p>
      </>}
    </section>
  );
}
