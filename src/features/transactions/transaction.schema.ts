import { z } from "zod";

// Nominal = integer Rupiah utuh (AGENTS.md aturan domain #5).
const amountSchema = z.number().int().positive().max(Number.MAX_SAFE_INTEGER);

export const TransactionCreateSchema = z.object({
  kind: z.enum(["income", "expense"]),
  amount: amountSchema,
  date: z.iso.date(),
  walletId: z.uuid(),
  categoryId: z.uuid(),
  note: z.string().max(500).optional(),
});
export type TransactionCreateInput = z.infer<typeof TransactionCreateSchema>;

export const TransactionUpdateSchema = z.object({
  amount: amountSchema.optional(),
  date: z.iso.date().optional(),
  walletId: z.uuid().optional(),
  toWalletId: z.uuid().optional(),
  categoryId: z.uuid().optional(),
  note: z.string().max(500).nullable().optional(),
});
export type TransactionUpdateInput = z.infer<typeof TransactionUpdateSchema>;

export const TransferCreateSchema = z
  .object({
    amount: amountSchema,
    date: z.iso.date(),
    fromWalletId: z.uuid(),
    toWalletId: z.uuid(),
    adminFee: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER).optional(),
    note: z.string().max(500).optional(),
  })
  .refine((v) => v.fromWalletId !== v.toWalletId, {
    message: "Kantong asal dan tujuan tidak boleh sama",
    path: ["toWalletId"],
  });
export type TransferCreateInput = z.infer<typeof TransferCreateSchema>;

export const TransactionDtoSchema = z.object({
  id: z.uuid(),
  kind: z.enum(["income", "expense", "transfer"]),
  amount: z.number().int(),
  date: z.iso.date(),
  walletId: z.uuid(),
  walletName: z.string(),
  toWalletId: z.uuid().nullable(),
  toWalletName: z.string().nullable(),
  categoryId: z.uuid().nullable(),
  categoryName: z.string().nullable(),
  note: z.string().nullable(),
  adminFee: z.number().int().nullable(),
  createdAt: z.string(),
});
export type TransactionDtoParsed = z.infer<typeof TransactionDtoSchema>;

export const TransactionListResponseSchema = z.object({
  items: z.array(TransactionDtoSchema),
  total: z.number().int().nonnegative(),
});
export type TransactionListResponse = z.infer<typeof TransactionListResponseSchema>;

export const TransactionListQuerySchema = z.object({
  kind: z.enum(["income", "expense", "transfer"]),
  walletId: z.uuid().optional(),
  categoryId: z.uuid().optional(),
  dateFrom: z.iso.date().optional(),
  dateTo: z.iso.date().optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(25),
});
