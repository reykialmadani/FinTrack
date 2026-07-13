import { TransferCreateSchema } from "@/features/transactions/transaction.schema";
import { parseBody, requireAuth } from "@/shared/api/route-helpers";
import { dataTransactions, prisma } from "@/shared/data";

export async function POST(request: Request): Promise<Response> {
  const unauthorized = await requireAuth();
  if (unauthorized !== null) return unauthorized;

  const parsed = await parseBody(request, TransferCreateSchema);
  if (!parsed.ok) return parsed.response;

  const result = await dataTransactions.createTransfer(prisma, parsed.data);
  if (!result.ok) {
    return Response.json(
      { error: "Kategori sistem 'Biaya Admin' belum ada — jalankan npm run db:seed" },
      { status: 422 },
    );
  }
  return Response.json({ id: result.id }, { status: 201 });
}
