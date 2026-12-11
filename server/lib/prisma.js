require('dotenv/config');
const pg = require('pg');
const { PrismaPg } = require('@prisma/adapter-pg');
const { PrismaClient } = require('../generated/prisma');

const connectionString = process.env.DATABASE_URL;

const globalForPrisma = globalThis;

function createPrismaClient() {
  if (!connectionString) {
    throw new Error('DATABASE_URL environment variable is required to connect to Neon PostgreSQL.');
  }
  const pool = new pg.Pool({
    connectionString,
    ssl: connectionString.includes('neon.tech') || connectionString.includes('sslmode=require')
      ? { rejectUnauthorized: false }
      : undefined,
  });
  const adapter = new PrismaPg(pool);
  return new PrismaClient({ adapter });
}

const prisma = globalForPrisma.__starPrisma || createPrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.__starPrisma = prisma;
}

module.exports = { prisma };
