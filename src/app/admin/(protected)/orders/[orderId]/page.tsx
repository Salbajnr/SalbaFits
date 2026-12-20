import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin/auth";
import { createClient } from "@/lib/supabase/server";
import { OrderForms } from "../order-forms";
import { MeasurementLinkForm } from "../measurement-link-form";

export const metadata: Metadata = { title: "Manage Order" };

type OrderPageProps = {
  params: Promise<{ orderId: string }>;
  searchParams: Promise<{ updated?: string }>;
};

export default async function OrderDetailPage({ params, searchParams }: OrderPageProps) {
  await requireAdmin();
  const [{ orderId }, { updated }] = await Promise.all([params, searchParams]);
  if (!z.uuid().safeParse(orderId).success) notFound();

  const supabase = await createClient();
  const { data: order, error } = await supabase
    .from("orders")
    .select("id,customer_id,order_reference,status,measurement_record_id,destination_country,destination_state,destination_city,destination_postcode,destination_address,delivery_method,customer_note,subtotal_ngn,created_at")
    .eq("id", orderId)
    .maybeSingle();
  if (error) throw new Error(`Could not load order: ${error.message}`);
  if (!order) notFound();

  const [customerResult, itemsResult, historyResult, notesResult, measurementsResult] = await Promise.all([
    supabase.from("customers").select("id,profile_id,profiles(full_name,email,phone)").eq("id", order.customer_id).maybeSingle(),
    supabase.from("order_items").select("id,product_name,quantity,unit_price_ngn,customization").eq("order_id", orderId),
    supabase.from("order_status_history").select("id,previous_status,next_status,reason,created_at").eq("order_id", orderId).order("created_at", { ascending: false }),
    supabase.from("order_internal_notes").select("id,note,created_at").eq("order_id", orderId).order("created_at", { ascending: false }),
    supabase.from("measurement_records").select("id,profile_id,unit,measured_at").eq("customer_id", order.customer_id).eq("status", "confirmed").order("measured_at", { ascending: false }),
  ]);
  if (customerResult.error) throw new Error(`Could not load order customer: ${customerResult.error.message}`);
  if (itemsResult.error) throw new Error(`Could not load order items: ${itemsResult.error.message}`);
  if (historyResult.error) throw new Error(`Could not load status history: ${historyResult.error.message}`);
  if (notesResult.error) throw new Error(`Could not load internal notes: ${notesResult.error.message}`);
  if (measurementsResult.error) throw new Error(`Could not load customer measurements: ${measurementsResult.error.message}`);

  const measurementProfileIds = [...new Set((measurementsResult.data ?? []).map((record) => record.profile_id))];
  const measurementProfileResult = measurementProfileIds.length
    ? await supabase.from("measurement_profiles").select("id,name").in("id", measurementProfileIds)
    : { data: [], error: null };
  if (measurementProfileResult.error) throw new Error(`Could not load measurement profile names: ${measurementProfileResult.error.message}`);
  const measurementProfileNames = new Map((measurementProfileResult.data ?? []).map((profile) => [profile.id, profile.name]));
  const measurementOptions = (measurementsResult.data ?? []).map((record) => ({
    id: record.id,
    label: `${measurementProfileNames.get(record.profile_id) ?? "Measurement"} · ${new Date(record.measured_at).toLocaleDateString("en-NG")} · ${record.unit}`,
  }));
  const currentMeasurement = (measurementsResult.data ?? []).find((record) => record.id === order.measurement_record_id);
  let measurementValues: Array<{ field_id: string; value: number | string }> = [];
  let measurementFieldNames = new Map<string, string>();
  if (currentMeasurement) {
    const { data: values, error: valuesError } = await supabase.from("measurement_values").select("field_id,value").eq("record_id", currentMeasurement.id);
    if (valuesError) throw new Error(`Could not load the order measurement snapshot: ${valuesError.message}`);
    measurementValues = values ?? [];
    if (measurementValues.length) {
      const { data: fields, error: fieldsError } = await supabase.from("measurement_profile_fields").select("id,label").in("id", measurementValues.map((value) => value.field_id));
      if (fieldsError) throw new Error(`Could not load measurement labels: ${fieldsError.message}`);
      measurementFieldNames = new Map((fields ?? []).map((field) => [field.id, field.label]));
    }
  }

  const customer = customerResult.data;
  const customerProfile = Array.isArray(customer?.profiles) ? customer.profiles[0] : customer?.profiles;
  return (
    <main className="mx-auto max-w-7xl p-5 sm:p-8 lg:p-10">
      <Link href="/admin/orders" className="inline-flex items-center gap-2 text-sm font-bold text-[#8a6637]">
        <ArrowLeft className="h-4 w-4" /> Orders
      </Link>
      {updated && <p role="status" className="mt-5 rounded-sm bg-green-50 p-3 text-sm text-green-900">Order updated.</p>}
      <div className="mt-5">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#8a6637]">Order management</p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-5xl">{order.order_reference}</h1>
        <p className="mt-2 text-sm capitalize text-[#101722]/55">{order.status.replaceAll("_", " ")} · Placed {new Date(order.created_at).toLocaleDateString("en-NG")}</p>
      </div>
      <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(340px,0.7fr)]">
        <div className="space-y-6">
          <section className="rounded-sm bg-white p-6 shadow-sm">
            <h2 className="font-[family-name:var(--font-display)] text-3xl">Customer & items</h2>
            <p className="mt-3 font-bold">{customerProfile?.full_name ?? "Customer"}</p>
            <p className="mt-1 text-sm text-[#101722]/60">{customerProfile?.phone ?? "No phone"} · {customerProfile?.email ?? "No email"}</p>
            {customer && <Link href={`/admin/customers/${customer.id}`} className="mt-3 inline-block text-sm font-bold text-[#8a6637]">Open customer profile</Link>}
            <div className="mt-5 divide-y divide-[#101722]/10 border-t border-[#101722]/10">
              {(itemsResult.data ?? []).length ? itemsResult.data?.map((item) => (
                <div key={item.id} className="flex flex-wrap justify-between gap-3 py-4">
                  <div><p className="font-bold">{item.product_name}</p><p className="mt-1 text-xs text-[#101722]/55">Quantity: {item.quantity}</p></div>
                  <p className="font-bold">{item.unit_price_ngn === null ? "Price pending" : `₦${Number(item.unit_price_ngn).toLocaleString("en-NG")}`}</p>
                </div>
              )) : <p className="py-4 text-sm text-[#101722]/55">No line items attached yet.</p>}
            </div>
            {order.customer_note && <p className="mt-3 rounded-sm bg-[#f6f3ee] p-3 text-sm"><strong>Customer note:</strong> {order.customer_note}</p>}
            <div className="mt-5 border-t border-[#101722]/10 pt-4">
              <p className="font-bold">Measurement record</p>
              <MeasurementLinkForm orderId={order.id} measurementRecordId={currentMeasurement?.id ?? null} records={measurementOptions} />
              {currentMeasurement && (
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {measurementValues.map((value) => <div key={value.field_id} className="rounded-sm bg-[#f6f3ee] p-3 text-sm"><span className="text-[#101722]/55">{measurementFieldNames.get(value.field_id) ?? "Measurement"}</span><p className="mt-1 font-bold">{value.value} {currentMeasurement.unit}</p></div>)}
                </div>
              )}
            </div>
          </section>

          <section className="rounded-sm bg-white p-6 shadow-sm">
            <h2 className="font-[family-name:var(--font-display)] text-3xl">Status history</h2>
            {!historyResult.data?.length ? <p className="mt-4 text-sm text-[#101722]/55">No status changes recorded.</p> : (
              <ol className="mt-4 space-y-4">
                {historyResult.data.map((event) => (
                  <li key={event.id} className="border-l-2 border-[#c0a26a] pl-4">
                    <p className="font-bold capitalize">{event.next_status.replaceAll("_", " ")}</p>
                    {event.previous_status && <p className="mt-1 text-xs text-[#101722]/55">From {event.previous_status.replaceAll("_", " ")}</p>}
                    {event.reason && <p className="mt-1 text-sm">{event.reason}</p>}
                    <time className="mt-1 block text-xs text-[#101722]/50">{new Date(event.created_at).toLocaleString("en-NG")}</time>
                  </li>
                ))}
              </ol>
            )}
          </section>

          <section className="rounded-sm bg-white p-6 shadow-sm">
            <h2 className="font-[family-name:var(--font-display)] text-3xl">Internal notes history</h2>
            {!notesResult.data?.length ? <p className="mt-4 text-sm text-[#101722]/55">No internal notes yet.</p> : (
              <ul className="mt-4 space-y-3">
                {notesResult.data.map((note) => <li key={note.id} className="rounded-sm bg-[#f6f3ee] p-4"><p className="text-sm">{note.note}</p><time className="mt-2 block text-xs text-[#101722]/50">{new Date(note.created_at).toLocaleString("en-NG")}</time></li>)}
              </ul>
            )}
          </section>
        </div>
        <OrderForms
          orderId={order.id}
          status={order.status}
          fulfillment={{
            country: order.destination_country,
            state: order.destination_state,
            city: order.destination_city,
            postcode: order.destination_postcode,
            address: order.destination_address,
            method: order.delivery_method,
          }}
        />
      </div>
    </main>
  );
}
