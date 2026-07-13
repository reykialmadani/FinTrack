import { CategoryUpdateSchema } from "@/features/categories/category.schema";
import { parseBody, requireAuth } from "@/shared/api/route-helpers";
import { dataCategories, prisma } from "@/shared/data";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<Response> {
  const unauthorized = await requireAuth();
  if (unauthorized !== null) return unauthorized;

  const parsed = await parseBody(request, CategoryUpdateSchema);
  if (!parsed.ok) return parsed.response;

  const { id } = await params;
  const result = await dataCategories.update(prisma, id, parsed.data);
  if (!result.ok) {
    return Response.json(
      { error: "Kategori sistem tidak dapat diubah atau dinonaktifkan" },
      { status: 422 },
    );
  }
  return Response.json({ ok: true });
}
