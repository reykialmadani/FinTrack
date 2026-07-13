import { CategoryCreateSchema } from "@/features/categories/category.schema";
import { parseBody, requireAuth } from "@/shared/api/route-helpers";
import { dataCategories, prisma } from "@/shared/data";

export async function GET(request: Request): Promise<Response> {
  const unauthorized = await requireAuth();
  if (unauthorized !== null) return unauthorized;

  const searchParams = new URL(request.url).searchParams;
  const typeParam = searchParams.get("type");
  const type = typeParam === "income" || typeParam === "expense" ? typeParam : undefined;
  const includeInactive = searchParams.get("includeInactive") === "1";

  const categories = await dataCategories.getList(prisma, {
    ...(type !== undefined ? { type } : {}),
    includeInactive,
  });
  return Response.json(categories);
}

export async function POST(request: Request): Promise<Response> {
  const unauthorized = await requireAuth();
  if (unauthorized !== null) return unauthorized;

  const parsed = await parseBody(request, CategoryCreateSchema);
  if (!parsed.ok) return parsed.response;

  const id = await dataCategories.create(prisma, parsed.data);
  return Response.json({ id }, { status: 201 });
}
