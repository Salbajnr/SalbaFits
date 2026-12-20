"use client";

import { linkMeasurementRecord } from "./actions";

type MeasurementOption = {
  id: string;
  label: string;
};

export function MeasurementLinkForm({
  orderId,
  measurementRecordId,
  records,
}: {
  orderId: string;
  measurementRecordId: string | null;
  records: MeasurementOption[];
}) {
  return (
    <form action={linkMeasurementRecord} className="mt-4 flex flex-wrap gap-2">
      <input type="hidden" name="orderId" value={orderId} />
      <label className="sr-only" htmlFor="measurement-record">Measurement record for this order</label>
      <select id="measurement-record" name="measurementRecordId" defaultValue={measurementRecordId ?? ""} className="h-10 min-w-64 flex-1 rounded-sm border border-[#101722]/15 bg-white px-3 text-sm">
        <option value="">No measurement record attached</option>
        {records.map((record) => <option key={record.id} value={record.id}>{record.label}</option>)}
      </select>
      <button className="rounded-sm border border-[#101722]/20 px-4 py-2 text-sm font-bold">Attach</button>
    </form>
  );
}
