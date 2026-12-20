import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { io } from "next/cache";
import { ArrowLeft, Plus } from "lucide-react";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin/auth";
import { createClient } from "@/lib/supabase/server";
import { CustomerContactForm } from "./contact-form";

export const metadata: Metadata = { title: "Customer Profile" };

type CustomerPageProps = {
  params: Promise<{ customerId: string }>;
  searchParams: Promise<{ saved?: string }>;
};

const uuidSchema = z.uuid();

export default async function CustomerProfilePage({
  params,
  searchParams,
}: CustomerPageProps) {
  await io();
  await requireAdmin();
  const { customerId } = await params;
  const { saved } = await searchParams;
  if (!uuidSchema.safeParse(customerId).success) notFound();

  const supabase = await createClient();
  const { data: customer, error: customerError } = await supabase
    .from("customers")
    .select("id,profile_id,customer_reference,source,created_at")
    .eq("id", customerId)
    .is("deleted_at", null)
    .maybeSingle();

  if (customerError) {
    throw new Error(`Could not load customer: ${customerError.message}`);
  }
  if (!customer) notFound();

  const profileResult = customer.profile_id
    ? await supabase
        .from("profiles")
        .select("id,full_name,email,phone")
        .eq("id", customer.profile_id)
        .maybeSingle()
    : { data: null, error: null };
  if (profileResult.error) {
    throw new Error(`Could not load customer contact details: ${profileResult.error.message}`);
  }

  const [ordersResult, measurementsResult] = await Promise.all([
    supabase
      .from("orders")
      .select("id,order_reference,status,created_at")
      .eq("customer_id", customerId)
      .order("created_at", { ascending: false }),
    supabase
      .from("measurement_records")
      .select("id,profile_id,unit,measured_at,source,status,previous_record_id,created_at")
      .eq("customer_id", customerId)
      .order("measured_at", { ascending: false })
      .order("created_at", { ascending: false }),
  ]);
  if (ordersResult.error) {
    throw new Error(`Could not load customer orders: ${ordersResult.error.message}`);
  }
  if (measurementsResult.error) {
    throw new Error(`Could not load measurement history: ${measurementsResult.error.message}`);
  }

  const records = measurementsResult.data ?? [];
  const recordIds = records.map((record) => record.id);
  const profileIds = [...new Set(records.map((record) => record.profile_id))];
  const [measurementProfiles, latestValues] = await Promise.all([
    profileIds.length
      ? supabase.from("measurement_profiles").select("id,name").in("id", profileIds)
      : Promise.resolve({ data: [], error: null }),
    recordIds.length
      ? supabase
          .from("measurement_values")
          .select("record_id,field_id,value")
          .eq("record_id", records[0].id)
      : Promise.resolve({ data: [], error: null }),
  ]);
  if (measurementProfiles.error) {
    throw new Error(`Could not load measurement profile labels: ${measurementProfiles.error.message}`);
  }
  if (latestValues.error) {
    throw new Error(`Could not load latest measurements: ${latestValues.error.message}`);
  }

  const profileNames = new Map(
    (measurementProfiles.data ?? []).map((measurementProfile) => [
      measurementProfile.id,
      measurementProfile.name,
    ]),
  );
  const latestMeasurement = records[0];
  let latestFields: Map<string, string> = new Map();
  if (latestValues.data?.length) {
    const fieldIds = latestValues.data.map((value) => value.field_id);
    const { data: fields, error: fieldsError } = await supabase
      .from("measurement_profile_fields")
      .select("id,label")
      .in("id", fieldIds);
    if (fieldsError) {
      throw new Error(`Could not load measurement labels: ${fieldsError.message}`);
    }
    latestFields = new Map((fields ?? []).map((field) => [field.id, field.label]));
  }

  return (
    <main className="mx-auto max-w-7xl p-5 sm:p-8 lg:p-10">
      <Link href="/admin/customers" className="inline-flex items-center gap-2 text-sm font-bold text-[#8a6637]">
        <ArrowLeft className="h-4 w-4" /> Customer directory
      </Link>
      {saved === "measurement" && (
        <p role="status" className="mt-5 rounded-sm bg-green-50 p-3 text-sm text-green-900">
          Measurement version saved successfully.
        </p>
      )}
      {saved === "contact" && (
        <p role="status" className="mt-5 rounded-sm bg-green-50 p-3 text-sm text-green-900">
          Customer contact details updated.
        </p>
      )}
      <div className="mt-5 flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#8a6637]">Customer profile</p>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-5xl">
            {profileResult.data?.full_name ?? "Customer"}
          </h1>
          <p className="mt-2 text-sm text-[#101722]/60">
            {customer.customer_reference ?? "No reference"} · Added{" "}
            {new Date(customer.created_at).toLocaleDateString("en-NG")}
          </p>
        </div>
        <Link href={`/admin/customers/${customerId}/measurements/new`} className="inline-flex items-center gap-2 rounded-sm bg-[#101722] px-4 py-3 text-sm font-bold text-white">
          <Plus className="h-4 w-4" /> Record measurements
        </Link>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <section className="rounded-sm bg-white p-6 shadow-sm">
          <h2 className="font-[family-name:var(--font-display)] text-3xl">Contact</h2>
          {profileResult.data && (
            <CustomerContactForm
              customerId={customer.id}
              fullName={profileResult.data.full_name}
              email={profileResult.data.email}
              phone={profileResult.data.phone}
            />
          )}
          <p className="mt-4 border-t border-[#101722]/10 pt-4 text-sm"><span className="text-[#101722]/50">Record source:</span> <span className="font-bold capitalize">{customer.source.replaceAll("_", " ")}</span></p>
        </section>

        <section className="rounded-sm bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-[family-name:var(--font-display)] text-3xl">Latest measurements</h2>
            {latestMeasurement && (
              <Link
                href={`/admin/customers/${customerId}/measurements/new?previous=${latestMeasurement.id}`}
                className="text-sm font-bold text-[#8a6637]"
              >
                Create new version
              </Link>
            )}
          </div>
          {!latestMeasurement ? (
            <p className="mt-5 text-sm text-[#101722]/55">No measurement records yet.</p>
          ) : (
            <>
              <p className="mt-2 text-sm text-[#101722]/55">
                {profileNames.get(latestMeasurement.profile_id) ?? "Profile"} ·{" "}
                {new Date(latestMeasurement.measured_at).toLocaleDateString("en-NG")} · {latestMeasurement.unit}
              </p>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {(latestValues.data ?? []).map((value) => (
                  <div key={value.field_id} className="rounded-sm bg-[#f6f3ee] p-3">
                    <p className="text-xs text-[#101722]/55">{latestFields.get(value.field_id) ?? "Measurement"}</p>
                    <p className="mt-1 font-bold">{value.value} {latestMeasurement.unit}</p>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>
      </div>

      <section className="mt-6 rounded-sm bg-white p-6 shadow-sm">
        <h2 className="font-[family-name:var(--font-display)] text-3xl">Measurement history</h2>
        {records.length === 0 ? (
          <p className="mt-4 text-sm text-[#101722]/55">Versions will appear here as measurements are recorded.</p>
        ) : (
          <ol className="mt-4 divide-y divide-[#101722]/10">
            {records.map((record, index) => (
              <li key={record.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                <div>
                  <p className="font-bold">
                    {profileNames.get(record.profile_id) ?? "Measurement profile"}
                    {index === 0 && <span className="ml-2 rounded-full bg-[#f1e7d2] px-2 py-1 text-[10px] uppercase tracking-wide text-[#684a20]">Latest</span>}
                  </p>
                  <p className="mt-1 text-xs text-[#101722]/55">
                    {new Date(record.measured_at).toLocaleDateString("en-NG")} · {record.unit} · {record.source.replaceAll("_", " ")}
                  </p>
                </div>
                <Link
                  href={`/admin/customers/${customerId}/measurements/new?previous=${record.id}`}
                  className="text-sm font-bold text-[#8a6637]"
                >
                  Create version
                </Link>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section className="mt-6 rounded-sm bg-white p-6 shadow-sm">
        <h2 className="font-[family-name:var(--font-display)] text-3xl">Order history</h2>
        {!ordersResult.data?.length ? (
          <p className="mt-4 text-sm text-[#101722]/55">No orders yet.</p>
        ) : (
          <ul className="mt-4 divide-y divide-[#101722]/10">
            {ordersResult.data.map((order) => (
              <li key={order.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                <Link href={`/admin/orders/${order.id}`} className="font-bold text-[#8a6637]">{order.order_reference}</Link>
                <span className="text-sm capitalize">{order.status.replaceAll("_", " ")}</span>
                <span className="text-xs text-[#101722]/55">{new Date(order.created_at).toLocaleDateString("en-NG")}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
