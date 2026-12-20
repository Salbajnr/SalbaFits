"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import { createClient } from "@/lib/supabase/server";
import { validateMeasurementValues } from "@/lib/measurements/validation";

export type MeasurementFormState = { error: string | null };

const measurementSubmissionSchema = z.object({
  customerId: z.uuid(),
  profileId: z.uuid(),
  unit: z.enum(["cm", "in"]),
  measuredAt: z.iso.date(),
  source: z.enum(["in_store", "customer_submission", "import"]),
  previousRecordId: z.union([z.literal(""), z.uuid()]),
  notes: z.string().trim().max(2000),
});

export async function createMeasurementVersion(
  _previousState: MeasurementFormState,
  formData: FormData,
): Promise<MeasurementFormState> {
  await requireAdmin();

  const parsed = measurementSubmissionSchema.safeParse({
    customerId: formData.get("customerId"),
    profileId: formData.get("profileId"),
    unit: formData.get("unit"),
    measuredAt: formData.get("measuredAt"),
    source: formData.get("source"),
    previousRecordId: formData.get("previousRecordId") ?? "",
    notes: formData.get("notes") ?? "",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the measurement details." };
  }

  const supabase = await createClient();
  const { data: fields, error: fieldsError } = await supabase
    .from("measurement_profile_fields")
    .select("id,key,required,min_value,max_value")
    .eq("profile_id", parsed.data.profileId);
  if (fieldsError) {
    return { error: `Could not validate this measurement profile: ${fieldsError.message}` };
  }

  const submitted: Record<string, string> = {};
  for (const field of fields ?? []) {
    const raw = formData.get(`measurement_${field.id}`);
    submitted[field.id] = typeof raw === "string" ? raw : "";
  }

  const validation = validateMeasurementValues(fields ?? [], submitted);
  if (validation.error) return { error: validation.error };

  const { error } = await supabase.rpc("create_measurement_version", {
    p_customer_id: parsed.data.customerId,
    p_profile_id: parsed.data.profileId,
    p_unit: parsed.data.unit,
    p_measured_at: parsed.data.measuredAt,
    p_source: parsed.data.source,
    p_values: validation.values,
    p_notes: parsed.data.notes || null,
    p_previous_record_id: parsed.data.previousRecordId || null,
  });

  if (error) {
    return {
      error: `Could not save this measurement version: ${error.message}`,
    };
  }

  redirect(`/admin/customers/${parsed.data.customerId}?saved=measurement`);
}
