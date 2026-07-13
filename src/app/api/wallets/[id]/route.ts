import { WalletUpdateSchema } from "@/features/wallets/wallet.schema";
import { parseBody, requireAuth } from "@/shared/api/route-helpers";
import { dataWallets, prisma } from "@/shared/data";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<Response> {
  const unauthorized = await requireAuth();
  if (unauthorized !== null) return unauthorized;

  const parsed = await parseBody(request, WalletUpdateSchema);
  if (!parsed.ok) return parsed.response;

  const { id } = await params;
  await dataWallets.update(prisma, id, parsed.data);
  return Response.json({ ok: true });
}
