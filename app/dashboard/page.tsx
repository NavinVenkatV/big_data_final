import { Suspense } from 'react';
import DashboardOverview from '@/components/dashboard/DashboardOverview';

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="text-gray-500 text-sm">Loading dashboard…</div>}>
      <DashboardOverview />
    </Suspense>
  );
}
