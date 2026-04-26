import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Admin user
  const hash = await bcrypt.hash('password123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@urbanmove.io' },
    update: {},
    create: {
      email: 'admin@urbanmove.io',
      name: 'UrbanMove Admin',
      role: 'ADMIN',
      passwordHash: hash,
    },
  });
  console.log('✅ Admin user:', admin.email);

  // Operator user
  await prisma.user.upsert({
    where: { email: 'operator@urbanmove.io' },
    update: {},
    create: {
      email: 'operator@urbanmove.io',
      name: 'Fleet Operator',
      role: 'OPERATOR',
      passwordHash: await bcrypt.hash('password123', 12),
    },
  });

  // Vehicles
  const types = ['BUS', 'TRAM', 'BIKE', 'SCOOTER', 'CAR'] as const;
  const statuses = ['ACTIVE', 'ACTIVE', 'ACTIVE', 'IDLE', 'MAINTENANCE'] as const;
  const base = { lat: 48.8566, lng: 2.3522 };

  for (let i = 0; i < 20; i++) {
    await prisma.vehicle.upsert({
      where: { vehicleId: `V${String(i + 1).padStart(3, '0')}` },
      update: {},
      create: {
        vehicleId: `V${String(i + 1).padStart(3, '0')}`,
        type: types[i % types.length],
        status: statuses[i % statuses.length],
        latitude: base.lat + (Math.random() - 0.5) * 0.1,
        longitude: base.lng + (Math.random() - 0.5) * 0.1,
        speed: Math.round(Math.random() * 80),
        batteryLevel: Math.round(Math.random() * 100),
      },
    });
  }
  console.log('✅ 20 vehicles seeded');

  // Traffic zones
  const zones = [
    { name: 'La Défense', congestionLevel: 82, latitude: 48.892, longitude: 2.236, radius: 800 },
    { name: 'Châtelet', congestionLevel: 71, latitude: 48.860, longitude: 2.347, radius: 600 },
    { name: 'Gare du Nord', congestionLevel: 58, latitude: 48.880, longitude: 2.355, radius: 500 },
    { name: 'Nation', congestionLevel: 25, latitude: 48.848, longitude: 2.396, radius: 450 },
    { name: 'Montparnasse', congestionLevel: 43, latitude: 48.841, longitude: 2.320, radius: 500 },
  ];
  for (const z of zones) {
    await prisma.trafficZone.create({ data: z });
  }
  console.log('✅ Traffic zones seeded');

  // Routes
  const routes = [
    { name: 'CDG → Châtelet', distance: 28.4, duration: 2100, congestion: 35, originLat: 49.009, originLng: 2.547, destLat: 48.860, destLng: 2.347 },
    { name: 'Gare de Lyon → La Défense', distance: 15.2, duration: 1440, congestion: 72, originLat: 48.844, originLng: 2.373, destLat: 48.892, destLng: 2.236 },
    { name: 'Montparnasse → Nation', distance: 9.8, duration: 960, congestion: 20, originLat: 48.841, originLng: 2.320, destLat: 48.848, destLng: 2.396 },
  ];
  for (const r of routes) {
    await prisma.route.create({ data: r });
  }
  console.log('✅ Routes seeded');

  // Analytics snapshots (24h)
  const now = new Date();
  for (let i = 0; i < 24; i++) {
    const ts = new Date(now.getTime() - (23 - i) * 3600 * 1000);
    await prisma.analyticsSnapshot.create({
      data: {
        timestamp: ts,
        activeVehicles: Math.round(50 + Math.random() * 150),
        avgSpeed: 20 + Math.random() * 40,
        totalEvents: Math.round(100 + Math.random() * 500),
        congestionScore: 10 + Math.random() * 70,
        alertCount: Math.round(Math.random() * 10),
      },
    });
  }
  console.log('✅ Analytics snapshots seeded');

  console.log('🎉 Seed complete!');
}

main().catch(console.error).finally(() => prisma.$disconnect());
