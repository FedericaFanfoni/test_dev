import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});

const adapter = new PrismaPg(pool);

// nuova istanza di PrismaClient, non usare quella già creata in prisma.ts
const prisma = new PrismaClient({
  adapter,
});

async function main() {
  await prisma.plan.upsert({
  where: { lookupKey: "free" },
  update: {},
  create: {
    name: "Free",
    lookupKey: "free",
    tier: "free",
    interval: null,
    sortOrder: 0,
  },
});
  await prisma.plan.upsert({
    where: { lookupKey: "basic_monthly" },
    update: {},
    create: {
      name: "Basic",
      lookupKey: "basic_monthly",
      tier: "basic",
      interval: "month",
      sortOrder: 1,
    },
  });

  await prisma.plan.upsert({
    where: { lookupKey: "pro_monthly" },
    update: {},
    create: {
      name: "Pro",
      lookupKey: "pro_monthly",
      tier: "pro",
      interval: "month",
      sortOrder: 2,
    },
  });
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());