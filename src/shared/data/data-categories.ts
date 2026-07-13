import type { PrismaClient } from "@/generated/prisma/client";
import { CategoryType } from "@/generated/prisma/client";

export interface CategoryDto {
  id: string;
  name: string;
  type: "income" | "expense";
  isSystem: boolean;
  isActive: boolean;
}

function toDto(cat: {
  id: string;
  name: string;
  type: CategoryType;
  isSystem: boolean;
  isActive: boolean;
}): CategoryDto {
  return {
    id: cat.id,
    name: cat.name,
    type: cat.type === CategoryType.INCOME ? "income" : "expense",
    isSystem: cat.isSystem,
    isActive: cat.isActive,
  };
}

export const dataCategories = {
  async getList(
    prisma: PrismaClient,
    filter: { type?: "income" | "expense"; includeInactive: boolean },
  ): Promise<CategoryDto[]> {
    const categories = await prisma.category.findMany({
      where: {
        ...(filter.type !== undefined
          ? { type: filter.type === "income" ? CategoryType.INCOME : CategoryType.EXPENSE }
          : {}),
        ...(filter.includeInactive ? {} : { isActive: true }),
      },
      orderBy: [{ type: "asc" }, { name: "asc" }],
    });
    return categories.map(toDto);
  },

  async create(
    prisma: PrismaClient,
    input: { name: string; type: "income" | "expense" },
  ): Promise<string> {
    const category = await prisma.category.create({
      data: {
        name: input.name,
        type: input.type === "income" ? CategoryType.INCOME : CategoryType.EXPENSE,
      },
    });
    return category.id;
  },

  /** Kategori sistem tidak boleh dinonaktifkan/di-rename (§3.3). */
  async update(
    prisma: PrismaClient,
    id: string,
    input: { name?: string | undefined; isActive?: boolean | undefined },
  ): Promise<{ ok: true } | { ok: false; reason: "system_category" }> {
    const category = await prisma.category.findUnique({ where: { id } });
    if (category === null) return { ok: false, reason: "system_category" };
    if (category.isSystem) return { ok: false, reason: "system_category" };
    await prisma.category.update({
      where: { id },
      data: {
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
      },
    });
    return { ok: true };
  },
};
