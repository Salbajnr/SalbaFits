"use client";

import { useState, useActionState } from "react";
import {
  createMeasurementVersion,
  type MeasurementFormState,
} from "./actions";

type Field = {
  id: string;
  key: string;
  label: string;
  required: boolean;
  min_value: number | null;
  max_value: number | null;
  help_text: string | null;
};

type Profile = {
  id: string;
  name: string;
  default_unit: "cm" | "in";
  fields: Field[];
};

const initialState: MeasurementFormState = { error: null };

export function MeasurementForm({
  customerId,
  profiles,
  previousRecordId,
  defaultProfileId,
  initialUnit,
  initialValues,
}: {
  customerId: string;
  profiles: Profile[];
  previousRecordId: string;
  defaultProfileId: string;
  initialUnit: "cm" | "in";
  initialValues: Record<string, string>;
}) {
  const [state, action, pending] = useActionState(
    createMeasurementVersion,
    initialState,
  );
  const [profileId, setProfileId] = useState(defaultProfileId);
  const [unit, setUnit] = useState(initialUnit);
  const [values, setValues] = useState(initialValues);
  const selectedProfile = profiles.find((profile) => profile.id === profileId);

  function changeUnit(nextUnit: "cm" | "in") {
    if (nextUnit !== unit) {
      setValues((current) =>
        Object.fromEntries(
          Object.entries(current).map(([fieldId, rawValue]) => {
            const value = Number(rawValue);
            if (!rawValue || !Number.isFinite(value)) return [fieldId, rawValue];
            const converted = nextUnit === "cm" ? value * 2.54 : value / 2.54;
            return [fieldId, String(Math.round(converted * 100) / 100)];
          }),
        ),
      );
    }
    setUnit(nextUnit);
  }

  return (
    <form action={action} className="mt-6 space-y-6 rounded-sm bg-white p-5 shadow-sm sm:p-7">
      <input type="hidden" name="customerId" value={customerId} />
      <input type="hidden" name="previousRecordId" value={previousRecordId} />
      {state.error && (
        <p role="alert" className="rounded-sm bg-red-50 p-3 text-sm text-red-800">
          {state.error}
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="text-sm font-bold">
          Measurement profile
          <select
            name="profileId"
            value={profileId}
            onChange={(event) => {
              const nextProfile = profiles.find((profile) => profile.id === event.target.value);
              setProfileId(event.target.value);
              if (nextProfile) changeUnit(nextProfile.default_unit);
            }}
            required
            className="mt-2 h-11 w-full rounded-sm border border-[#101722]/15 bg-white px-3 font-normal"
          >
            {profiles.map((profile) => (
              <option key={profile.id} value={profile.id}>{profile.name}</option>
            ))}
          </select>
        </label>
        <label className="text-sm font-bold">
          Unit
          <select name="unit" value={unit} onChange={(event) => changeUnit(event.target.value === "in" ? "in" : "cm")} className="mt-2 h-11 w-full rounded-sm border border-[#101722]/15 bg-white px-3 font-normal">
            <option value="cm">Centimetres (cm)</option>
            <option value="in">Inches (in)</option>
          </select>
        </label>
        <label className="text-sm font-bold">
          Date measured
          <input name="measuredAt" type="date" defaultValue={new Date().toISOString().slice(0, 10)} required className="mt-2 h-11 w-full rounded-sm border border-[#101722]/15 bg-white px-3 font-normal" />
        </label>
      </div>

      {selectedProfile ? (
        <fieldset>
          <legend className="font-[family-name:var(--font-display)] text-3xl">{selectedProfile.name} measurements</legend>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {selectedProfile.fields.map((field) => (
              <label key={field.id} className="text-sm font-bold">
                {field.label}{field.required && <span className="ml-1 text-red-700">*</span>}
                <div className="relative mt-2">
                  <input
                    name={`measurement_${field.id}`}
                    type="number"
                    min={field.min_value ?? 0.01}
                    max={field.max_value ?? undefined}
                    step="0.01"
                    value={values[field.id] ?? ""}
                    onChange={(event) => setValues((current) => ({ ...current, [field.id]: event.target.value }))}
                    required={field.required}
                    className="h-11 w-full rounded-sm border border-[#101722]/15 bg-white px-3 pr-12 font-normal outline-none focus:border-[#a3824c]"
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#101722]/50">
                    {unit}
                  </span>
                </div>
                {field.help_text && <span className="mt-1 block text-xs font-normal text-[#101722]/55">{field.help_text}</span>}
              </label>
            ))}
          </div>
        </fieldset>
      ) : (
        <p role="status" className="text-sm text-[#101722]/60">No active measurement profiles have been configured.</p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-bold">
          Measurement source
          <select name="source" defaultValue="in_store" className="mt-2 h-11 w-full rounded-sm border border-[#101722]/15 bg-white px-3 font-normal">
            <option value="in_store">In store / workshop</option>
            <option value="customer_submission">Customer submission</option>
            <option value="import">Imported record</option>
          </select>
        </label>
        <label className="text-sm font-bold">
          Session notes <span className="font-normal text-[#101722]/50">(administrator-only)</span>
          <textarea name="notes" maxLength={2000} rows={3} className="mt-2 w-full rounded-sm border border-[#101722]/15 bg-white p-3 font-normal outline-none focus:border-[#a3824c]" />
        </label>
      </div>

      <p className="text-xs leading-5 text-[#101722]/55">
        Saving creates a new, permanent version. Existing measurement records are never overwritten.
      </p>
      <button disabled={pending || !selectedProfile} className="rounded-sm bg-[#101722] px-5 py-3 text-sm font-bold text-white disabled:opacity-60">
        {pending ? "Saving..." : previousRecordId ? "Save new version" : "Save measurements"}
      </button>
    </form>
  );
}
