"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import { createClient } from "@/lib/supabase/server";

export type CreateOrderState = { error: string | null };

const createOrderSchema = z.object({
  customerId: z.uuid(),
  productId: z.uuid(),
  variantId: z.union([z.literal(""), z.uuid()]),
  quantity: z.coerce.number().int().min(1).max(100),
  country: z.string().trim().max(100),
  state: z.string().trim().max(100),
  city: z.string().trim().max(100),
  postcode: z.string().trim().max(30),
  address: z.string().trim().max(500),
  deliveryMethod: z.string().trim().max(100),
  customerNote: z.string().trim().max(2000),
  itemNote: z.string().trim().max(1000),
});

export async function createAdminOrder(
  _previousState: CreateOrderState,
  formData: FormData,
): Promise<CreateOrderState> {
  await requireAdmin();
  const parsed = createOrderSchema.safeParse({
    customerId: formData.get("customerId"),
    productId: formData.get("productId"),
    variantId: formData.get("variantId") ?? "",
    quantity: formData.get("quantity"),
    country: formData.get("country") ?? "",
    state: formData.get("state") ?? "",
    city: formData.get("city") ?? "",
    postcode: formData.get("postcode") ?? "",
    address: formData.get("address") ?? "",
    deliveryMethod: formData.get("deliveryMethod") ?? "",
    customerNote: formData.get("customerNote") ?? "",
    itemNote: formData.get("itemNote") ?? "",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the order details." };
  }

  const supabase = await createClient();
  const { data: orderId, error } = await supabase.rpc("create_admin_order", {
    p_customer_id: parsed.data.customerId,
    p_product_id: parsed.data.productId,
    p_variant_id: parsed.data.variantId || null,
    p_quantity: parsed.data.quantity,
    p_measurement_record_id: null,
    p_destination_country: parsed.data.country,
    p_destination_state: parsed.data.state,
    p_destination_city: parsed.data.city,
    p_destination_postcode: parsed.data.postcode,
    p_destination_address: parsed.data.address,
    p_delivery_method: parsed.data.deliveryMethod,
    p_customer_note: parsed.data.customerNote,
    p_item_note: parsed.data.itemNote,
  });
  if (error || !orderId) {
    return { error: `Could not create order: ${error?.message ?? "No order ID returned."}` };
  }

  redirect(`/admin/orders/${orderId}?updated=created`);
}
