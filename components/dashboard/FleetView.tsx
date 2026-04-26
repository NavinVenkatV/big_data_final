'use client';

import { useEffect, useState } from 'react';
import { cn, getStatusColor } from '@/lib/utils';

interface Vehicle {
  id: string;
  type: string;
  status: string;
  latitude: number;
  longitude: number;
  speed: number;
  battery?: number;
}

const TYPE_ICONS: Record<string, string> = { BUS: '🚌', TRAM: '🚃', BIKE: '🚲', SCOOTER: '🛵', CAR: '🚗' };
const STATUS_COLORS: Record<string, string> = {
  ACTIVE: 'bg-brand-500/10 text-brand-400 border-brand-500/20',
  IDLE: 'bg-gray-500/10 text-gray-400 border-gray-500/20',
  MAINTENANCE: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  OFFLINE: 'bg-red-500/10 text-red-400 border-red-500/20',
};

export default function FleetView() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Vehicle | null>(null);

  useEffect(() => {
    fetch('/api/vehicles')
      .then((r) => r.json())
      .then((d) => { setVehicles(d.vehicles ?? []); setLoading(false); });
  }, []);

  // Simulate live speed updates
  useEffect(() => {
    if (!vehicles.length) return;
    const interval = setInterval(() => {
      setVehicles((prev) =>
        prev.map((v) =>
          v.status === 'ACTIVE'
            ? { ...v, speed: Math.max(0, Math.min(120, v.speed + (Math.random() - 0.5) * 10)) }
            : v
        )
      );
    }, 2000);
    return () => clearInterval(interval);
  }, [vehicles.length]);

  const statuses = ['ALL', 'ACTIVE', 'IDLE', 'MAINTENANCE', 'OFFLINE'];
  const filtered = vehicles.filter((v) => {
    const matchStatus = filter === 'ALL' || v.status === filter;
    const matchSearch = v.id.toLowerCase().includes(search.toLowerCase()) || v.type.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="font-display font-700 text-2xl text-white">Fleet Supervision</h1>
        <p className="text-gray-500 text-sm mt-1">Real-time vehicle monitoring · {vehicles.length} units tracked</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          className="input max-w-xs"
          placeholder="Search by ID or type…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="flex gap-1.5 flex-wrap">
          {statuses.map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-medium transition-all border',
                filter === s
                  ? 'bg-brand-500 text-white border-brand-500'
                  : 'text-gray-400 border-surface-border hover:text-white hover:border-gray-500'
              )}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-4">
        {/* Table */}
        <div className="flex-1 card overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-surface-border">
                  {['Vehicle', 'Type', 'Status', 'Speed', 'Battery', 'Location'].map((h) => (
                    <th key={h} className="text-left px-4 py-3 label">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading
                  ? [...Array(8)].map((_, i) => (
                      <tr key={i} className="border-b border-surface-border animate-pulse">
                        {[...Array(6)].map((_, j) => (
                          <td key={j} className="px-4 py-3"><div className="h-3 bg-surface-muted rounded w-16" /></td>
                        ))}
                      </tr>
                    ))
                  : filtered.map((v) => (
                      <tr
                        key={v.id}
                        onClick={() => setSelected(selected?.id === v.id ? null : v)}
                        className={cn(
                          'border-b border-surface-border cursor-pointer transition-colors text-xs',
                          selected?.id === v.id ? 'bg-brand-500/5' : 'hover:bg-surface-muted'
                        )}
                      >
                        <td className="px-4 py-3 font-mono text-white font-medium">{v.id}</td>
                        <td className="px-4 py-3 text-gray-300">
                          {TYPE_ICONS[v.type] ?? '🚗'} {v.type}
                        </td>
                        <td className="px-4 py-3">
                          <span className={cn('badge border', STATUS_COLORS[v.status])}>
                            {v.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-mono text-gray-300">
                          {v.status === 'ACTIVE' ? `${Math.round(v.speed)} km/h` : '—'}
                        </td>
                        <td className="px-4 py-3">
                          {v.battery != null ? (
                            <div className="flex items-center gap-2">
                              <div className="w-12 h-1.5 bg-surface-muted rounded-full overflow-hidden">
                                <div
                                  className="h-full rounded-full"
                                  style={{
                                    width: `${v.battery}%`,
                                    backgroundColor: v.battery > 50 ? '#25a267' : v.battery > 20 ? '#f59e0b' : '#ef4444',
                                  }}
                                />
                              </div>
                              <span className="text-gray-400 text-xs">{Math.round(v.battery)}%</span>
                            </div>
                          ) : '—'}
                        </td>
                        <td className="px-4 py-3 font-mono text-gray-500 text-[11px]">
                          {v.latitude.toFixed(4)}, {v.longitude.toFixed(4)}
                        </td>
                      </tr>
                    ))}
              </tbody>
            </table>
            {!loading && filtered.length === 0 && (
              <div className="text-center text-gray-500 text-sm py-12">No vehicles match your filter.</div>
            )}
          </div>
        </div>

        {/* Detail panel */}
        {selected && (
          <div className="w-64 card shrink-0 space-y-4 animate-slide-up">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-700 text-white">{selected.id}</h3>
              <button onClick={() => setSelected(null)} className="text-gray-500 hover:text-white">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="text-4xl text-center py-4">{TYPE_ICONS[selected.type] ?? '🚗'}</div>
            <div className="space-y-2">
              {[
                { label: 'Type', value: selected.type },
                { label: 'Status', value: selected.status },
                { label: 'Speed', value: selected.status === 'ACTIVE' ? `${Math.round(selected.speed)} km/h` : 'Stopped' },
                { label: 'Latitude', value: selected.latitude.toFixed(6) },
                { label: 'Longitude', value: selected.longitude.toFixed(6) },
                ...(selected.battery != null ? [{ label: 'Battery', value: `${Math.round(selected.battery)}%` }] : []),
              ].map((row) => (
                <div key={row.label} className="flex justify-between text-xs">
                  <span className="text-gray-500">{row.label}</span>
                  <span className="text-white font-mono">{row.value}</span>
                </div>
              ))}
            </div>
            <div className="pt-2 border-t border-surface-border">
              <button className="btn-primary w-full text-xs py-2">Send Command</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
