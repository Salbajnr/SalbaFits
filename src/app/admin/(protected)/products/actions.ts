"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin/auth";
import { createClient } from "@/lib/supabase/server";

export type ProductFormState = { error: string | null };

const productSchema = z.object({
  productId: z.union([z.literal(""), z.uuid()]),
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().trim().max(5000),
  price: z.union([z.literal(""), z.string().regex(/^\d+(?:\.\d{1,2})?$/)]),
  type: z.enum(["made_to_measure", "ready_to_wear"]),
  status: z.enum(["draft", "published", "archived"]),
  categoryId: z.union([z.literal(""), z.uuid()]),
});

export async function saveProduct(
  _previousState: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  await requireAdmin();
  const parsed = productSchema.safeParse({
    productId: formData.get("productId") ?? "",
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description") ?? "",
    price: formData.get("price") ?? "",
    type: formData.get("type"),
    status: formData.get("status"),
    categoryId: formData.get("categoryId") ?? "",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the product details." };
  }

  const supabase = await createClient();
  const values = {
    name: parsed.data.name,
    slug: parsed.data.slug,
    description: parsed.data.description || null,
    base_price_ngn: parsed.data.price === "" ? null : Number(parsed.data.price),
    product_type: parsed.data.type,
    status: parsed.data.status,
    category_id: parsed.data.categoryId || null,
    updated_at: new Date().toISOString(),
  };
  const result = parsed.data.productId
    ? await supabase.from("products").update(values).eq("id", parsed.data.productId).select("id").single()
    : await supabase.from("products").insert(values).select("id").single();

  if (result.error) {
    return { error: `Could not save product: ${result.error.message}` };
  }
  revalidatePath("/admin/products");
  revalidatePath("/collections");
  redirect(`/admin/products/${result.data.id}`);
}

const variantSchema = z.object({
  productId: z.uuid(),
  variantId: z.union([z.literal(""), z.uuid()]),
  name: z.string().trim().min(1).max(120),
  sku: z.string().trim().max(100),
  price: z.union([z.literal(""), z.string().regex(/^\d+(?:\.\d{1,2})?$/)]),
  available: z.boolean(),
});

export async function saveProductVariant(
  _previousState: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  await requireAdmin();
  const parsed = variantSchema.safeParse({
    productId: formData.get("productId"),
    variantId: formData.get("variantId") ?? "",
    name: formData.get("name"),
    sku: formData.get("sku") ?? "",
    price: formData.get("price") ?? "",
    available: formData.get("available") === "on",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the variant details." };
  }

  const supabase = await createClient();
  const { data: product, error: productError } = await supabase
    .from("products")
    .select("id,slug")
    .eq("id", parsed.data.productId)
    .maybeSingle();
  if (productError) return { error: `Could not verify product: ${productError.message}` };
  if (!product) return { error: "Product not found." };

  const values = {
    product_id: product.id,
    name: parsed.data.name,
    sku: parsed.data.sku || null,
    price_ngn: parsed.data.price === "" ? null : Number(parsed.data.price),
    available: parsed.data.available,
  };
  const result = parsed.data.variantId
    ? await supabase.from("product_variants").update(values).eq("id", parsed.data.variantId).eq("product_id", product.id).select("id").maybeSingle()
    : await supabase.from("product_variants").insert(values).select("id").single();
  if (result.error) return { error: `Could not save product variant: ${result.error.message}` };
  if (!result.data) return { error: "Product variant not found for this product." };

  revalidatePath(`/admin/products/${product.id}`);
  revalidatePath(`/products/${product.slug}`);
  revalidatePath("/collections");
  redirect(`/admin/products/${product.id}?variant=saved`);
}

export async function archiveProduct(formData: FormData) {
  await requireAdmin();
  const productId = z.uuid().parse(formData.get("productId"));
  const supabase = await createClient();
  const { error } = await supabase
    .from("products")
    .update({ status: "archived", updated_at: new Date().toISOString() })
    .eq("id", productId);
  if (error) throw new Error(`Could not archive product: ${error.message}`);
  revalidatePath("/admin/products");
  revalidatePath(`/admin/products/${productId}`);
  revalidatePath("/collections");
  redirect("/admin/products?archived=1");
}

const allowedImageTypes = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/avif", "avif"],
]);

export async function uploadProductImage(
  _previousState: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  await requireAdmin();
  const productId = z.uuid().safeParse(formData.get("productId"));
  const altText = z.string().trim().max(200).parse(formData.get("altText") ?? "");
  const file = formData.get("image");
  if (!productId.success || !(file instanceof File) || file.size === 0) {
    return { error: "Select an image file to upload." };
  }
  if (file.size > 5 * 1024 * 1024) {
    return { error: "Image must be 5 MB or smaller." };
  }
  const extension = allowedImageTypes.get(file.type);
  if (!extension) {
    return { error: "Use a JPEG, PNG, WebP, or AVIF image." };
  }

  const supabase = await createClient();
  const { data: product, error: productError } = await supabase
    .from("products")
    .select("id")
    .eq("id", productId.data)
    .maybeSingle();
  if (productError) {
    return { error: `Could not verify product: ${productError.message}` };
  }
  if (!product) {
    return { error: "Product not found." };
  }

  const path = `${productId.data}/${crypto.randomUUID()}.${extension}`;
  const { error: uploadError } = await supabase.storage
    .from("product-images")
    .upload(path, await file.arrayBuffer(), {
      contentType: file.type,
      upsert: false,
    });
  if (uploadError) {
    return { error: `Could not upload image: ${uploadError.message}` };
  }

  const { error: imageError } = await supabase.from("product_images").insert({
    product_id: productId.data,
    storage_path: path,
    alt_text: altText || null,
  });
  if (imageError) {
    const { error: cleanupError } = await supabase.storage
      .from("product-images")
      .remove([path]);
    if (cleanupError) {
      throw new Error(
        `Could not save image metadata (${imageError.message}) or clean up the uploaded object (${cleanupError.message}).`,
      );
    }
    return { error: `Could not save image details: ${imageError.message}` };
  }

  revalidatePath(`/admin/products/${productId.data}`);
  revalidatePath("/collections");
  redirect(`/admin/products/${productId.data}?image=uploaded`);
}

export async function removeProductImage(formData: FormData) {
  await requireAdmin();
  const imageId = z.uuid().parse(formData.get("imageId"));
  const productId = z.uuid().parse(formData.get("productId"));
  const supabase = await createClient();
  const { data: image, error: imageError } = await supabase
    .from("product_images")
    .select("id,storage_path")
    .eq("id", imageId)
    .eq("product_id", productId)
    .maybeSingle();
  if (imageError) throw new Error(`Could not load product image: ${imageError.message}`);
  if (!image) throw new Error("Product image not found.");

  const { error: deleteError } = await supabase.from("product_images").delete().eq("id", imageId);
  if (deleteError) throw new Error(`Could not remove product image record: ${deleteError.message}`);
  const { error: storageError } = await supabase.storage
    .from("product-images")
    .remove([image.storage_path]);
  if (storageError) {
    throw new Error(
      `The image was removed from the catalogue, but its storage file could not be cleaned up: ${storageError.message}`,
    );
  }

  revalidatePath(`/admin/products/${productId}`);
  revalidatePath("/collections");
  redirect(`/admin/products/${productId}`);
}
