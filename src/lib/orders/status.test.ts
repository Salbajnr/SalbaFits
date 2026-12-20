import { describe, expect, it } from "vitest";
import { getAllowedOrderTransitions } from "./status";

describe("order status transitions", () => {
  it("allows only the next operational stages from pending", () => {
    expect(getAllowedOrderTransitions("pending")).toEqual([
      "confirmed",
      "cancelled",
      "on_hold",
    ]);
  });

  it("allows held orders to resume but keeps terminal states closed", () => {
    expect(getAllowedOrderTransitions("on_hold")).toContain("in_production");
    expect(getAllowedOrderTransitions("completed")).toEqual([]);
    expect(getAllowedOrderTransitions("cancelled")).toEqual([]);
  });

  it("returns no transitions for unknown statuses", () => {
    expect(getAllowedOrderTransitions("unexpected")).toEqual([]);
  });
});
