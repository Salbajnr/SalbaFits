export const orderStatusTransitions: Record<string, readonly string[]> = {
  pending: ["confirmed", "cancelled", "on_hold"],
  confirmed: ["in_production", "cancelled", "on_hold"],
  in_production: ["ready_for_dispatch", "cancelled", "on_hold"],
  ready_for_dispatch: ["completed", "cancelled", "on_hold"],
  on_hold: ["pending", "confirmed", "in_production", "cancelled"],
  completed: [],
  cancelled: [],
};

export function getAllowedOrderTransitions(status: string) {
  return orderStatusTransitions[status] ?? [];
}
