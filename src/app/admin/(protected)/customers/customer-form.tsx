"use client";

import { useActionState } from "react";
import { createCustomer, type CustomerFormState } from "./actions";

const initialState: CustomerFormState = { error: null };

export function CustomerForm() {
  const [state, action, pending] = useActionState(createCustomer, initialState);

  return (
    <form action={action} className="grid gap-4 rounded-sm bg-white p-5 shadow-sm sm:grid-cols-2">
      {state.error && (
        <p role="alert" className="rounded-sm bg-red-50 p-3 text-sm text-red-800 sm:col-span-2">
          {state.error}
        </p>
      )}
      <label className="text-sm font-bold">
        Full name
        <input name="fullName" required maxLength={120} className="mt-2 h-11 w-full rounded-sm border border-[#101722]/15 px-3 font-normal outline-none focus:border-[#a3824c]" />
      </label>
      <label className="text-sm font-bold">
        Phone
        <input name="phone" type="tel" required maxLength={30} className="mt-2 h-11 w-full rounded-sm border border-[#101722]/15 px-3 font-normal outline-none focus:border-[#a3824c]" />
      </label>
      <label className="text-sm font-bold sm:col-span-2">
        Email <span className="font-normal text-[#101722]/50">(optional)</span>
        <input name="email" type="email" className="mt-2 h-11 w-full rounded-sm border border-[#101722]/15 px-3 font-normal outline-none focus:border-[#a3824c]" />
      </label>
      <div className="sm:col-span-2">
        <button disabled={pending} className="rounded-sm bg-[#101722] px-5 py-3 text-sm font-bold text-white disabled:opacity-60">
          {pending ? "Creating..." : "Create customer"}
        </button>
      </div>
    </form>
  );
}
