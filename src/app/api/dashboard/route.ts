import { requireAuth } from "@/shared/api/route-helpers";
import { dataDashboard, prisma } from "@/shared/data";

export async function GET(): Promise<Response> {
  const unauthorized = await requireAuth();
  if (unauthorized !== null) return unauthorized;

  const summary = await dataDashboard.getSummary(prisma, new Date());
  return Response.json(summary);
}
