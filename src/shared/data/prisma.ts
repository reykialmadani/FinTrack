// Singleton PrismaClient (server-only). Pola global mencegah koneksi menumpuk saat HMR dev.
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as unknown as { prismaClient?: PrismaClient };

function createPrisma(): PrismaClient {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL belum di-set — ikuti SUPABASE-SETUP.md langkah 4.");
  }
  return new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
}

export const prisma: PrismaClient = globalForPrisma.prismaClient ?? createPrisma();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prismaClient = prisma;
}
