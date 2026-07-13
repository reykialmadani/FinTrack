import type { Prisma, PrismaClient } from "@/generated/prisma/client";
import { TransactionKind } from "@/generated/prisma/client";
import { bigintToNumber, dateToIso, isoToDate } from "./serialize";

export interface TransactionDto {
  id: string;
  kind: "income" | "expense" | "transfer";
  amount: number;
  date: string;
  walletId: string;
  walletName: string;
  toWalletId: string | null;
  toWalletName: string | null;
  categoryId: string | null;
  categoryName: string | null;
  note: string | null;
  /** Transfer dengan biaya admin menautkan expense "Biaya Admin" (§4.4). */
  adminFee: number | null;
  createdAt: string;
}

export interface TransactionListFilter {
  kind: "income" | "expense" | "transfer";
  walletId?: string | undefined;
  categoryId?: string | undefined;
  dateFrom?: string | undefined;
  dateTo?: string | undefined;
  page: number;
  pageSize: number;
}

const kindToDb: Record<TransactionListFilter["kind"], TransactionKind> = {
  income: TransactionKind.INCOME,
  expense: TransactionKind.EXPENSE,
  transfer: TransactionKind.TRANSFER,
};

const includeRelations = {
  wallet: { select: { name: true } },
  toWallet: { select: { name: true } },
  category: { select: { name: true } },
  adminFees: { where: { deletedAt: null }, select: { amount: true } },
} satisfies Prisma.TransactionInclude;

type TransactionWithRelations = Prisma.TransactionGetPayload<{ include: typeof includeRelations }>;

function toDto(tx: TransactionWithRelations): TransactionDto {
  const kind =
    tx.kind === TransactionKind.INCOME
      ? "income"
      : tx.kind === TransactionKind.EXPENSE
        ? "expense"
        : "transfer";
  const fee = tx.adminFees[0];
  return {
    id: tx.id,
    kind,
    amount: bigintToNumber(tx.amount),
    date: dateToIso(tx.date),
    walletId: tx.walletId,
    walletName: tx.wallet.name,
    toWalletId: tx.toWalletId,
    toWalletName: tx.toWallet?.name ?? null,
    categoryId: tx.categoryId,
    categoryName: tx.category?.name ?? null,
    note: tx.note,
    adminFee: fee !== undefined ? bigintToNumber(fee.amount) : null,
    createdAt: tx.createdAt.toISOString(),
  };
}

