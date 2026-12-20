"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import { createClient } from "@/lib/supabase/server";

export type OrderActionState = { error: string | null };

const statusSchema = z.object({
  orderId: z.uuid(),
  status: z.enum([
    "pending",
    "confirmed",
    "in_production",
    "ready_for_dispatch",
    "completed",
    "cancelled",
    "on_hold",
  ]),
  reason: z.string().trim().max(500),
});

export async function transitionOrder(
  _previousState: OrderActionState,
  formData: FormData,
): Promise<OrderActionState> {
  await requireAdmin();
  const parsed = statusSchema.safeParse({
    orderId: formData.get("orderId"),
    status: formData.get("status"),
    reason: formData.get("reason") ?? "",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid status update." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("transition_order_status", {
    p_order_id: parsed.data.orderId,
    p_next_status: parsed.data.status,
    p_reason: parsed.data.reason || null,
  });
  if (error) {
    return { error: `Could not update order status: ${error.message}` };
  }

  redirect(`/admin/orders/${parsed.data.orderId}?updated=status`);
}

const fulfillmentSchema = z.object({
  orderId: z.uuid(),
  country: z.string().trim().max(100),
  state: z.string().trim().max(100),
  city: z.string().trim().max(100),
  postcode: z.string().trim().max(30),
  address: z.string().trim().max(500),
  method: z.string().trim().max(100),
});

export async function updateFulfillment(
  _previousState: OrderActionState,
  formData: FormData,
): Promise<OrderActionState> {
  await requireAdmin();
  const parsed = fulfillmentSchema.safeParse({
    orderId: formData.get("orderId"),
    country: formData.get("country") ?? "",
    state: formData.get("state") ?? "",
    city: formData.get("city") ?? "",
    postcode: formData.get("postcode") ?? "",
    address: formData.get("address") ?? "",
    method: formData.get("method") ?? "",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the delivery details." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("update_order_fulfillment", {
    p_order_id: parsed.data.orderId,
    p_country: parsed.data.country,
    p_state: parsed.data.state,
    p_city: parsed.data.city,
    p_postcode: parsed.data.postcode,
    p_address: parsed.data.address,
    p_method: parsed.data.method,
  });
  if (error) {
    return { error: `Could not update delivery details: ${error.message}` };
  }

  redirect(`/admin/orders/${parsed.data.orderId}?updated=fulfillment`);
}

const noteSchema = z.object({
  orderId: z.uuid(),
  note: z.string().trim().min(1).max(2000),
});

export async function addInternalNote(
  _previousState: OrderActionState,
  formData: FormData,
): Promise<OrderActionState> {
  await requireAdmin();
  const parsed = noteSchema.safeParse({
    orderId: formData.get("orderId"),
    note: formData.get("note"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Enter a note." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("add_order_internal_note", {
    p_order_id: parsed.data.orderId,
    p_note: parsed.data.note,
  });
  if (error) {
    return { error: `Could not save the internal note: ${error.message}` };
  }

  redirect(`/admin/orders/${parsed.data.orderId}?updated=note`);
}

export async function linkMeasurementRecord(formData: FormData) {
  await requireAdmin();
  const parsed = z.object({
    orderId: z.uuid(),
    measurementRecordId: z.union([z.literal(""), z.uuid()]),
  }).parse({
    orderId: formData.get("orderId"),
    measurementRecordId: formData.get("measurementRecordId") ?? "",
  });
  const supabase = await createClient();
  const { error } = await supabase.rpc("set_order_measurement_record", {
    p_order_id: parsed.orderId,
    p_measurement_record_id: parsed.measurementRecordId || null,
  });
  if (error) throw new Error(`Could not attach measurement record: ${error.message}`);
  redirect(`/admin/orders/${parsed.orderId}?updated=measurement`);
}
