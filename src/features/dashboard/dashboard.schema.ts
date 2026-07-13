import { z } from "zod";
import { WalletDtoSchema } from "@/features/wallets/wallet.schema";

export const DashboardSummarySchema = z.object({
  totalBalance: z.number().int(),
  wallets: z.array(WalletDtoSchema),
  monthIncome: z.number().int(),
  monthExpense: z.number().int(),
  trend: z.array(
    z.object({
      month: z.string(),
      income: z.number().int(),
      expense: z.number().int(),
    }),
  ),
});
export type DashboardSummaryParsed = z.infer<typeof DashboardSummarySchema>;
export type TrendPoint = DashboardSummaryParsed["trend"][number];
