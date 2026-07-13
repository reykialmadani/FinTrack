import { WalletCreateSchema } from "@/features/wallets/wallet.schema";
import { parseBody, requireAuth } from "@/shared/api/route-helpers";
import { dataWallets, prisma } from "@/shared/data";

export async function GET(request: Request): Promise<Response> {
  const unauthorized = await requireAuth();
  if (unauthorized !== null) return unauthorized;

  const includeArchived = new URL(request.url).searchParams.get("includeArchived") === "1";
  const wallets = await dataWallets.getList(prisma, includeArchived);
  return Response.json(wallets);
}

export async function POST(request: Request): Promise<Response> {
  const unauthorized = await requireAuth();
  if (unauthorized !== null) return unauthorized;

  const parsed = await parseBody(request, WalletCreateSchema);
  if (!parsed.ok) return parsed.response;

  const id = await dataWallets.create(prisma, parsed.data);
  return Response.json({ id }, { status: 201 });
}
