'use client';

import { useRouter } from 'next/navigation';
import type { JWTPayload } from '@/lib/auth';

export default function TopBar({ user }: { user: JWTPayload }) {
  const router = useRouter();

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/auth/login');
  }

  const now = new Date();
  const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  const dateStr = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

  return (
    <header className="h-14 bg-surface-card border-b border-surface-border flex items-center justify-between px-6 shrink-0">
      <div className="flex items-center gap-4">
        {/* Live indicator */}
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-500" />
          </span>
          <span className="text-xs text-brand-400 font-mono font-medium">LIVE</span>
        </div>
        <div className="h-4 w-px bg-surface-border" />
        <span className="text-xs text-gray-500 font-mono">{dateStr} · {timeStr}</span>
      </div>

      <div className="flex items-center gap-4">
        {/* Alert bell */}
        <button className="relative text-gray-500 hover:text-white transition-colors">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
          <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-red-500 rounded-full" />
        </button>

        {/* User */}
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-full bg-brand-700 flex items-center justify-center">
            <span className="text-xs font-display font-700 text-brand-200">
              {user.email.charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="hidden sm:block">
            <div className="text-xs font-medium text-white leading-tight">{user.email.split('@')[0]}</div>
            <div className="text-[10px] text-gray-500 capitalize">{user.role.toLowerCase()}</div>
          </div>
        </div>

        <button onClick={handleLogout} className="btn-ghost text-xs px-3 py-1.5">
          Logout
        </button>
      </div>
    </header>
  );
}
