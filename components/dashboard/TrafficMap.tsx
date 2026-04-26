'use client';

import { useEffect, useState, useRef } from 'react';
import { getCongestionColor, cn } from '@/lib/utils';

interface Vehicle {
  id: string;
  type: string;
  status: string;
  latitude: number;
  longitude: number;
  speed: number;
}

interface Zone {
  id: string;
  name: string;
  congestionLevel: number;
  latitude: number;
  longitude: number;
  radius: number;
}

const MOCK_ZONES: Zone[] = [
  { id: 'Z1', name: 'La Défense', congestionLevel: 82, latitude: 48.892, longitude: 2.236, radius: 40 },
  { id: 'Z2', name: 'Châtelet', congestionLevel: 71, latitude: 48.860, longitude: 2.347, radius: 35 },
  { id: 'Z3', name: 'Gare du Nord', congestionLevel: 58, latitude: 48.880, longitude: 2.355, radius: 30 },
  { id: 'Z4', name: 'Nation', congestionLevel: 25, latitude: 48.848, longitude: 2.396, radius: 25 },
  { id: 'Z5', name: 'Montparnasse', congestionLevel: 43, latitude: 48.841, longitude: 2.320, radius: 28 },
  { id: 'Z6', name: 'Orly', congestionLevel: 15, latitude: 48.726, longitude: 2.365, radius: 35 },
];

// Geo → SVG projection (simple linear)
function project(lat: number, lng: number, bounds: { minLat: number; maxLat: number; minLng: number; maxLng: number }, w: number, h: number) {
  const x = ((lng - bounds.minLng) / (bounds.maxLng - bounds.minLng)) * w;
  const y = h - ((lat - bounds.minLat) / (bounds.maxLat - bounds.minLat)) * h;
  return { x, y };
}

const BOUNDS = { minLat: 48.70, maxLat: 48.92, minLng: 2.20, maxLng: 2.46 };

const TYPE_EMOJI: Record<string, string> = { BUS: '🚌', TRAM: '🚃', BIKE: '🚲', SCOOTER: '🛵', CAR: '🚗' };

