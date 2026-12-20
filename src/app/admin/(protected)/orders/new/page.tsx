import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/admin/auth";
import { createClient } from "@/lib/supabase/server";
import { CreateOrderForm } from "../create-order-form";

export const metadata: Metadata = { title: "Create Order" };

export default async function NewOrderPage() {
  await requireAdmin();
  const supabase = await createClient();
  const [{ data: customers, error: customerError }, { data: products, error: productError }] = await Promise.all([
    supabase.from("customers").select("id,profile_id,customer_reference").is("deleted_at", null).order("created_at", { ascending: false }).limit(500),
    supabase.from("products").select("id,name,base_price_ngn").eq("status", "published").order("name"),
  ]);
  if (customerError) throw new Error(`Could not load customers: ${customerError.message}`);
  if (productError) throw new Error(`Could not load products: ${productError.message}`);

  const profileIds = [...new Set((customers ?? []).map((customer) => customer.profile_id).filter((id): id is string => Boolean(id)))];
  const productIds = (products ?? []).map((product) => product.id);
  const [{ data: profiles, error: profileError }, { data: variants, error: variantError }] = await Promise.all([
    profileIds.length ? supabase.from("profiles").select("id,full_name,phone").in("id", profileIds) : Promise.resolve({ data: [], error: null }),
    productIds.length ? supabase.from("product_variants").select("id,product_id,name,price_ngn,available").in("product_id", productIds) : Promise.resolve({ data: [], error: null }),
  ]);
  if (profileError) throw new Error(`Could not load customer names: ${profileError.message}`);
  if (variantError) throw new Error(`Could not load product variants: ${variantError.message}`);

  const profileMap = new Map((profiles ?? []).map((profile) => [profile.id, profile]));
  type Variant = {
    id: string;
    product_id: string;
    name: string;
    price_ngn: string | number | null;
    available: boolean;
  };
  const variantsByProduct = new Map<string, Variant[]>();
  for (const variant of variants ?? []) {
    const list: Variant[] = variantsByProduct.get(variant.product_id) ?? [];
    list.push(variant);
    variantsByProduct.set(variant.product_id, list);
  }
  const customerOptions = (customers ?? []).map((customer) => {
    const profile = customer.profile_id ? profileMap.get(customer.profile_id) : null;
    return {
      id: customer.id,
      label: `${profile?.full_name ?? "Customer"}${profile?.phone ? ` · ${profile.phone}` : ""}`,
      reference: customer.customer_reference,
    };
  });
  const productOptions = (products ?? []).map((product) => ({
    id: product.id,
    name: product.name,
    price: product.base_price_ngn,
    variants: (variantsByProduct.get(product.id) ?? []).map((variant) => ({
      id: variant.id,
      name: variant.name,
      price: variant.price_ngn,
      available: variant.available,
    })),
  }));

  return (
    <main className="mx-auto max-w-5xl p-5 sm:p-8 lg:p-10">
      <Link href="/admin/orders" className="inline-flex items-center gap-2 text-sm font-bold text-[#8a6637]"><ArrowLeft className="h-4 w-4" /> Orders</Link>
      <p className="mt-5 text-xs font-bold uppercase tracking-[0.25em] text-[#8a6637]">In-person and assisted orders</p>
      <h1 className="mt-2 font-[family-name:var(--font-display)] text-5xl">Create order</h1>
      {!customerOptions.length && <p className="mt-4 rounded-sm bg-amber-50 p-4 text-sm text-amber-950">Add a customer first.</p>}
      {!productOptions.length && <p className="mt-4 rounded-sm bg-amber-50 p-4 text-sm text-amber-950">Publish a product before creating an order.</p>}
      <CreateOrderForm customers={customerOptions} products={productOptions} />
    </main>
  );
}
