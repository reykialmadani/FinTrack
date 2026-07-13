// Akses data kantong. Saldo DIHITUNG dari initial_balance + Σ transaksi —
// tidak ada kolom balance (TECH.md #7, AGENTS.md aturan domain #4).
import type { PrismaClient } from "@/generated/prisma/client";
import { TransactionKind } from "@/generated/prisma/client";
import { bigintToNumber } from "./serialize";

export interface WalletDto {
  id: string;
  name: string;
  initialBalance: number;
  balance: number;
  archived: boolean;
  createdAt: string;
}

/**
 * Saldo semua kantong sekaligus (Map wallet id → saldo bigint).
 * INCOME menambah; EXPENSE & TRANSFER (asal) mengurangi; TRANSFER (tujuan) menambah;
 * ADJUSTMENT & DEBT bertanda sehingga dijumlahkan apa adanya.
 */
async function computeBalances(prisma: PrismaClient): Promise<Map<string, bigint>> {
  const [byWalletKind, transfersIn, wallets] = await Promise.all([
    prisma.transaction.groupBy({
      by: ["walletId", "kind"],
      where: { deletedAt: null },
      _sum: { amount: true },
    }),
    prisma.transaction.groupBy({
      by: ["toWalletId"],
      where: { deletedAt: null, kind: TransactionKind.TRANSFER, toWalletId: { not: null } },
      _sum: { amount: true },
    }),
    prisma.wallet.findMany({ select: { id: true, initialBalance: true } }),
  ]);

  const balances = new Map<string, bigint>();
  for (const w of wallets) balances.set(w.id, w.initialBalance);

  for (const row of byWalletKind) {
    const sum = row._sum.amount ?? 0n;
    const current = balances.get(row.walletId) ?? 0n;
    switch (row.kind) {
      case TransactionKind.INCOME:
        balances.set(row.walletId, current + sum);
        break;
      case TransactionKind.EXPENSE:
      case TransactionKind.TRANSFER:
        balances.set(row.walletId, current - sum);
        break;
      case TransactionKind.ADJUSTMENT:
      case TransactionKind.DEBT:
        balances.set(row.walletId, current + sum);
        break;
      default:
        break;
    }
  }

  for (const row of transfersIn) {
    if (row.toWalletId === null) continue;
    const sum = row._sum.amount ?? 0n;
    balances.set(row.toWalletId, (balances.get(row.toWalletId) ?? 0n) + sum);
  }

  return balances;
}

export const dataWallets = {
  async getList(prisma: PrismaClient, includeArchived: boolean): Promise<WalletDto[]> {
    const [wallets, balances] = await Promise.all([
      prisma.wallet.findMany({
        where: includeArchived ? {} : { archivedAt: null },
        orderBy: { createdAt: "asc" },
      }),
      computeBalances(prisma),
    ]);
    return wallets.map((w) => ({
      id: w.id,
      name: w.name,
      initialBalance: bigintToNumber(w.initialBalance),
      balance: bigintToNumber(balances.get(w.id) ?? w.initialBalance),
      archived: w.archivedAt !== null,
      createdAt: w.createdAt.toISOString(),
    }));
  },

  async create(
    prisma: PrismaClient,
    input: { name: string; initialBalance: number },
  ): Promise<string> {
    const wallet = await prisma.wallet.create({
      data: { name: input.name, initialBalance: BigInt(input.initialBalance) },
    });
    return wallet.id;
  },

  async update(
    prisma: PrismaClient,
    id: string,
    input: { name?: string | undefined; archived?: boolean | undefined },
  ): Promise<void> {
    await prisma.wallet.update({
      where: { id },
      data: {
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.archived !== undefined ? { archivedAt: input.archived ? new Date() : null } : {}),
      },
    });
  },
};
