"use client";

import { useActionState } from "react";
import { saveSiteContent, type ContentActionState } from "./actions";

const initialState: ContentActionState = { error: null };

export function ContentSectionForm({
  contentKey,
  title,
  fields,
  values,
  published,
}: {
  contentKey: "home" | "about" | "contact" | "social";
  title: string;
  fields: Array<{ key: string; label: string; multiline?: boolean }>;
  values: Record<string, string>;
  published: boolean;
}) {
  const [state, action, pending] = useActionState(saveSiteContent, initialState);
  return (
    <form action={action} className="rounded-sm bg-white p-6 shadow-sm">
      <input type="hidden" name="contentKey" value={contentKey} />
      {state.error && <p role="alert" className="mb-4 rounded-sm bg-red-50 p-3 text-sm text-red-800">{state.error}</p>}
      <h2 className="font-[family-name:var(--font-display)] text-3xl">{title}</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {fields.map((field) => (
          <label key={field.key} className={`text-sm font-bold ${field.multiline ? "sm:col-span-2" : ""}`}>
            {field.label}
            {field.multiline ? (
              <textarea name={`field_${field.key}`} rows={4} maxLength={2000} defaultValue={values[field.key] ?? ""} className="mt-2 w-full rounded-sm border border-[#101722]/15 p-3 font-normal" />
            ) : (
              <input name={`field_${field.key}`} maxLength={2000} defaultValue={values[field.key] ?? ""} className="mt-2 h-11 w-full rounded-sm border border-[#101722]/15 px-3 font-normal" />
            )}
          </label>
        ))}
      </div>
      <label className="mt-5 flex items-center gap-3 text-sm font-bold"><input type="checkbox" name="published" defaultChecked={published} className="h-4 w-4 accent-[#8a6637]" /> Publish this content</label>
      <button disabled={pending} className="mt-5 rounded-sm bg-[#101722] px-5 py-3 text-sm font-bold text-white disabled:opacity-50">{pending ? "Saving..." : "Save section"}</button>
    </form>
  );
}
