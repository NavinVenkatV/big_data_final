'use client';

import { useEffect, useState } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar, CartesianGrid,
} from 'recharts';
import { cn, formatNumber, getCongestionColor } from '@/lib/utils';

interface Snapshot {
  hour: string;
  vehicles: number;
  avgSpeed: number;
  events: number;
  congestion: number;
}

interface Vehicle {
  id: string;
  type: string;
  status: string;
  speed: number;
  latitude: number;
  longitude: number;
}

const STAT_CARDS = [
  {
    key: 'activeVehicles',
    label: 'Active Vehicles',
    icon: '🚌',
    color: 'text-brand-400',
    suffix: '',
    desc: 'Currently broadcasting',
  },
  {
    key: 'avgSpeed',
    label: 'Avg Speed',
    icon: '⚡',
    color: 'text-sky-400',
    suffix: ' km/h',
    desc: 'Fleet-wide average',
  },
  {
    key: 'congestion',
    label: 'Congestion Index',
    icon: '🚦',
    color: 'text-amber-400',
    suffix: '%',
    desc: 'City-wide traffic score',
  },
  {
    key: 'events',
    label: 'Events / hr',
    icon: '📡',
    color: 'text-violet-400',
    suffix: '',
    desc: 'Kinesis ingestion rate',
  },
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-surface-card border border-surface-border rounded-lg px-3 py-2 text-xs shadow-xl">
      <p className="text-gray-400 mb-1">{label}</p>
      {payload.map((p: any) => (
        <p key={p.name} style={{ color: p.color }}>{p.name}: <span className="text-white font-medium">{p.value}</span></p>
      ))}
    </div>
  );
};

