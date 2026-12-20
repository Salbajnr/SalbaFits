"use client";

import { useActionState } from "react";
import { updateCustomerContact, type CustomerFormState } from "../actions";

const initialState: CustomerFormState = { error: null };

export function CustomerContactForm({
  customerId,
  fullName,
  email,
  phone,
}: {
  customerId: string;
  fullName: string;
  email: string | null;
  phone: string | null;
}) {
  const [state, action, pending] = useActionState(updateCustomerContact, initialState);
  return (
    <form action={action} className="mt-5 space-y-4">
      <input type="hidden" name="customerId" value={customerId} />
      {state.error && <p role="alert" className="rounded-sm bg-red-50 p-3 text-sm text-red-800">{state.error}</p>}
      <label className="block text-sm font-bold">Full name<input name="fullName" required maxLength={120} defaultValue={fullName} className="mt-2 h-10 w-full rounded-sm border border-[#101722]/15 px-3 font-normal" /></label>
      <label className="block text-sm font-bold">Phone<input name="phone" type="tel" required maxLength={30} defaultValue={phone ?? ""} className="mt-2 h-10 w-full rounded-sm border border-[#101722]/15 px-3 font-normal" /></label>
      <label className="block text-sm font-bold">Email<input name="email" type="email" maxLength={254} defaultValue={email ?? ""} className="mt-2 h-10 w-full rounded-sm border border-[#101722]/15 px-3 font-normal" /></label>
      <button disabled={pending} className="rounded-sm border border-[#101722]/20 px-4 py-2 text-sm font-bold disabled:opacity-50">{pending ? "Saving..." : "Save contact details"}</button>
    </form>
  );
}
