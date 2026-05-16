'use client';
import { useTRM } from '@/hooks/use-trm';
import { formatCurrency, formatDate } from '@/lib/utils';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function TRMPage() {
  const { data, isLoading, error } = useTRM();

  const current = data?.current;
  const history = data?.history || [];

  // Reverse history for chart (oldest to newest)
  const chartData = [...history].reverse().map(item => ({
    date: new Date(item.vigenciadesde).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' }),
    value: parseFloat(item.valor)
  }));

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="mb-2">
        <h2 className="text-2xl font-bold text-[var(--text-primary)]">Tasa Representativa del Mercado</h2>
        <p className="text-sm text-[var(--text-secondary)]">USD / COP — Superintendencia Financiera de Colombia</p>
      </div>

      {/* Hero Card */}
      <div className="bg-gradient-to-br from-[var(--brand-700)] to-[var(--brand-500)] p-[1px] rounded-2xl shadow-xl">
        <div className="bg-[var(--bg-card)]/90 backdrop-blur-sm rounded-[15px] p-6 sm:p-8 flex items-center gap-6">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[var(--brand-500)]/20 flex items-center justify-center text-4xl shadow-inner border border-[var(--brand-400)]/30">
            💱
          </div>
          <div>
            <div className="text-sm font-semibold text-[var(--brand-400)] uppercase tracking-wider mb-1">
              TRM Vigente hoy
            </div>
            {isLoading ? (
              <div className="h-10 w-48 bg-[var(--bg-hover)] rounded animate-pulse" />
            ) : error ? (
              <div className="text-red-400">Error cargando TRM</div>
            ) : (
              <div>
                <span className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
                  {current ? formatCurrency(parseFloat(current.valor)) : '—'}
                </span>
                <span className="ml-2 text-xl font-medium text-[var(--text-muted)]">COP/USD</span>
                <div className="text-sm text-[var(--text-secondary)] mt-2">
                  {current ? `Vigencia: ${formatDate(current.vigenciadesde)} al ${formatDate(current.vigenciahasta)}` : ''}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-6 shadow-sm">
        <div className="mb-6 flex items-center justify-between">
          <h3 className="font-semibold text-[var(--text-primary)]">Histórico COP/USD</h3>
          <span className="text-xs text-[var(--text-muted)] px-3 py-1 bg-[var(--bg-hover)] rounded-full">Últimos {history.length} días</span>
        </div>
        <div className="h-[300px] w-full">
          {isLoading ? (
            <div className="w-full h-full bg-[var(--bg-hover)] rounded-xl animate-pulse" />
          ) : (
            <ResponsiveContainer width="99%" height={300} minWidth={1} minHeight={1}>
              <LineChart data={chartData} margin={{ top: 5, right: 20, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-subtle)" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--text-muted)' }} dy={10} />
                <YAxis domain={['auto', 'auto']} axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--text-muted)' }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: '8px' }}
                  itemStyle={{ color: 'var(--text-primary)' }}
                  formatter={((value: any) => [formatCurrency(Number(value)), 'Valor']) as any}
                />
                <Line type="monotone" dataKey="value" stroke="var(--brand-500)" strokeWidth={3} dot={{ r: 4, fill: 'var(--bg-surface)', strokeWidth: 2 }} activeDot={{ r: 6, fill: 'var(--brand-400)' }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl overflow-hidden shadow-sm">
        <div className="p-5 border-b border-[var(--border-subtle)]">
          <h3 className="font-semibold text-[var(--text-primary)]">Registro histórico detallado</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-[var(--bg-surface)] text-[var(--text-secondary)]">
              <tr>
                <th className="px-5 py-4 font-medium">Fecha vigencia</th>
                <th className="px-5 py-4 font-medium">Tasa (COP)</th>
                <th className="px-5 py-4 font-medium">Divisa</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {isLoading ? (
                 [...Array(3)].map((_, i) => (
                  <tr key={i}>
                    <td className="px-5 py-4"><div className="h-4 bg-[var(--bg-hover)] rounded animate-pulse w-32" /></td>
                    <td className="px-5 py-4"><div className="h-4 bg-[var(--bg-hover)] rounded animate-pulse w-24" /></td>
                    <td className="px-5 py-4"><div className="h-4 bg-[var(--bg-hover)] rounded animate-pulse w-12" /></td>
                  </tr>
                ))
              ) : (
                history.map((record, i) => (
                  <tr key={i} className="hover:bg-[var(--bg-hover)] transition-colors">
                    <td className="px-5 py-4 text-[var(--text-secondary)]">
                      {formatDate(record.vigenciadesde)} — {formatDate(record.vigenciahasta)}
                    </td>
                    <td className="px-5 py-4 text-white font-medium">{formatCurrency(parseFloat(record.valor))}</td>
                    <td className="px-5 py-4 text-[var(--text-muted)]">USD</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
