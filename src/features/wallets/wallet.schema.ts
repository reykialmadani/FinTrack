import { z } from "zod";

export const WalletCreateSchema = z.object({
  name: z.string().min(1, "Nama kantong wajib diisi").max(100),
  initialBalance: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER),
});
export type WalletCreateInput = z.infer<typeof WalletCreateSchema>;

export const WalletUpdateSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  archived: z.boolean().optional(),
});
export type WalletUpdateInput = z.infer<typeof WalletUpdateSchema>;

export const WalletDtoSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  initialBalance: z.number().int(),
  balance: z.number().int(),
  archived: z.boolean(),
  createdAt: z.string(),
});
export type WalletDtoParsed = z.infer<typeof WalletDtoSchema>;

export const WalletListSchema = z.array(WalletDtoSchema);
