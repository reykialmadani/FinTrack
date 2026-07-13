import { PrismaPg } from "@prisma/adapter-pg";
import { CategoryType, PrismaClient } from "../src/generated/prisma/client";

const DEFAULT_CATEGORIES: ReadonlyArray<{
  name: string;
  type: CategoryType;
  isSystem?: boolean;
  systemKey?: string;
}> = [
  { name: "Gaji", type: CategoryType.INCOME },
  { name: "Freelance", type: CategoryType.INCOME },
  { name: "Investasi", type: CategoryType.INCOME },
  { name: "Lainnya", type: CategoryType.INCOME },
  { name: "Makanan", type: CategoryType.EXPENSE },
  { name: "Tagihan", type: CategoryType.EXPENSE },
  { name: "Transportasi", type: CategoryType.EXPENSE },
  { name: "Hiburan", type: CategoryType.EXPENSE },
  { name: "Kesehatan", type: CategoryType.EXPENSE },
  { name: "Lainnya", type: CategoryType.EXPENSE },
  // Kategori sistem (§3.3) — tidak bisa dihapus, dicari via system_key.
  { name: "Biaya Admin", type: CategoryType.EXPENSE, isSystem: true, systemKey: "admin_fee" },
  {
    name: "Penyesuaian Saldo",
    type: CategoryType.EXPENSE,
    isSystem: true,
    systemKey: "balance_adjustment",
  },
  {
    name: "Bunga Hutang",
    type: CategoryType.EXPENSE,
    isSystem: true,
    systemKey: "debt_interest",
  },
  {
    name: "Bunga Piutang",
    type: CategoryType.INCOME,
    isSystem: true,
    systemKey: "receivable_interest",
  },
];

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL belum di-set. Isi .env terlebih dahulu.");

  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });

  for (const cat of DEFAULT_CATEGORIES) {
    const existing = await prisma.category.findFirst({
      where: { name: cat.name, type: cat.type },
    });
    if (existing) continue;
    await prisma.category.create({
      data: {
        name: cat.name,
        type: cat.type,
        isSystem: cat.isSystem ?? false,
        systemKey: cat.systemKey ?? null,
      },
    });
    console.log(`Kategori dibuat: ${cat.name} (${cat.type})`);
  }

  await prisma.$disconnect();
  console.log("Seed selesai.");
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
