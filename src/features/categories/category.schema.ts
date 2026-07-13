import { z } from "zod";

export const CategoryCreateSchema = z.object({
  name: z.string().min(1, "Nama kategori wajib diisi").max(100),
  type: z.enum(["income", "expense"]),
});
export type CategoryCreateInput = z.infer<typeof CategoryCreateSchema>;

export const CategoryUpdateSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  isActive: z.boolean().optional(),
});
export type CategoryUpdateInput = z.infer<typeof CategoryUpdateSchema>;

export const CategoryDtoSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  type: z.enum(["income", "expense"]),
  isSystem: z.boolean(),
  isActive: z.boolean(),
});
export type CategoryDtoParsed = z.infer<typeof CategoryDtoSchema>;

export const CategoryListSchema = z.array(CategoryDtoSchema);
