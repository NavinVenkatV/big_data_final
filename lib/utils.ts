import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNumber(n: number, decimals = 0): string {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(n);
}

export function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  if (m === 0) return `${s}s`;
  return `${m}m ${s}s`;
}

export function getCongestionColor(level: number): string {
  if (level < 30) return '#25a267'; // green
  if (level < 60) return '#f59e0b'; // amber
  if (level < 80) return '#f97316'; // orange
  return '#ef4444';               // red
}

export function getStatusColor(status: string): string {
  const map: Record<string, string> = {
    ACTIVE: '#25a267',
    IDLE: '#6b7280',
    MAINTENANCE: '#f59e0b',
    OFFLINE: '#ef4444',
  };
  return map[status] ?? '#6b7280';
}

/** Mock real-time data generator for demo */
export function generateMockVehicles(count = 20) {
  const types = ['BUS', 'TRAM', 'BIKE', 'SCOOTER', 'CAR'];
  const statuses = ['ACTIVE', 'ACTIVE', 'ACTIVE', 'IDLE', 'MAINTENANCE'];
  const base = { lat: 48.8566, lng: 2.3522 }; // Paris

  return Array.from({ length: count }, (_, i) => ({
    id: `V${String(i + 1).padStart(3, '0')}`,
    type: types[i % types.length],
    status: statuses[i % statuses.length],
    latitude: base.lat + (Math.random() - 0.5) * 0.1,
    longitude: base.lng + (Math.random() - 0.5) * 0.1,
    speed: Math.round(Math.random() * 80),
    battery: Math.round(Math.random() * 100),
  }));
}

export function generateMockAnalytics() {
  const hours = Array.from({ length: 24 }, (_, i) => ({
    hour: `${String(i).padStart(2, '0')}:00`,
    vehicles: Math.round(50 + Math.random() * 150),
    avgSpeed: Math.round(20 + Math.random() * 40),
    events: Math.round(100 + Math.random() * 500),
    congestion: Math.round(10 + Math.random() * 70),
  }));
  return hours;
}
