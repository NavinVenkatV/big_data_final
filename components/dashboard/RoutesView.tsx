'use client';

import { useEffect, useState } from 'react';
import { getCongestionColor, cn } from '@/lib/utils';

interface Route {
  id: string;
  name: string;
  distance: number;
  duration: number;
  congestion: number;
  originLat: number;
  originLng: number;
  destLat: number;
  destLng: number;
}

function formatDuration(seconds: number) {
  const m = Math.floor(seconds / 60);
  if (m < 60) return `${m} min`;
  return `${Math.floor(m / 60)}h ${m % 60}m`;
}

function CongestionBar({ level }: { level: number }) {
  const color = getCongestionColor(level);
  const label = level < 30 ? 'Clear' : level < 60 ? 'Moderate' : level < 80 ? 'Heavy' : 'Critical';
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span style={{ color }} className="font-medium">{label}</span>
        <span className="text-gray-500 font-mono">{level}%</span>
      </div>
      <div className="h-1.5 bg-surface-muted rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all" style={{ width: `${level}%`, backgroundColor: color }} />
      </div>
    </div>
  );
}

export default function RoutesView() {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Route | null>(null);
  const [origin, setOrigin] = useState('');
  const [dest, setDest] = useState('');
  const [recommendation, setRecommendation] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/routes').then((r) => r.json()).then((d) => {
      setRoutes(d.routes ?? []);
      setLoading(false);
    });
  }, []);

  function recommend() {
    if (!origin || !dest) return;
    const best = routes.reduce((a, b) => a.congestion < b.congestion ? a : b, routes[0]);
    setRecommendation(
      best
        ? `Recommended: ${best.name} · ${best.congestion}% congestion · ${formatDuration(best.duration)} ETA`
        : 'No route found.'
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display font-700 text-2xl text-white">Intelligent Routing</h1>
        <p className="text-gray-500 text-sm mt-1">Congestion-aware route recommendations · EKS Routing Service</p>
      </div>

      {/* Route finder */}
      <div className="card">
        <h2 className="font-display font-600 text-sm text-white mb-3">Route Recommendation Engine</h2>
        <div className="flex flex-col sm:flex-row gap-3">
          <input className="input" placeholder="Origin (e.g. CDG Airport)" value={origin}
            onChange={(e) => setOrigin(e.target.value)} />
          <input className="input" placeholder="Destination (e.g. Châtelet)" value={dest}
            onChange={(e) => setDest(e.target.value)} />
          <button onClick={recommend} className="btn-primary shrink-0">Find Route</button>
        </div>
        {recommendation && (
          <div className="mt-3 bg-brand-500/10 border border-brand-500/20 rounded-lg px-4 py-3 text-sm text-brand-300">
            🧭 {recommendation}
          </div>
        )}
      </div>

      {/* Routes table */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2 card p-0 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-surface-border">
                {['Route', 'Distance', 'Duration', 'Congestion', ''].map((h) => (
                  <th key={h} className="text-left px-4 py-3 label">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading
                ? [...Array(5)].map((_, i) => (
                    <tr key={i} className="border-b border-surface-border animate-pulse">
                      {[...Array(5)].map((_, j) => (
                        <td key={j} className="px-4 py-3"><div className="h-3 bg-surface-muted rounded w-20" /></td>
                      ))}
                    </tr>
                  ))
                : routes.map((r) => (
                    <tr
                      key={r.id}
                      onClick={() => setSelected(selected?.id === r.id ? null : r)}
                      className={cn(
                        'border-b border-surface-border cursor-pointer transition-colors text-xs',
                        selected?.id === r.id ? 'bg-brand-500/5' : 'hover:bg-surface-muted'
                      )}
                    >
                      <td className="px-4 py-3 text-white font-medium">{r.name}</td>
                      <td className="px-4 py-3 text-gray-400 font-mono">{r.distance.toFixed(1)} km</td>
                      <td className="px-4 py-3 text-gray-400 font-mono">{formatDuration(r.duration)}</td>
                      <td className="px-4 py-3 w-32">
                        <CongestionBar level={r.congestion} />
                      </td>
                      <td className="px-4 py-3">
                        <button className="text-brand-400 hover:text-brand-300 text-xs transition-colors">Select</button>
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>

        {/* Detail / summary */}
        <div className="space-y-4">
          {selected ? (
            <div className="card space-y-3 animate-slide-up">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-600 text-white text-sm">{selected.name}</h3>
                <button onClick={() => setSelected(null)} className="text-gray-500 hover:text-white">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="space-y-2 text-xs">
                {[
                  { label: 'Distance', value: `${selected.distance.toFixed(1)} km` },
                  { label: 'Est. Duration', value: formatDuration(selected.duration) },
                  { label: 'Congestion', value: `${selected.congestion}%` },
                  { label: 'Origin', value: `${selected.originLat.toFixed(4)}, ${selected.originLng.toFixed(4)}` },
                  { label: 'Destination', value: `${selected.destLat.toFixed(4)}, ${selected.destLng.toFixed(4)}` },
                ].map((row) => (
                  <div key={row.label} className="flex justify-between">
                    <span className="text-gray-500">{row.label}</span>
                    <span className="text-white font-mono">{row.value}</span>
                  </div>
                ))}
              </div>
              <CongestionBar level={selected.congestion} />
              <button className="btn-primary w-full text-xs py-2">Deploy to Fleet</button>
            </div>
          ) : (
            <div className="card text-center text-gray-500 text-xs py-8">
              Select a route to view details
            </div>
          )}

          <div className="card">
            <h3 className="font-display font-600 text-sm text-white mb-3">Routing Stack</h3>
            <div className="space-y-2 text-xs">
              {[
                { label: 'EKS Routing Service', status: 'Healthy' },
                { label: 'Redis Cache (routes)', status: 'Hit rate 94%' },
                { label: 'Aurora (geo queries)', status: 'p95 < 12ms' },
                { label: 'OpenSearch index', status: 'Up to date' },
              ].map((s) => (
                <div key={s.label} className="flex justify-between">
                  <span className="text-gray-500">{s.label}</span>
                  <span className="text-brand-400">{s.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
