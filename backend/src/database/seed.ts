import bcrypt from 'bcrypt';
import { Prisma, Role } from '@prisma/client';
import '../config/env';
import { prisma } from './prisma';

const daysFromNow = (days: number, hour = 19): Date => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, 0, 0, 0);
  return date;
};

async function seed(): Promise<void> {
  const adminEmail = process.env.SEED_ADMIN_EMAIL ?? 'admin@eventvault.dev';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? 'AdminPass123!';
  const userEmail = process.env.SEED_USER_EMAIL ?? 'user@eventvault.dev';
  const userPassword = process.env.SEED_USER_PASSWORD ?? 'UserPass123!';

  const [adminHash, userHash] = await Promise.all([
    bcrypt.hash(adminPassword, 10),
    bcrypt.hash(userPassword, 10)
  ]);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: 'Platform Admin',
      email: adminEmail,
      password: adminHash,
      role: Role.ADMIN
    }
  });

  await prisma.user.upsert({
    where: { email: userEmail },
    update: {},
    create: {
      name: 'Aarav Sharma',
      email: userEmail,
      password: userHash,
      role: Role.USER
    }
  });

  const sampleEvents = [
    {
      eventCode: 'TECH-SUMMIT-26',
      name: 'Distributed Systems & Clean Architecture Summit',
      venue: 'Bengaluru International Convention Centre',
      category: 'Technology',
      description:
        'A full-day engineering conference exploring high-concurrency backends, PostgreSQL internals, TDD kata practices, and resilient frontend architecture.',
      dateTime: daysFromNow(14, 10),
      ticketPrice: new Prisma.Decimal('1499.00'),
      totalSeats: 250,
      availableSeats: 250
    },
    {
      eventCode: 'MUSIC-NOCTURNE-26',
      name: 'Midnight Electronic & Symphony Live',
      venue: 'NSCI Dome, Mumbai',
      category: 'Music',
      description:
        'An immersive evening combining live philharmonic orchestration with analog synthesizer soundscapes and spatial lighting.',
      dateTime: daysFromNow(9, 20),
      ticketPrice: new Prisma.Decimal('2250.00'),
      totalSeats: 400,
      availableSeats: 400
    },
    {
      eventCode: 'DESIGN-CRAFT-26',
      name: 'Product Craft & Design Systems Forum',
      venue: 'Hyderabad HITEX Pavilion',
      category: 'Design',
      description:
        'Practical workshops with principal product designers on typography, accessible design tokens, and interaction polish.',
      dateTime: daysFromNow(21, 11),
      ticketPrice: new Prisma.Decimal('1199.00'),
      totalSeats: 120,
      availableSeats: 120
    },
    {
      eventCode: 'SPORTS-DERBY-26',
      name: 'Premier Night Cricket & Fan Fest',
      venue: 'Chinnaswamy Arena, Bengaluru',
      category: 'Sports',
      description:
        'Floodlit T20 exhibition match followed by player Q&A, live acoustics, and stadium fan zones.',
      dateTime: daysFromNow(6, 19),
      ticketPrice: new Prisma.Decimal('1800.00'),
      totalSeats: 600,
      availableSeats: 600
    },
    {
      eventCode: 'WORKSHOP-TDD-26',
      name: 'Hands-On TDD & Refactoring Workshop',
      venue: 'Pune Software Guild Hall',
      category: 'Workshop',
      description:
        'Intensive Red-Green-Refactor pairing sessions focused on domain modeling, testability, and zero-defect database transactions.',
      dateTime: daysFromNow(18, 9),
      ticketPrice: new Prisma.Decimal('899.00'),
      totalSeats: 60,
      availableSeats: 60
    },
    {
      eventCode: 'ARTS-THEATRE-26',
      name: 'Contemporary Stage: The Glass Architect',
      venue: 'Kamani Auditorium, New Delhi',
      category: 'Arts',
      description:
        'Critically acclaimed contemporary drama exploring ambition, legacy, and urban memory across two acts.',
      dateTime: daysFromNow(12, 18),
      ticketPrice: new Prisma.Decimal('750.00'),
      totalSeats: 180,
      availableSeats: 180
    }
  ];

  for (const evt of sampleEvents) {
    await prisma.event.upsert({
      where: { eventCode: evt.eventCode },
      update: {},
      create: evt
    });
  }

  console.log('Database seeded successfully.');
}

seed()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
