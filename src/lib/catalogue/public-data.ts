import "server-only";

import { io } from "next/cache";
import { getSupabaseEnvironment } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

type ProductImageRow = {
  id: string;
  product_id: string;
  storage_path: string;
  alt_text: string | null;
  position: number;
};

export async function getPublishedProducts() {
  await io();
  if (!getSupabaseEnvironment()) return [];

  const supabase = await createClient();
  const { data: products, error } = await supabase
    .from("products")
    .select("id,name,slug,description,base_price_ngn,product_type,category_id")
    .eq("status", "published")
    .order("created_at", { ascending: false });
  if (error) throw new Error(`Could not load catalogue: ${error.message}`);

  const productIds = (products ?? []).map((product) => product.id);
  let images: ProductImageRow[] = [];
  if (productIds.length) {
    const { data, error: imagesError } = await supabase
      .from("product_images")
      .select("id,product_id,storage_path,alt_text,position")
      .in("product_id", productIds)
      .order("position");
    if (imagesError) throw new Error(`Could not load catalogue images: ${imagesError.message}`);
    images = data ?? [];
  }

  const imagesByProduct = new Map<string, ProductImageRow[]>();
  for (const image of images) {
    const list = imagesByProduct.get(image.product_id) ?? [];
    list.push(image);
    imagesByProduct.set(image.product_id, list);
  }
  const { data: categories, error: categoryError } = await supabase
    .from("product_categories")
    .select("id,name");
  if (categoryError) throw new Error(`Could not load catalogue categories: ${categoryError.message}`);
  const categoryNames = new Map((categories ?? []).map((category) => [category.id, category.name]));
  return (products ?? []).map((product) => ({
    ...product,
    categoryName: product.category_id ? categoryNames.get(product.category_id) ?? null : null,
    images: imagesByProduct.get(product.id) ?? [],
  }));
}

export async function getPublishedCollection(slug: string) {
  await io();
  if (!getSupabaseEnvironment()) return null;

  const supabase = await createClient();
  const { data: collection, error } = await supabase
    .from("collections")
    .select("id,name,slug,description")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();
  if (error) throw new Error(`Could not load collection: ${error.message}`);
  if (!collection) return null;

  const { data: links, error: linksError } = await supabase
    .from("product_collections")
    .select("product_id")
    .eq("collection_id", collection.id);
  if (linksError) throw new Error(`Could not load collection products: ${linksError.message}`);
  const productIds = (links ?? []).map((link) => link.product_id);
  if (!productIds.length) return { ...collection, products: [] };

  const { data: products, error: productsError } = await supabase
    .from("products")
    .select("id,name,slug,description,base_price_ngn,product_type,category_id")
    .in("id", productIds)
    .eq("status", "published")
    .order("name");
  if (productsError) throw new Error(`Could not load collection products: ${productsError.message}`);
  const publishedProducts = products ?? [];
  const publishedProductIds = publishedProducts.map((product) => product.id);
  const [{ data: images, error: imagesError }, { data: categories, error: categoriesError }] = await Promise.all([
    supabase.from("product_images").select("id,product_id,storage_path,alt_text,position").in("product_id", publishedProductIds).order("position"),
    supabase.from("product_categories").select("id,name"),
  ]);
  if (imagesError) throw new Error(`Could not load collection images: ${imagesError.message}`);
  if (categoriesError) throw new Error(`Could not load collection categories: ${categoriesError.message}`);
  const imagesByProduct = new Map<string, ProductImageRow[]>();
  for (const image of images ?? []) {
    const list = imagesByProduct.get(image.product_id) ?? [];
    list.push(image);
    imagesByProduct.set(image.product_id, list);
  }
  const categoryNames = new Map((categories ?? []).map((category) => [category.id, category.name]));
  return {
    ...collection,
    products: publishedProducts.map((product) => ({
      ...product,
      categoryName: product.category_id ? categoryNames.get(product.category_id) ?? null : null,
      images: imagesByProduct.get(product.id) ?? [],
    })),
  };
}
