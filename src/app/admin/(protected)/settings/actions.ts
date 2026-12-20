"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin/auth";
import { createClient } from "@/lib/supabase/server";

export type SettingsActionState = { error: string | null };

export async function createMeasurementProfile(
  _previousState: SettingsActionState,
  formData: FormData,
): Promise<SettingsActionState> {
  await requireAdmin();
  const profile = z.object({
    name: z.string().trim().min(2).max(100),
    slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    unit: z.enum(["cm", "in"]),
  }).safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
    unit: formData.get("unit"),
  });
  if (!profile.success) return { error: profile.error.issues[0]?.message ?? "Check profile details." };

  const keys = formData.getAll("fieldKey");
  const labels = formData.getAll("fieldLabel");
  const mins = formData.getAll("fieldMin");
  const maxes = formData.getAll("fieldMax");
  if (keys.length === 0 || keys.length !== labels.length || keys.length !== mins.length || keys.length !== maxes.length) {
    return { error: "Add at least one complete measurement field." };
  }
  const fields: Array<{ key: string; label: string; required: boolean; min: string | null; max: string | null }> = [];
  for (const [index, rawKey] of keys.entries()) {
    if (typeof rawKey !== "string" || typeof labels[index] !== "string" || typeof mins[index] !== "string" || typeof maxes[index] !== "string") {
      return { error: "Invalid measurement field." };
    }
    const parsedField = z.object({
      key: z.string().trim().regex(/^[a-z][a-z0-9_]*$/),
      label: z.string().trim().min(2).max(100),
      min: z.union([z.literal(""), z.string().regex(/^\d+(?:\.\d{1,2})?$/)]),
      max: z.union([z.literal(""), z.string().regex(/^\d+(?:\.\d{1,2})?$/)]),
    }).safeParse({ key: rawKey, label: labels[index], min: mins[index], max: maxes[index] });
    if (!parsedField.success) {
      return { error: `Check field ${index + 1}; use a snake_case key, label, and valid range.` };
    }
    const min = parsedField.data.min || null;
    const max = parsedField.data.max || null;
    if (min !== null && max !== null && Number(min) >= Number(max)) {
      return { error: `The minimum for ${parsedField.data.label} must be lower than its maximum.` };
    }
    fields.push({
      key: parsedField.data.key,
      label: parsedField.data.label,
      required: formData.get(`fieldRequired_${index}`) === "on",
      min,
      max,
    });
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("create_measurement_profile", {
    p_name: profile.data.name,
    p_slug: profile.data.slug,
    p_unit: profile.data.unit,
    p_fields: fields,
  });
  if (error) return { error: `Could not create measurement profile: ${error.message}` };

  revalidatePath("/admin/settings");
  revalidatePath("/admin/customers");
  redirect("/admin/settings?profile=created");
}

export async function setProfileActive(formData: FormData) {
  await requireAdmin();
  const parsed = z.object({
    profileId: z.uuid(),
    active: z.enum(["true", "false"]),
  }).parse({
    profileId: formData.get("profileId"),
    active: formData.get("active"),
  });
  const supabase = await createClient();
  const { error } = await supabase.rpc("set_measurement_profile_active", {
    p_profile_id: parsed.profileId,
    p_active: parsed.active === "true",
  });
  if (error) throw new Error(`Could not update measurement profile: ${error.message}`);
  revalidatePath("/admin/settings");
  revalidatePath("/admin/customers");
  redirect("/admin/settings");
}
