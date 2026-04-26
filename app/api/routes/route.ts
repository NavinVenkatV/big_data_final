import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

function mockRoutes() {
  return [
    { id: 'R001', name: 'CDG → Châtelet', distance: 28.4, duration: 2100, congestion: 35, originLat: 49.0097, originLng: 2.5479, destLat: 48.8600, destLng: 2.3470 },
    { id: 'R002', name: 'Gare de Lyon → La Défense', distance: 15.2, duration: 1440, congestion: 72, originLat: 48.8448, originLng: 2.3735, destLat: 48.8924, destLng: 2.2360 },
    { id: 'R003', name: 'Montparnasse → Nation', distance: 9.8, duration: 960, congestion: 20, originLat: 48.8415, originLng: 2.3201, destLat: 48.8482, destLng: 2.3960 },
    { id: 'R004', name: 'Orly → Paris Centre', distance: 18.7, duration: 1800, congestion: 55, originLat: 48.7262, originLng: 2.3652, destLat: 48.8566, destLng: 2.3522 },
    { id: 'R005', name: 'Vincennes → Boulogne', distance: 22.1, duration: 2400, congestion: 88, originLat: 48.8476, originLng: 2.4393, destLat: 48.8350, destLng: 2.2500 },
  ];
}

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const count = await prisma.route.count();
    if (count === 0) return NextResponse.json({ routes: mockRoutes() });
    const routes = await prisma.route.findMany({ orderBy: { createdAt: 'desc' } });
    return NextResponse.json({ routes });
  } catch {
    return NextResponse.json({ routes: mockRoutes() });
  }
}
