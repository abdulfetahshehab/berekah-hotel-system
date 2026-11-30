
import { PrismaClient } from '@prisma/client';

// Reuse the same PrismaClient across hot-reloads in development.
// In production, only one instance is ever created anyway.
const globalForPrisma = globalThis;

export const prisma = globalForPrisma.prisma ?? new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
} 