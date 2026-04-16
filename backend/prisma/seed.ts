import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Seed BankHours initial record
  await prisma.bankHours.upsert({
    where: { id: 'singleton' },
    update: {},
    create: {
      id: 'singleton',
      balance: 0,
      maxDays: 3,
    },
  });

  // Seed current year AbonatedDays
  const currentYear = new Date().getFullYear();
  await prisma.abonatedDays.upsert({
    where: { year: currentYear },
    update: {},
    create: {
      year: currentYear,
      count: 0,
      maxPerYear: 6,
    },
  });

  console.log('✅ Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
