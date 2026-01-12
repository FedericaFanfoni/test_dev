import dotenv from "dotenv";
dotenv.config({path: ".env"});

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import pg from "pg";

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL
});

const adapter = new PrismaPg(pool);

export const prisma = new PrismaClient({
  adapter,
  log: ["query", "info", "warn", "error"],
});

export async function connectDB() {
  try {
    await prisma.$connect();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};
