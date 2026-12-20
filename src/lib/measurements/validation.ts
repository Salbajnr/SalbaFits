export type MeasurementFieldDefinition = {
  id: string;
  key: string;
  required: boolean;
  min_value: number | string | null;
  max_value: number | string | null;
};

export type MeasurementValidationResult =
  | { values: Record<string, number>; error: null }
  | { values: null; error: string };

export function validateMeasurementValues(
  fields: readonly MeasurementFieldDefinition[],
  submitted: Readonly<Record<string, string>>,
): MeasurementValidationResult {
  const values: Record<string, number> = {};

  for (const field of fields) {
    const raw = submitted[field.id] ?? "";
    if (!raw) {
      if (field.required) {
        return { values: null, error: `${field.key} is required.` };
      }
      continue;
    }

    if (!/^\d{1,3}(\.\d{1,2})?$/.test(raw)) {
      return { values: null, error: `Enter a valid number for ${field.key}.` };
    }

    const value = Number(raw);
    if (
      value <= 0 ||
      (field.min_value !== null && value < Number(field.min_value)) ||
      (field.max_value !== null && value > Number(field.max_value))
    ) {
      return { values: null, error: `${field.key} is outside the configured range.` };
    }
    values[field.id] = value;
  }

  if (Object.keys(values).length === 0) {
    return { values: null, error: "Enter at least one measurement." };
  }

  return { values, error: null };
}