export const dataTransactions = {
  async getList(
    prisma: PrismaClient,
    filter: TransactionListFilter,
  ): Promise<{ items: TransactionDto[]; total: number }> {
    const where: Prisma.TransactionWhereInput = {
      deletedAt: null,
      kind: kindToDb[filter.kind],
      // Biaya admin transfer tidak ditampilkan sebagai baris expense mandiri di
      // riwayat — ia melekat pada baris transfernya.
      ...(filter.kind === "expense" ? { linkedTransferId: null } : {}),
      ...(filter.walletId !== undefined
        ? filter.kind === "transfer"
          ? { OR: [{ walletId: filter.walletId }, { toWalletId: filter.walletId }] }
          : { walletId: filter.walletId }
        : {}),
      ...(filter.categoryId !== undefined ? { categoryId: filter.categoryId } : {}),
      ...(filter.dateFrom !== undefined || filter.dateTo !== undefined
        ? {
            date: {
              ...(filter.dateFrom !== undefined ? { gte: isoToDate(filter.dateFrom) } : {}),
              ...(filter.dateTo !== undefined ? { lte: isoToDate(filter.dateTo) } : {}),
            },
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      prisma.transaction.findMany({
        where,
        include: includeRelations,
        orderBy: [{ date: "desc" }, { createdAt: "desc" }],
        skip: (filter.page - 1) * filter.pageSize,
        take: filter.pageSize,
      }),
      prisma.transaction.count({ where }),
    ]);

    return { items: items.map(toDto), total };
  },

  async create(
    prisma: PrismaClient,
    input: {
      kind: "income" | "expense";
      amount: number;
      date: string;
      walletId: string;
      categoryId: string;
      note?: string | undefined;
    },
  ): Promise<string> {
    const tx = await prisma.transaction.create({
      data: {
        kind: kindToDb[input.kind],
        amount: BigInt(input.amount),
        date: isoToDate(input.date),
        walletId: input.walletId,
        categoryId: input.categoryId,
        note: input.note ?? null,
      },
    });
    return tx.id;
  },

  /**
   * Transfer antar kantong + biaya admin opsional (§4.4) — atomik via $transaction:
   * baris TRANSFER dan baris EXPENSE "Biaya Admin" tidak boleh setengah jadi (TECH.md #6).
   */
  async createTransfer(
    prisma: PrismaClient,
    input: {
      amount: number;
      date: string;
      fromWalletId: string;
      toWalletId: string;
      adminFee?: number | undefined;
      note?: string | undefined;
    },
  ): Promise<{ ok: true; id: string } | { ok: false; reason: "missing_admin_fee_category" }> {
    const adminFeeCategory =
      input.adminFee !== undefined && input.adminFee > 0
        ? await prisma.category.findUnique({ where: { systemKey: "admin_fee" } })
        : null;
    if (input.adminFee !== undefined && input.adminFee > 0 && adminFeeCategory === null) {
      return { ok: false, reason: "missing_admin_fee_category" };
    }

    const id = await prisma.$transaction(async (txClient) => {
      const transfer = await txClient.transaction.create({
        data: {
          kind: TransactionKind.TRANSFER,
          amount: BigInt(input.amount),
          date: isoToDate(input.date),
          walletId: input.fromWalletId,
          toWalletId: input.toWalletId,
          note: input.note ?? null,
        },
      });
      if (input.adminFee !== undefined && input.adminFee > 0 && adminFeeCategory !== null) {
        await txClient.transaction.create({
          data: {
            kind: TransactionKind.EXPENSE,
            amount: BigInt(input.adminFee),
            date: isoToDate(input.date),
            walletId: input.fromWalletId,
            categoryId: adminFeeCategory.id,
            note: "Biaya admin transfer",
            linkedTransferId: transfer.id,
          },
        });
      }
      return transfer.id;
    });

    return { ok: true, id };
  },

  async update(
    prisma: PrismaClient,
    id: string,
    input: {
      amount?: number | undefined;
      date?: string | undefined;
      walletId?: string | undefined;
      toWalletId?: string | undefined;
      categoryId?: string | undefined;
      note?: string | null | undefined;
    },
  ): Promise<void> {
    await prisma.transaction.update({
      where: { id },
      data: {
        ...(input.amount !== undefined ? { amount: BigInt(input.amount) } : {}),
        ...(input.date !== undefined ? { date: isoToDate(input.date) } : {}),
        ...(input.walletId !== undefined ? { walletId: input.walletId } : {}),
        ...(input.toWalletId !== undefined ? { toWalletId: input.toWalletId } : {}),
        ...(input.categoryId !== undefined ? { categoryId: input.categoryId } : {}),
        ...(input.note !== undefined ? { note: input.note } : {}),
      },
    });
  },

  async getById(prisma: PrismaClient, id: string): Promise<TransactionDto | null> {
    const tx = await prisma.transaction.findFirst({
      where: { id, deletedAt: null },
      include: includeRelations,
    });
    return tx === null ? null : toDto(tx);
  },

  /** Soft delete (§4.6). Menghapus transfer ikut menghapus expense biaya admin tautannya. */
  async softDelete(prisma: PrismaClient, id: string): Promise<void> {
    const now = new Date();
    await prisma.$transaction([
      prisma.transaction.updateMany({ where: { id }, data: { deletedAt: now } }),
      prisma.transaction.updateMany({
        where: { linkedTransferId: id, deletedAt: null },
        data: { deletedAt: now },
      }),
    ]);
  },
};
