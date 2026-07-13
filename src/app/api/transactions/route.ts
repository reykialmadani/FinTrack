import {
  TransactionCreateSchema,
  TransactionListQuerySchema,
} from "@/features/transactions/transaction.schema";
import { parseBody, parseQuery, requireAuth } from "@/shared/api/route-helpers";
import { dataTransactions, prisma } from "@/shared/data";

export async function GET(request: Request): Promise<Response> {
  const unauthorized = await requireAuth();
  if (unauthorized !== null) return unauthorized;

  const parsed = parseQuery(request.url, TransactionListQuerySchema);
  if (!parsed.ok) return parsed.response;

  const result = await dataTransactions.getList(prisma, parsed.data);
  return Response.json(result);
}

export async function POST(request: Request): Promise<Response> {
  const unauthorized = await requireAuth();
  if (unauthorized !== null) return unauthorized;

  const parsed = await parseBody(request, TransactionCreateSchema);
  if (!parsed.ok) return parsed.response;

  const id = await dataTransactions.create(prisma, parsed.data);
  return Response.json({ id }, { status: 201 });
}
