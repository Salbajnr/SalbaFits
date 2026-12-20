"use client";

import { useActionState, useState } from "react";
import { Plus, X } from "lucide-react";
import { createMeasurementProfile, type SettingsActionState } from "./actions";

const initialState: SettingsActionState = { error: null };
type FieldInput = { key: string; label: string; min: string; max: string; required: boolean };
const emptyField = (): FieldInput => ({ key: "", label: "", min: "", max: "", required: false });

export function MeasurementProfileForm() {
  const [state, action, pending] = useActionState(createMeasurementProfile, initialState);
  const [fields, setFields] = useState<FieldInput[]>([emptyField()]);

  return (
    <form action={action} className="rounded-sm bg-white p-6 shadow-sm">
      <h2 className="font-[family-name:var(--font-display)] text-3xl">Create measurement profile</h2>
      <p className="mt-2 text-sm text-[#101722]/55">Treat each profile as a stable version. To change the measurements later, create a new profile and deactivate the old one so historical values remain interpretable.</p>
      {state.error && <p role="alert" className="mt-4 rounded-sm bg-red-50 p-3 text-sm text-red-800">{state.error}</p>}
      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        <label className="text-sm font-bold">Profile name<input name="name" required maxLength={100} placeholder="e.g. Tailored shirt" className="mt-2 h-11 w-full rounded-sm border border-[#101722]/15 px-3 font-normal" /></label>
        <label className="text-sm font-bold">Slug<input name="slug" required pattern="[a-z0-9]+(-[a-z0-9]+)*" placeholder="tailored-shirt" className="mt-2 h-11 w-full rounded-sm border border-[#101722]/15 px-3 font-normal" /></label>
        <label className="text-sm font-bold">Default unit<select name="unit" className="mt-2 h-11 w-full rounded-sm border border-[#101722]/15 bg-white px-3 font-normal"><option value="cm">Centimetres</option><option value="in">Inches</option></select></label>
      </div>
      <fieldset className="mt-7">
        <legend className="font-[family-name:var(--font-display)] text-2xl">Measurement fields</legend>
        <div className="mt-3 space-y-3">
          {fields.map((field, index) => (
            <div key={index} className="grid gap-3 rounded-sm border border-[#101722]/10 p-3 sm:grid-cols-[1fr_1.2fr_.7fr_.7fr_auto_auto]">
              <label className="text-xs font-bold">Key<input name="fieldKey" required pattern="[a-z][a-z0-9_]*" value={field.key} onChange={(event) => setFields((current) => current.map((item, i) => i === index ? { ...item, key: event.target.value } : item))} placeholder="chest" className="mt-1 h-10 w-full rounded-sm border border-[#101722]/15 px-2 text-sm font-normal" /></label>
              <label className="text-xs font-bold">Label<input name="fieldLabel" required minLength={2} maxLength={100} value={field.label} onChange={(event) => setFields((current) => current.map((item, i) => i === index ? { ...item, label: event.target.value } : item))} placeholder="Chest" className="mt-1 h-10 w-full rounded-sm border border-[#101722]/15 px-2 text-sm font-normal" /></label>
              <label className="text-xs font-bold">Minimum<input name="fieldMin" type="number" min="0" step=".01" value={field.min} onChange={(event) => setFields((current) => current.map((item, i) => i === index ? { ...item, min: event.target.value } : item))} className="mt-1 h-10 w-full rounded-sm border border-[#101722]/15 px-2 text-sm font-normal" /></label>
              <label className="text-xs font-bold">Maximum<input name="fieldMax" type="number" min="0" step=".01" value={field.max} onChange={(event) => setFields((current) => current.map((item, i) => i === index ? { ...item, max: event.target.value } : item))} className="mt-1 h-10 w-full rounded-sm border border-[#101722]/15 px-2 text-sm font-normal" /></label>
              <label className="flex items-center gap-2 text-xs font-bold"><input type="checkbox" name={`fieldRequired_${index}`} checked={field.required} onChange={(event) => setFields((current) => current.map((item, i) => i === index ? { ...item, required: event.target.checked } : item))} className="h-4 w-4 accent-[#8a6637]" /> Required</label>
              <button type="button" aria-label={`Remove field ${index + 1}`} disabled={fields.length === 1} onClick={() => setFields((current) => current.filter((_, i) => i !== index))} className="self-center text-[#101722]/50 disabled:opacity-20"><X className="h-4 w-4" /></button>
            </div>
          ))}
        </div>
        <button type="button" onClick={() => setFields((current) => [...current, emptyField()])} className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-[#8a6637]"><Plus className="h-4 w-4" /> Add field</button>
      </fieldset>
      <button disabled={pending} className="mt-6 rounded-sm bg-[#101722] px-5 py-3 text-sm font-bold text-white disabled:opacity-50">{pending ? "Creating..." : "Create profile"}</button>
    </form>
  );
}
