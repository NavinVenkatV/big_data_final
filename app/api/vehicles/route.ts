import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { generateMockVehicles } from '@/lib/utils';

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const count = await prisma.vehicle.count();
    // If DB is empty, return mock data for demo
    if (count === 0) {
      return NextResponse.json({ vehicles: generateMockVehicles(20) });
    }
    const vehicles = await prisma.vehicle.findMany({
      orderBy: { lastSeen: 'desc' },
      take: 100,
    });
    return NextResponse.json({ vehicles });
  } catch {
    return NextResponse.json({ vehicles: generateMockVehicles(20) });
  }
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();
    const vehicle = await prisma.vehicle.create({ data: body });
    return NextResponse.json({ vehicle }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Failed to create vehicle' }, { status: 500 });
  }
}
