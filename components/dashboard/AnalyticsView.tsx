'use client';

import { useEffect, useState } from 'react';
import {
  LineChart, Line, AreaChart, Area, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, Legend,
} from 'recharts';
import { formatNumber } from '@/lib/utils';

interface Snapshot {
  hour: string;
  vehicles: number;
  avgSpeed: number;
  events: number;
  congestion: number;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-surface-card border border-surface-border rounded-lg px-3 py-2 text-xs shadow-xl">
      <p className="text-gray-400 mb-1 font-mono">{label}</p>
      {payload.map((p: any) => (
        <p key={p.name} style={{ color: p.color }} className="flex justify-between gap-4">
          <span>{p.name}</span><span className="text-white font-medium">{p.value}</span>
        </p>
      ))}
    </div>
  );
};

export default function AnalyticsView() {
  const [snapshots, setSnapshots] = useState<Snapshot[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/analytics').then((r) => r.json()).then((d) => {
      setSnapshots(d.snapshots ?? []);
      setLoading(false);
    });
  }, []);

  const totalEvents = snapshots.reduce((s, x) => s + x.events, 0);
  const peakVehicles = Math.max(...snapshots.map((x) => x.vehicles), 0);
  const avgCongestion = snapshots.length
    ? Math.round(snapshots.reduce((s, x) => s + x.congestion, 0) / snapshots.length)
    : 0;
  const avgSpeed = snapshots.length
    ? Math.round(snapshots.reduce((s, x) => s + x.avgSpeed, 0) / snapshots.length)
    : 0;

  if (loading) return <div className="text-gray-500 text-sm">Loading analytics…</div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display font-700 text-2xl text-white">Analytics</h1>
        <p className="text-gray-500 text-sm mt-1">24-hour mobility intelligence · Kinesis → OpenSearch pipeline</p>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          { label: 'Total Events', value: formatNumber(totalEvents), color: 'text-violet-400', desc: 'Ingested via Kinesis' },
          { label: 'Peak Vehicles', value: peakVehicles, color: 'text-brand-400', desc: 'Max concurrent fleet' },
          { label: 'Avg Congestion', value: `${avgCongestion}%`, color: 'text-amber-400', desc: 'City-wide 24h avg' },
          { label: 'Avg Speed', value: `${avgSpeed} km/h`, color: 'text-sky-400', desc: 'Fleet-wide mean' },
        ].map((s) => (
          <div key={s.label} className="stat-card">
            <span className="label">{s.label}</span>
            <div className={`font-display font-700 text-3xl mt-2 ${s.color}`}>{s.value}</div>
            <div className="text-gray-600 text-xs mt-1">{s.desc}</div>
          </div>
        ))}
      </div>

      {/* Events over time */}
      <div className="card">
        <div className="mb-4">
          <h2 className="font-display font-600 text-sm text-white">Event Stream Volume (24h)</h2>
          <p className="text-gray-500 text-xs">IoT Core → Kinesis Data Streams ingestion rate</p>
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={snapshots}>
            <defs>
              <linearGradient id="evGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="#1f2d40" />
            <XAxis dataKey="hour" tick={{ fontSize: 10, fill: '#6b7280' }} tickLine={false} axisLine={false} interval={2} />
            <YAxis tick={{ fontSize: 10, fill: '#6b7280' }} tickLine={false} axisLine={false} width={35} />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="events" name="Events" stroke="#8b5cf6" strokeWidth={2} fill="url(#evGrad)" dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Multi-metric chart */}
      <div className="card">
        <div className="mb-4">
          <h2 className="font-display font-600 text-sm text-white">Multi-Metric Overlay</h2>
          <p className="text-gray-500 text-xs">Vehicles · Avg Speed · Congestion correlation</p>
        </div>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={snapshots}>
            <CartesianGrid vertical={false} stroke="#1f2d40" />
            <XAxis dataKey="hour" tick={{ fontSize: 10, fill: '#6b7280' }} tickLine={false} axisLine={false} interval={2} />
            <YAxis tick={{ fontSize: 10, fill: '#6b7280' }} tickLine={false} axisLine={false} width={30} />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              formatter={(value) => <span className="text-xs text-gray-400">{value}</span>}
              iconType="circle" iconSize={6}
            />
            <Line type="monotone" dataKey="vehicles" name="Vehicles" stroke="#25a267" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="avgSpeed" name="Avg Speed" stroke="#0ea5e9" strokeWidth={2} dot={false} strokeDasharray="4 2" />
            <Line type="monotone" dataKey="congestion" name="Congestion" stroke="#f59e0b" strokeWidth={2} dot={false} strokeDasharray="2 3" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Data pipeline info */}
      <div className="card">
        <h2 className="font-display font-600 text-sm text-white mb-3">Data Pipeline Architecture</h2>
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
          {[
            'IoT Core (MQTT)', '→', 'Kinesis Streams', '→', 'Apache Flink (KDA)',
            '→', 'S3 Data Lake', '→', 'OpenSearch', '→', 'Dashboard',
          ].map((step, i) => (
            <span key={i} className={step === '→'
              ? 'text-gray-600'
              : 'bg-surface-muted border border-surface-border rounded px-2 py-1 text-gray-300'
            }>
              {step}
            </span>
          ))}
        </div>
        <div className="mt-3 grid grid-cols-3 gap-3 text-xs">
          {[
            { label: 'Latency (ingestion)', value: '< 200ms', color: 'text-brand-400' },
            { label: 'Throughput', value: '12K events/s', color: 'text-sky-400' },
            { label: 'Data retention', value: '90 days', color: 'text-violet-400' },
          ].map((m) => (
            <div key={m.label} className="bg-surface-muted rounded-lg p-3">
              <div className={`font-display font-700 text-lg ${m.color}`}>{m.value}</div>
              <div className="text-gray-500 mt-0.5">{m.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