export default function DashboardOverview() {
  const [snapshots, setSnapshots] = useState<Snapshot[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/analytics').then((r) => r.json()),
      fetch('/api/vehicles').then((r) => r.json()),
    ]).then(([analytics, veh]) => {
      setSnapshots(analytics.snapshots ?? []);
      setVehicles(veh.vehicles ?? []);
      setLoading(false);
    });
  }, []);

  const latest = snapshots[snapshots.length - 1];
  const stats = latest
    ? {
        activeVehicles: vehicles.filter((v) => v.status === 'ACTIVE').length || latest.vehicles,
        avgSpeed: Math.round(latest.avgSpeed),
        congestion: Math.round(latest.congestion),
        events: formatNumber(latest.events),
      }
    : { activeVehicles: '—', avgSpeed: '—', congestion: '—', events: '—' };

  const statusGroups = vehicles.reduce<Record<string, number>>((acc, v) => {
    acc[v.status] = (acc[v.status] ?? 0) + 1;
    return acc;
  }, {});

  const typeGroups = vehicles.reduce<Record<string, number>>((acc, v) => {
    acc[v.type] = (acc[v.type] ?? 0) + 1;
    return acc;
  }, {});

  if (loading) {
    return (
      <div className="grid grid-cols-4 gap-4 animate-pulse">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="card h-28 bg-surface-muted" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="font-display font-700 text-2xl text-white">Platform Overview</h1>
        <p className="text-gray-500 text-sm mt-1">Real-time mobility intelligence · UrbanMove AWS Platform</p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {STAT_CARDS.map((card) => (
          <div key={card.key} className="stat-card">
            <div className="flex items-center justify-between">
              <span className="label">{card.label}</span>
              <span className="text-lg">{card.icon}</span>
            </div>
            <div className={cn('font-display font-700 text-3xl mt-2', card.color)}>
              {(stats as any)[card.key]}{card.suffix}
            </div>
            <div className="text-gray-600 text-xs mt-1">{card.desc}</div>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Vehicle activity */}
        <div className="card lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display font-600 text-sm text-white">Vehicle Activity (24h)</h2>
              <p className="text-gray-600 text-xs">Active fleet count over time</p>
            </div>
            <span className="badge bg-brand-500/10 text-brand-400 border border-brand-500/20">Live</span>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={snapshots}>
              <defs>
                <linearGradient id="vGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#25a267" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#25a267" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="hour" tick={{ fontSize: 10, fill: '#6b7280' }} tickLine={false} axisLine={false} interval={3} />
              <YAxis tick={{ fontSize: 10, fill: '#6b7280' }} tickLine={false} axisLine={false} width={30} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="vehicles" name="Vehicles" stroke="#25a267" strokeWidth={2} fill="url(#vGrad)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Fleet composition */}
        <div className="card">
          <h2 className="font-display font-600 text-sm text-white mb-1">Fleet Composition</h2>
          <p className="text-gray-600 text-xs mb-4">By vehicle type</p>
          <div className="space-y-2.5">
            {Object.entries(typeGroups).map(([type, count]) => {
              const pct = Math.round((count / vehicles.length) * 100);
              const colors: Record<string, string> = { BUS: '#25a267', TRAM: '#0ea5e9', BIKE: '#f59e0b', SCOOTER: '#8b5cf6', CAR: '#ef4444' };
              return (
                <div key={type}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-gray-400">{type}</span>
                    <span className="text-white font-mono">{count}</span>
                  </div>
                  <div className="h-1.5 bg-surface-muted rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: colors[type] ?? '#6b7280' }} />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-4 pt-4 border-t border-surface-border">
            <h2 className="font-display font-600 text-sm text-white mb-2">Status Breakdown</h2>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(statusGroups).map(([status, count]) => {
                const colors: Record<string, string> = { ACTIVE: 'text-brand-400', IDLE: 'text-gray-400', MAINTENANCE: 'text-amber-400', OFFLINE: 'text-red-400' };
                return (
                  <div key={status} className="bg-surface-muted rounded-lg p-2">
                    <div className={cn('font-display font-700 text-lg', colors[status])}>{count}</div>
                    <div className="text-gray-600 text-xs">{status}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Congestion + Speed */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display font-600 text-sm text-white">Congestion Index (24h)</h2>
              <p className="text-gray-600 text-xs">City-wide traffic stress score</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={snapshots}>
              <CartesianGrid vertical={false} stroke="#1f2d40" />
              <XAxis dataKey="hour" tick={{ fontSize: 10, fill: '#6b7280' }} tickLine={false} axisLine={false} interval={3} />
              <YAxis tick={{ fontSize: 10, fill: '#6b7280' }} tickLine={false} axisLine={false} domain={[0, 100]} width={28} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="congestion" name="Congestion %" radius={[3, 3, 0, 0]}
                fill="#f59e0b" fillOpacity={0.8} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display font-600 text-sm text-white">Avg Speed (24h)</h2>
              <p className="text-gray-600 text-xs">Fleet-wide average km/h</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={snapshots}>
              <defs>
                <linearGradient id="sGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="#1f2d40" />
              <XAxis dataKey="hour" tick={{ fontSize: 10, fill: '#6b7280' }} tickLine={false} axisLine={false} interval={3} />
              <YAxis tick={{ fontSize: 10, fill: '#6b7280' }} tickLine={false} axisLine={false} domain={[0, 80]} width={28} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="avgSpeed" name="Avg Speed" stroke="#0ea5e9" strokeWidth={2} fill="url(#sGrad)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Architecture badges */}
      <div className="card">
        <h2 className="font-display font-600 text-sm text-white mb-3">AWS Infrastructure Stack</h2>
        <div className="flex flex-wrap gap-2">
          {['EKS', 'Kinesis', 'Aurora PostgreSQL', 'DynamoDB', 'S3 Data Lake', 'CloudFront', 'WAF', 'Cognito', 'KMS', 'CloudWatch', 'X-Ray', 'Route 53', 'ElastiCache', 'OpenSearch', 'Secrets Manager'].map((svc) => (
            <span key={svc} className="badge bg-surface-muted text-gray-300 border border-surface-border font-mono text-[11px]">
              {svc}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
