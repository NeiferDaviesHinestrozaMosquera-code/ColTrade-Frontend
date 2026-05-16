'use client';
import { useQuery } from '@tanstack/react-query';
import { formatCurrency, STATUS_LABELS, formatDate, cn } from '@/lib/utils';
import { getOperations } from '@/services/operations.service';
import { getTRM } from '@/services/market-data.service';
import { getGlobalProgress } from '@/services/academy.service';
import { getTickets } from '@/services/support.service';
import { useAppStore } from '@/store/use-app-store';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import Link from 'next/link';

import { useMemo } from 'react';

export default function OverviewPage() {
  const notifications = useAppStore((s) => s.notifications);

  // Queries - Traer hasta 50 operaciones para armar las gráficas
  const { data: opsData, isLoading: opsLoading } = useQuery({
    queryKey: ['operations', { limit: 50 }],
    queryFn: () => getOperations({ limit: 50 }),
  });

  const { data: trmData, isLoading: trmLoading } = useQuery({
    queryKey: ['trm', 'current'],
    queryFn: getTRM,
  });

  const { data: academyProgress, isLoading: academyLoading } = useQuery({
    queryKey: ['academy', 'progress'],
    queryFn: getGlobalProgress,
  });

  const { data: ticketsData, isLoading: ticketsLoading } = useQuery({
    queryKey: ['support', 'tickets'],
    queryFn: getTickets,
  });

  const allOps = opsData?.data || [];
  const recentOps = allOps.slice(0, 5);
  const activeOpsCount = opsData?.total || 0;

  // Transformar datos reales para el gráfico de Área (últimos 6 meses)
  const areaData = useMemo(() => {
    const months: { name: string; total: number; year: number; month: number }[] = [];
    const now = new Date();

    // Generar labels de los últimos 6 meses
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthStr = d.toLocaleDateString('es-ES', { month: 'short' });
      months.push({
        name: monthStr.charAt(0).toUpperCase() + monthStr.slice(1),
        total: 0,
        year: d.getFullYear(),
        month: d.getMonth()
      });
    }

    // Contar operaciones por mes
    allOps.forEach(op => {
      if (!op.createdAt) return;
      const d = new Date(op.createdAt);
      const m = months.find(x => x.year === d.getFullYear() && x.month === d.getMonth());
      if (m) m.total += 1;
    });

    return months.map(m => ({ name: m.name, total: m.total }));
  }, [allOps]);

  // Transformar datos reales para el gráfico de Anillo (estados)
  const pieData = useMemo(() => {
    const counts: Record<string, number> = {};

    allOps.forEach(op => {
      counts[op.status] = (counts[op.status] || 0) + 1;
    });

    const data = [];
    if (counts['PENDING']) data.push({ name: 'Pendientes', value: counts['PENDING'], color: '#f59e0b' });
    if (counts['IN_TRANSIT']) data.push({ name: 'En Tránsito', value: counts['IN_TRANSIT'], color: '#3b82f6' });
    if (counts['CUSTOMS']) data.push({ name: 'Aduana', value: counts['CUSTOMS'], color: '#8b5cf6' });
    if (counts['DELIVERED']) data.push({ name: 'Entregadas', value: counts['DELIVERED'], color: '#10b981' });
    if (counts['DRAFT']) data.push({ name: 'Borrador', value: counts['DRAFT'], color: '#64748b' });

    return data.length > 0 ? data : [{ name: 'Sin Ops', value: 1, color: '#334155' }];
  }, [allOps]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Ops Card */}
        <div className="kpi-card kpi-blue">
          <div className="text-xl mb-2">📦</div>
          <div className="text-sm text-[var(--text-secondary)] font-medium mb-1">
            Operaciones Activas
          </div>
          <div className="text-2xl font-bold text-white">
            {opsLoading ? <div className="h-8 w-16 bg-[var(--bg-hover)] animate-pulse rounded" /> : activeOpsCount}
          </div>
        </div>

        {/* TRM Card */}
        <div className="kpi-card kpi-green">
          <div className="text-xl mb-2">💱</div>
          <div className="text-sm text-[var(--text-secondary)] font-medium mb-1">
            TRM Actual
          </div>
          <div className="text-2xl font-bold text-white tracking-tight">
            {trmLoading ? (
              <div className="h-8 w-24 bg-[var(--bg-hover)] animate-pulse rounded" />
            ) : (
              trmData?.current?.valor ? formatCurrency(parseFloat(trmData.current.valor)) : '—'
            )}
          </div>
          <div className="text-xs text-[var(--text-muted)] mt-1">
            {trmData?.current?.vigenciahasta ? `Vigente hasta ${formatDate(trmData.current.vigenciahasta)}` : ''}
          </div>
        </div>

        {/* Tickets Card */}
        <div className="kpi-card kpi-amber">
          <div className="text-xl mb-2">🎫</div>
          <div className="text-sm text-[var(--text-secondary)] font-medium mb-1">
            Tickets Abiertos
          </div>
          <div className="text-2xl font-bold text-white">
            {ticketsLoading ? <div className="h-8 w-16 bg-[var(--bg-hover)] animate-pulse rounded" /> : (ticketsData?.tickets?.filter((t: any) => t.status === 'OPEN' || t.status === 'IN_PROGRESS').length ?? 0)}
          </div>
        </div>

        {/* Academy Card */}
        <div className="kpi-card kpi-purple">
          <div className="text-xl mb-2">🎓</div>
          <div className="text-sm text-[var(--text-secondary)] font-medium mb-1">
            Progreso Academia
          </div>
          <div className="text-2xl font-bold text-white">
            {academyLoading ? (
              <div className="h-8 w-16 bg-[var(--bg-hover)] animate-pulse rounded" />
            ) : (
              `${academyProgress?.percentage || 0}%`
            )}
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Area Chart */}
        <div className="lg:col-span-2 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-5">
          <div className="mb-4">
            <h3 className="font-semibold text-[var(--text-primary)]">Operaciones por mes</h3>
            <p className="text-xs text-[var(--text-muted)]">Últimos 6 meses</p>
          </div>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="99%" height={250} minWidth={1} minHeight={1}>
              <AreaChart data={areaData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--brand-500)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="var(--brand-500)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-subtle)" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--text-muted)' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--text-muted)' }} />
                <Tooltip
                  contentStyle={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: '8px' }}
                  itemStyle={{ color: 'var(--text-primary)' }}
                />
                <Area type="monotone" dataKey="total" stroke="var(--brand-500)" strokeWidth={2} fillOpacity={1} fill="url(#colorTotal)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Donut Chart */}
        <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-5">
          <h3 className="font-semibold text-[var(--text-primary)] mb-4">Distribución por estado</h3>
          <div className="h-[200px] w-full relative">
            <ResponsiveContainer width="99%" height={200} minWidth={1} minHeight={1}>
              <PieChart>
                <Pie
                  data={pieData}
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: '8px' }}
                  itemStyle={{ color: 'var(--text-primary)' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-bold text-white">{allOps.length}</span>
              <span className="text-xs text-[var(--text-muted)]">total</span>
            </div>
          </div>
          <div className="mt-4 flex flex-col gap-2">
            {pieData.map((item) => (
              <div key={item.name} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-[var(--text-secondary)]">{item.name}</span>
                </div>
                <span className="font-medium text-white">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Table */}
        <div className="lg:col-span-2 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl overflow-hidden flex flex-col">
          <div className="flex items-center justify-between p-5 border-b border-[var(--border-subtle)]">
            <h3 className="font-semibold text-[var(--text-primary)]">Operaciones Recientes</h3>
            <Link href="/operations" className="text-sm text-[var(--brand-400)] hover:text-[var(--brand-300)] transition-colors">
              Ver todas →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-[var(--bg-surface)] text-[var(--text-secondary)]">
                <tr>
                  <th className="px-5 py-3 font-medium">BL / ID</th>
                  <th className="px-5 py-3 font-medium">Tipo</th>
                  <th className="px-5 py-3 font-medium">Ruta</th>
                  <th className="px-5 py-3 font-medium">Valor</th>
                  <th className="px-5 py-3 font-medium">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {opsLoading ? (
                  [...Array(3)].map((_, i) => (
                    <tr key={i}>
                      <td className="px-5 py-3"><div className="h-4 bg-[var(--bg-hover)] rounded animate-pulse w-24" /></td>
                      <td className="px-5 py-3"><div className="h-4 bg-[var(--bg-hover)] rounded animate-pulse w-16" /></td>
                      <td className="px-5 py-3"><div className="h-4 bg-[var(--bg-hover)] rounded animate-pulse w-20" /></td>
                      <td className="px-5 py-3"><div className="h-4 bg-[var(--bg-hover)] rounded animate-pulse w-16" /></td>
                      <td className="px-5 py-3"><div className="h-6 bg-[var(--bg-hover)] rounded-full animate-pulse w-20" /></td>
                    </tr>
                  ))
                ) : recentOps.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-8 text-center text-[var(--text-muted)]">
                      No hay operaciones recientes
                    </td>
                  </tr>
                ) : (
                  recentOps.map((op) => (
                    <tr key={op.id} className="hover:bg-[var(--bg-hover)] transition-colors">
                      <td className="px-5 py-3 font-medium text-white">{op.blNumber || op.id.split('-')[0]}</td>
                      <td className="px-5 py-3">
                        <span className={cn(
                          "px-2 py-1 rounded text-xs font-semibold",
                          op.type === 'IMPORT' ? "bg-blue-500/10 text-blue-400" : "bg-purple-500/10 text-purple-400"
                        )}>
                          {op.type === 'IMPORT' ? 'Import' : 'Export'}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-[var(--text-secondary)]">
                        {op.originCountry} → {op.destCountry}
                      </td>
                      <td className="px-5 py-3 text-white">{formatCurrency(op.valueUsd, 'USD')}</td>
                      <td className="px-5 py-3">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium status-${op.status.toLowerCase()}`}>
                          {STATUS_LABELS[op.status] || op.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Notifications */}
        <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl flex flex-col">
          <div className="p-5 border-b border-[var(--border-subtle)]">
            <h3 className="font-semibold text-[var(--text-primary)]">Actividad Reciente</h3>
          </div>
          <div className="p-2 space-y-1 overflow-y-auto max-h-[300px]">
            {notifications.length === 0 ? (
              <div className="p-4 text-center text-sm text-[var(--text-muted)]">
                Todo tranquilo por ahora.
              </div>
            ) : (
              notifications.slice(0, 5).map((n) => (
                <div key={n.id} className="p-3 rounded-lg hover:bg-[var(--bg-hover)] transition-colors">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xl">
                      {n.type === 'ALERT' ? '🚨' : n.type === 'WARNING' ? '⚠️' : n.type === 'SYSTEM' ? '⚙️' : 'ℹ️'}
                    </span>
                    <span className="font-medium text-sm text-white">{n.title}</span>
                  </div>
                  <div className="text-xs text-[var(--text-secondary)] ml-7">
                    {n.message}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
