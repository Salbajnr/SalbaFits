import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { io } from "next/cache";
import { ArrowLeft } from "lucide-react";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin/auth";
import { createClient } from "@/lib/supabase/server";
import { MeasurementForm } from "../measurement-form";

export const metadata: Metadata = { title: "Record Measurements" };

function MeasurementPageFallback() {
 return (
   <main className="mx-auto max-w-5xl p-5 sm:p-8 lg:p-10">
     <div role="status" aria-busy="true" className="rounded-sm bg-white p-6 text-sm text-[#101722]/60">
       Loading measurement form…
     </div>
   </main>
 );
}

export default function NewMeasurementPage(props: NewMeasurementPageProps) {
 return (
   <Suspense fallback={<MeasurementPageFallback />}>
     <NewMeasurementContent {...props} />
   </Suspense>
 );
}

type NewMeasurementPageProps = {
  params: Promise<{ customerId: string }>;
  searchParams: Promise<{ previous?: string }>;
};

const uuidSchema = z.uuid();

async function NewMeasurementContent({
  params,
  searchParams,
}: NewMeasurementPageProps) {
  await io();
  await requireAdmin();
  const [{ customerId }, { previous = "" }] = await Promise.all([params, searchParams]);
  if (!uuidSchema.safeParse(customerId).success) notFound();
  if (previous && !uuidSchema.safeParse(previous).success) notFound();

  const supabase = await createClient();
  const [customerResult, profilesResult] = await Promise.all([
    supabase
      .from("customers")
      .select("id,profile_id")
      .eq("id", customerId)
      .is("deleted_at", null)
      .maybeSingle(),
    supabase
      .from("measurement_profiles")
      .select("id,name,default_unit")
      .eq("active", true)
      .order("name"),
  ]);
  if (customerResult.error) {
    throw new Error(`Could not load customer: ${customerResult.error.message}`);
  }
  if (!customerResult.data) notFound();
  if (profilesResult.error) {
    throw new Error(`Could not load measurement profiles: ${profilesResult.error.message}`);
  }

  const profileIds = (profilesResult.data ?? []).map((profile) => profile.id);
  const [fieldsResult, previousResult] = await Promise.all([
    profileIds.length
      ? supabase
          .from("measurement_profile_fields")
          .select("id,profile_id,key,label,required,min_value,max_value,help_text,position")
          .in("profile_id", profileIds)
          .order("position")
      : Promise.resolve({ data: [], error: null }),
    previous
      ? supabase
          .from("measurement_records")
          .select("id,customer_id,profile_id,unit")
          .eq("id", previous)
          .eq("customer_id", customerId)
          .maybeSingle()
      : Promise.resolve({ data: null, error: null }),
  ]);
  if (fieldsResult.error) {
    throw new Error(`Could not load profile fields: ${fieldsResult.error.message}`);
  }
  if (previousResult.error) {
    throw new Error(`Could not load the previous measurement version: ${previousResult.error.message}`);
  }
  if (previous && !previousResult.data) notFound();

  const profiles = (profilesResult.data ?? []).map((profile) => ({
    ...profile,
    fields: (fieldsResult.data ?? [])
      .filter((field) => field.profile_id === profile.id)
      .map((field) => ({
        ...field,
        min_value: field.min_value === null ? null : Number(field.min_value),
        max_value: field.max_value === null ? null : Number(field.max_value),
      })),
  }));
  const defaultProfileId =
    previousResult.data?.profile_id ?? profiles[0]?.id ?? "";
  let initialValues: Record<string, string> = {};

  if (previousResult.data) {
    const { data: previousValues, error: previousValuesError } = await supabase
      .from("measurement_values")
      .select("field_id,value")
      .eq("record_id", previousResult.data.id);
    if (previousValuesError) {
      throw new Error(`Could not load previous measurement values: ${previousValuesError.message}`);
    }
    initialValues = Object.fromEntries(
      (previousValues ?? []).map((value) => [value.field_id, String(value.value)]),
    );
  }

  return (
    <main className="mx-auto max-w-5xl p-5 sm:p-8 lg:p-10">
      <Link href={`/admin/customers/${customerId}`} className="inline-flex items-center gap-2 text-sm font-bold text-[#8a6637]">
        <ArrowLeft className="h-4 w-4" /> Customer profile
      </Link>
      <p className="mt-5 text-xs font-bold uppercase tracking-[0.25em] text-[#8a6637]">Measurement session</p>
      <h1 className="mt-2 font-[family-name:var(--font-display)] text-5xl">
        {previous ? "Create a new version" : "Record measurements"}
      </h1>
      {profiles.length ? (
        <MeasurementForm
          customerId={customerId}
          profiles={profiles}
          previousRecordId={previous}
          defaultProfileId={defaultProfileId}
          initialUnit={previousResult.data?.unit ?? profiles[0]?.default_unit ?? "cm"}
          initialValues={initialValues}
        />
      ) : (
        <div className="mt-6 rounded-sm bg-white p-6">
          <p className="font-bold">No measurement profiles configured</p>
          <p className="mt-2 text-sm text-[#101722]/60">Create an active profile and add its measurement fields in Supabase before recording measurements.</p>
        </div>
      )}
    </main>
  );
}