export default function TrafficMap() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [zones] = useState<Zone[]>(MOCK_ZONES);
  const [hoveredZone, setHoveredZone] = useState<Zone | null>(null);
  const [showVehicles, setShowVehicles] = useState(true);
  const [showZones, setShowZones] = useState(true);
  const W = 680, H = 440;

  useEffect(() => {
    fetch('/api/vehicles').then((r) => r.json()).then((d) => setVehicles(d.vehicles ?? []));
  }, []);

  // Animate vehicles
  useEffect(() => {
    if (!vehicles.length) return;
    const interval = setInterval(() => {
      setVehicles((prev) =>
        prev.map((v) =>
          v.status === 'ACTIVE'
            ? {
                ...v,
                latitude: v.latitude + (Math.random() - 0.5) * 0.001,
                longitude: v.longitude + (Math.random() - 0.5) * 0.001,
              }
            : v
        )
      );
    }, 1500);
    return () => clearInterval(interval);
  }, [vehicles.length]);

  const activeCount = vehicles.filter((v) => v.status === 'ACTIVE').length;
  const avgCongestion = Math.round(zones.reduce((s, z) => s + z.congestionLevel, 0) / zones.length);

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-display font-700 text-2xl text-white">Traffic Map</h1>
          <p className="text-gray-500 text-sm mt-1">Live congestion zones · Vehicle positions</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowZones((p) => !p)}
            className={cn('px-3 py-1.5 rounded-lg text-xs font-medium border transition-all',
              showZones ? 'bg-amber-500/20 text-amber-400 border-amber-500/30' : 'text-gray-500 border-surface-border')}
          >🚦 Zones</button>
          <button
            onClick={() => setShowVehicles((p) => !p)}
            className={cn('px-3 py-1.5 rounded-lg text-xs font-medium border transition-all',
              showVehicles ? 'bg-brand-500/20 text-brand-400 border-brand-500/30' : 'text-gray-500 border-surface-border')}
          >🚌 Vehicles</button>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Active Vehicles', value: activeCount, color: 'text-brand-400' },
          { label: 'Avg Congestion', value: `${avgCongestion}%`, color: 'text-amber-400' },
          { label: 'Monitored Zones', value: zones.length, color: 'text-sky-400' },
        ].map((s) => (
          <div key={s.label} className="card py-3">
            <div className={cn('font-display font-700 text-2xl', s.color)}>{s.value}</div>
            <div className="text-gray-500 text-xs mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Map canvas */}
      <div className="card p-0 overflow-hidden relative">
        <div className="absolute top-3 left-3 z-10 bg-surface/80 backdrop-blur rounded-lg p-2 border border-surface-border text-xs text-gray-400">
          Île-de-France region · Simulated data
        </div>

        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full"
          style={{ background: 'linear-gradient(135deg, #0d1b2a 0%, #0b1120 100%)' }}
        >
          {/* Grid lines */}
          {Array.from({ length: 8 }, (_, i) => (
            <line key={`h${i}`} x1={0} y1={(H / 7) * i} x2={W} y2={(H / 7) * i}
              stroke="#1f2d40" strokeWidth={0.5} />
          ))}
          {Array.from({ length: 10 }, (_, i) => (
            <line key={`v${i}`} x1={(W / 9) * i} y1={0} x2={(W / 9) * i} y2={H}
              stroke="#1f2d40" strokeWidth={0.5} />
          ))}

          {/* Congestion zones */}
          {showZones && zones.map((zone) => {
            const { x, y } = project(zone.latitude, zone.longitude, BOUNDS, W, H);
            const color = getCongestionColor(zone.congestionLevel);
            return (
              <g key={zone.id}
                onMouseEnter={() => setHoveredZone(zone)}
                onMouseLeave={() => setHoveredZone(null)}
                style={{ cursor: 'pointer' }}
              >
                <circle cx={x} cy={y} r={zone.radius} fill={color} fillOpacity={0.15} stroke={color} strokeWidth={1.5} strokeOpacity={0.5} />
                <circle cx={x} cy={y} r={zone.radius * 1.5} fill={color} fillOpacity={0.04} />
                <text x={x} y={y + 4} textAnchor="middle" fontSize={10} fill={color} fontFamily="monospace">
                  {zone.congestionLevel}%
                </text>
                <text x={x} y={y + 18} textAnchor="middle" fontSize={8} fill="#9ca3af">
                  {zone.name}
                </text>
              </g>
            );
          })}

          {/* Vehicles */}
          {showVehicles && vehicles.slice(0, 20).map((v) => {
            if (v.status === 'OFFLINE') return null;
            const { x, y } = project(v.latitude, v.longitude, BOUNDS, W, H);
            if (x < 0 || x > W || y < 0 || y > H) return null;
            const color = v.status === 'ACTIVE' ? '#25a267' : v.status === 'IDLE' ? '#6b7280' : '#f59e0b';
            return (
              <g key={v.id}>
                {v.status === 'ACTIVE' && (
                  <circle cx={x} cy={y} r={8} fill={color} fillOpacity={0.15}>
                    <animate attributeName="r" values="6;12;6" dur="2s" repeatCount="indefinite" />
                    <animate attributeName="fill-opacity" values="0.2;0;0.2" dur="2s" repeatCount="indefinite" />
                  </circle>
                )}
                <circle cx={x} cy={y} r={4} fill={color} />
                <text x={x} y={y - 8} textAnchor="middle" fontSize={9} fill="white">
                  {TYPE_EMOJI[v.type] ?? '🚗'}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Zone tooltip */}
        {hoveredZone && (
          <div className="absolute bottom-4 right-4 bg-surface-card border border-surface-border rounded-lg p-3 text-xs shadow-xl min-w-[140px]">
            <div className="font-display font-600 text-white mb-1">{hoveredZone.name}</div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: getCongestionColor(hoveredZone.congestionLevel) }} />
              <span className="text-gray-400">Congestion:</span>
              <span className="text-white font-mono">{hoveredZone.congestionLevel}%</span>
            </div>
          </div>
        )}
      </div>

      {/* Zone legend */}
      <div className="card">
        <h2 className="font-display font-600 text-sm text-white mb-3">Congestion Zone Details</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {zones.map((zone) => {
            const color = getCongestionColor(zone.congestionLevel);
            const label = zone.congestionLevel < 30 ? 'Low' : zone.congestionLevel < 60 ? 'Moderate' : zone.congestionLevel < 80 ? 'High' : 'Critical';
            return (
              <div key={zone.id} className="flex items-center justify-between bg-surface-muted rounded-lg px-3 py-2">
                <div>
                  <div className="text-xs text-white font-medium">{zone.name}</div>
                  <div className="text-[10px] text-gray-500">{label}</div>
                </div>
                <div className="font-display font-700 text-sm" style={{ color }}>{zone.congestionLevel}%</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
