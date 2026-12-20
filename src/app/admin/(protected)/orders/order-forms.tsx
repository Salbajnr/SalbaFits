"use client";

import { useActionState } from "react";
import {
  addInternalNote,
  transitionOrder,
  updateFulfillment,
  type OrderActionState,
} from "./actions";
import { getAllowedOrderTransitions } from "@/lib/orders/status";

const initialState: OrderActionState = { error: null };
const statusLabels: Record<string, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  in_production: "In production",
  ready_for_dispatch: "Ready for collection/dispatch",
  completed: "Completed",
  cancelled: "Cancelled",
  on_hold: "On hold",
};

export function OrderForms({
  orderId,
  status,
  fulfillment,
}: {
  orderId: string;
  status: string;
  fulfillment: {
    country: string | null;
    state: string | null;
    city: string | null;
    postcode: string | null;
    address: string | null;
    method: string | null;
  };
}) {
  const [statusState, statusAction, statusPending] = useActionState(transitionOrder, initialState);
  const [deliveryState, deliveryAction, deliveryPending] = useActionState(updateFulfillment, initialState);
  const [noteState, noteAction, notePending] = useActionState(addInternalNote, initialState);
  const allowedTransitions = getAllowedOrderTransitions(status);

  return (
    <div className="space-y-6">
      <section className="rounded-sm bg-white p-6 shadow-sm">
        <h2 className="font-[family-name:var(--font-display)] text-3xl">Update status</h2>
        <p className="mt-2 text-sm text-[#101722]/55">Current status: {statusLabels[status] ?? status}</p>
        {statusState.error && <p role="alert" className="mt-3 text-sm text-red-800">{statusState.error}</p>}
        <form action={statusAction} className="mt-4 grid gap-3 sm:grid-cols-[1fr_1.5fr_auto]">
          <input type="hidden" name="orderId" value={orderId} />
          <label className="sr-only" htmlFor="next-status">Next order status</label>
          <select id="next-status" name="status" required disabled={!allowedTransitions.length} className="h-11 rounded-sm border border-[#101722]/15 bg-white px-3 text-sm">
            {!allowedTransitions.length ? (
              <option value="">No further transitions</option>
            ) : allowedTransitions.map((next) => (
              <option key={next} value={next}>{statusLabels[next]}</option>
            ))}
          </select>
          <input name="reason" maxLength={500} placeholder="Optional reason or customer update" className="h-11 rounded-sm border border-[#101722]/15 px-3 text-sm" />
          <button disabled={statusPending || !allowedTransitions.length} className="rounded-sm bg-[#101722] px-4 py-2 text-sm font-bold text-white disabled:opacity-50">
            {statusPending ? "Saving..." : "Update"}
          </button>
        </form>
      </section>

      <section className="rounded-sm bg-white p-6 shadow-sm">
        <h2 className="font-[family-name:var(--font-display)] text-3xl">Collection & delivery</h2>
        {deliveryState.error && <p role="alert" className="mt-3 text-sm text-red-800">{deliveryState.error}</p>}
        <form action={deliveryAction} className="mt-4 grid gap-4 sm:grid-cols-2">
          <input type="hidden" name="orderId" value={orderId} />
          {([
            ["country", "Country", fulfillment.country],
            ["state", "State / region", fulfillment.state],
            ["city", "City", fulfillment.city],
            ["postcode", "Postcode", fulfillment.postcode],
            ["method", "Fulfilment method", fulfillment.method],
          ] as const).map(([name, label, value]) => (
            <label key={name} className="text-sm font-bold">
              {label}
              <input name={name} defaultValue={value ?? ""} maxLength={100} className="mt-2 h-11 w-full rounded-sm border border-[#101722]/15 px-3 font-normal" />
            </label>
          ))}
          <label className="text-sm font-bold sm:col-span-2">
            Destination address
            <textarea name="address" defaultValue={fulfillment.address ?? ""} maxLength={500} rows={3} className="mt-2 w-full rounded-sm border border-[#101722]/15 p-3 font-normal" />
          </label>
          <button disabled={deliveryPending} className="rounded-sm border border-[#101722]/20 px-4 py-3 text-sm font-bold disabled:opacity-50 sm:col-span-2">
            {deliveryPending ? "Saving..." : "Save delivery details"}
          </button>
        </form>
      </section>

      <section className="rounded-sm bg-white p-6 shadow-sm">
        <h2 className="font-[family-name:var(--font-display)] text-3xl">Internal notes</h2>
        <p className="mt-2 text-xs text-[#101722]/55">Only administrators can view these notes.</p>
        {noteState.error && <p role="alert" className="mt-3 text-sm text-red-800">{noteState.error}</p>}
        <form action={noteAction} className="mt-4 space-y-3">
          <input type="hidden" name="orderId" value={orderId} />
          <label className="sr-only" htmlFor="internal-note">New internal note</label>
          <textarea id="internal-note" name="note" required maxLength={2000} rows={3} className="w-full rounded-sm border border-[#101722]/15 p-3 text-sm" placeholder="Add a private note for the team" />
          <button disabled={notePending} className="rounded-sm bg-[#101722] px-4 py-3 text-sm font-bold text-white disabled:opacity-50">
            {notePending ? "Saving..." : "Add internal note"}
          </button>
        </form>
      </section>
    </div>
  );
}
