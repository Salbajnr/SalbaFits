import type { Metadata } from "next";
import { io } from "next/cache";
import { requireAdmin } from "@/lib/admin/auth";
import { createClient } from "@/lib/supabase/server";
import { CategoryForm } from "./category-form";
import { MeasurementProfileForm } from "./measurement-profile-form";
import { ProfileActivationForm } from "./profile-activation-form";

export const metadata: Metadata = { title: "Administration Settings" };

export default async function SettingsPage() {
  await io();
  await requireAdmin();
  const supabase = await createClient();
  const [{ data: profiles, error: profileError }, { data: categories, error: categoryError }] = await Promise.all([
    supabase.from("measurement_profiles").select("id,name,slug,default_unit,active").order("name"),
    supabase.from("product_categories").select("id,name,slug").order("name"),
  ]);
  if (profileError) throw new Error(`Could not load measurement profiles: ${profileError.message}`);
  if (categoryError) throw new Error(`Could not load categories: ${categoryError.message}`);
  const profileIds = (profiles ?? []).map((profile) => profile.id);
  const fieldsResult = profileIds.length
    ? await supabase.from("measurement_profile_fields").select("profile_id,key,label,required,position").in("profile_id", profileIds).order("position")
    : { data: [], error: null };
  if (fieldsResult.error) throw new Error(`Could not load measurement profile fields: ${fieldsResult.error.message}`);
  const fieldsByProfile = new Map<string, typeof fieldsResult.data>();
  for (const field of fieldsResult.data ?? []) {
    const fields = fieldsByProfile.get(field.profile_id) ?? [];
    fields.push(field);
    fieldsByProfile.set(field.profile_id, fields);
  }

  return (
    <main className="mx-auto max-w-6xl space-y-7 p-5 sm:p-8 lg:p-10">
      <div><p className="text-xs font-bold uppercase tracking-[0.25em] text-[#8a6637]">Operations</p><h1 className="mt-2 font-[family-name:var(--font-display)] text-5xl">Settings</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-[#101722]/60">Configure the catalogue and measurement profiles. Existing measurement definitions are preserved; deactivate old profiles rather than changing the meaning of historical values.</p></div>
      <MeasurementProfileForm />
      <section className="rounded-sm bg-white p-6 shadow-sm">
        <h2 className="font-[family-name:var(--font-display)] text-3xl">Measurement profiles</h2>
        {!profiles?.length ? <p className="mt-4 text-sm text-[#101722]/55">No profiles configured yet.</p> : (
          <ul className="mt-4 divide-y divide-[#101722]/10">
            {profiles.map((profile) => (
              <li key={profile.id} className="flex flex-wrap items-start justify-between gap-4 py-4">
                <div><p className="font-bold">{profile.name} <span className="text-xs font-normal text-[#101722]/50">({profile.default_unit})</span></p><p className="mt-1 text-xs text-[#101722]/50">/{profile.slug}</p><p className="mt-2 text-sm text-[#101722]/65">{(fieldsByProfile.get(profile.id) ?? []).map((field) => `${field.label}${field.required ? "*" : ""}`).join(" · ")}</p></div>
                <ProfileActivationForm profileId={profile.id} active={profile.active} />
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="rounded-sm bg-white p-6 shadow-sm">
        <h2 className="font-[family-name:var(--font-display)] text-3xl">Product categories</h2>
        {!categories?.length ? <p className="mt-3 text-sm text-[#101722]/55">No categories configured yet.</p> : <ul className="mt-3 flex flex-wrap gap-2">{categories.map((category) => <li key={category.id} className="rounded-full bg-[#f6f3ee] px-3 py-1 text-xs">{category.name} <span className="text-[#101722]/45">/{category.slug}</span></li>)}</ul>}
        <CategoryForm />
      </section>
      <section className="rounded-sm border border-[#101722]/10 bg-white p-6">
        <h2 className="font-[family-name:var(--font-display)] text-3xl">Administrator access</h2>
        <p className="mt-3 text-sm leading-6 text-[#101722]/65">The initial release supports one owner-admin. Grant that role only through the documented Supabase SQL bootstrap after the owner has a verified Auth account. Self-service role assignment is intentionally unavailable.</p>
      </section>
    </main>
  );
}
