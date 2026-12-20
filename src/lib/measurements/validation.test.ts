import { describe, expect, it } from "vitest";
import { validateMeasurementValues } from "./validation";

const fields = [
  { id: "shoulder-id", key: "shoulder", required: true, min_value: 20, max_value: 80 },
  { id: "sleeve-id", key: "sleeve", required: false, min_value: null, max_value: 100 },
];

describe("measurement value validation", () => {
  it("accepts required and optional valid measurements", () => {
    expect(
      validateMeasurementValues(fields, {
        "shoulder-id": "44.5",
        "sleeve-id": "60",
      }),
    ).toEqual({
      values: { "shoulder-id": 44.5, "sleeve-id": 60 },
      error: null,
    });
  });

  it("rejects a missing required field and a value outside its profile range", () => {
    expect(validateMeasurementValues(fields, {})).toMatchObject({
      error: "shoulder is required.",
    });
    expect(
      validateMeasurementValues(fields, { "shoulder-id": "90" }),
    ).toMatchObject({ error: "shoulder is outside the configured range." });
  });

  it("rejects malformed, zero, and excessive-precision values", () => {
    expect(
      validateMeasurementValues(fields, { "shoulder-id": "abc" }),
    ).toMatchObject({ error: "Enter a valid number for shoulder." });
    expect(
      validateMeasurementValues(fields, { "shoulder-id": "0" }),
    ).toMatchObject({ error: "shoulder is outside the configured range." });
    expect(
      validateMeasurementValues(fields, { "shoulder-id": "40.123" }),
    ).toMatchObject({ error: "Enter a valid number for shoulder." });
  });
});
