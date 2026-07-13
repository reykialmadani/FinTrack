import { TransactionUpdateSchema } from "@/features/transactions/transaction.schema";
import { parseBody, requireAuth } from "@/shared/api/route-helpers";
import { dataTransactions, prisma } from "@/shared/data";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<Response> {
  const unauthorized = await requireAuth();
  if (unauthorized !== null) return unauthorized;

  const { id } = await params;
  const tx = await dataTransactions.getById(prisma, id);
  if (tx === null) {
    return Response.json({ error: "Transaksi tidak ditemukan" }, { status: 404 });
  }
  return Response.json(tx);
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<Response> {
  const unauthorized = await requireAuth();
  if (unauthorized !== null) return unauthorized;

  const parsed = await parseBody(request, TransactionUpdateSchema);
  if (!parsed.ok) return parsed.response;

  const { id } = await params;
  await dataTransactions.update(prisma, id, parsed.data);
  return Response.json({ ok: true });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<Response> {
  const unauthorized = await requireAuth();
  if (unauthorized !== null) return unauthorized;

  const { id } = await params;
  await dataTransactions.softDelete(prisma, id);
  return Response.json({ ok: true });
}
