"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin/auth";
import { createClient } from "@/lib/supabase/server";

export type CollectionFormState = { error: string | null };

const collectionSchema = z.object({
  collectionId: z.union([z.literal(""), z.uuid()]),
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().trim().max(3000),
  published: z.boolean(),
  productIds: z.array(z.uuid()).max(200),
});

export async function saveCollection(
  _previousState: CollectionFormState,
  formData: FormData,
): Promise<CollectionFormState> {
  await requireAdmin();
  const parsed = collectionSchema.safeParse({
    collectionId: formData.get("collectionId") ?? "",
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description") ?? "",
    published: formData.get("published") === "on",
    productIds: formData.getAll("productIds"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check collection details." };
  }

  const supabase = await createClient();
  const { data: collectionId, error } = await supabase.rpc("save_collection", {
    p_collection_id: parsed.data.collectionId || null,
    p_name: parsed.data.name,
    p_slug: parsed.data.slug,
    p_description: parsed.data.description || null,
    p_published: parsed.data.published,
    p_product_ids: parsed.data.productIds,
  });
  if (error || !collectionId) {
    return { error: `Could not save collection: ${error?.message ?? "No collection ID returned."}` };
  }

  revalidatePath("/admin/collections");
  revalidatePath("/collections");
  redirect(`/admin/collections/${collectionId}`);
}

export async function createCategory(
  _previousState: CollectionFormState,
  formData: FormData,
): Promise<CollectionFormState> {
  await requireAdmin();
  const parsed = z.object({
    name: z.string().trim().min(2).max(80),
    slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  }).safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check category details." };

  const supabase = await createClient();
  const { error } = await supabase.from("product_categories").insert(parsed.data);
  if (error) return { error: `Could not create category: ${error.message}` };
  revalidatePath("/admin/settings");
  revalidatePath("/admin/products");
  redirect("/admin/settings?category=created");
}
