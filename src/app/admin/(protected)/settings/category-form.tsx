"use client";

import { useActionState } from "react";
import { createCategory, type CollectionFormState } from "../collections/actions";

const initialState: CollectionFormState = { error: null };

export function CategoryForm() {
  const [state, action, pending] = useActionState(createCategory, initialState);
  return (
    <form action={action} className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
      {state.error && <p role="alert" className="text-sm text-red-800 sm:col-span-3">{state.error}</p>}
      <label className="text-sm font-bold">Name<input name="name" required maxLength={80} className="mt-2 h-10 w-full rounded-sm border border-[#101722]/15 px-3 font-normal" /></label>
      <label className="text-sm font-bold">Slug<input name="slug" required pattern="[a-z0-9]+(-[a-z0-9]+)*" className="mt-2 h-10 w-full rounded-sm border border-[#101722]/15 px-3 font-normal" /></label>
      <button disabled={pending} className="self-end rounded-sm bg-[#101722] px-4 py-3 text-sm font-bold text-white disabled:opacity-50">{pending ? "Adding..." : "Add category"}</button>
    </form>
  );
}
