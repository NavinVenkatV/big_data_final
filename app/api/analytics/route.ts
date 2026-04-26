import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { generateMockAnalytics } from '@/lib/utils';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const count = await prisma.analyticsSnapshot.count();
    if (count === 0) {
      return NextResponse.json({ snapshots: generateMockAnalytics() });
    }
    const snapshots = await prisma.analyticsSnapshot.findMany({
      orderBy: { timestamp: 'asc' },
      take: 24,
    });
    return NextResponse.json({ snapshots });
  } catch {
    return NextResponse.json({ snapshots: generateMockAnalytics() });
  }
}
