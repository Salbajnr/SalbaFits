import "server-only";

import { requireAdmin } from "@/lib/admin/auth";
import { createClient } from "@/lib/supabase/server";

export async function getDashboardData() {
  await requireAdmin();
  const supabase = await createClient();

  const [
    customers,
    orders,
    pending,
    completed,
    recentOrders,
  ] = await Promise.all([
    supabase.from("customers").select("id", { count: "exact", head: true }).is("deleted_at", null),
    supabase.from("orders").select("id", { count: "exact", head: true }),
    supabase.from("orders").select("id", { count: "exact", head: true }).eq("status", "pending"),
    supabase.from("orders").select("id", { count: "exact", head: true }).eq("status", "completed"),
    supabase.from("orders").select("id,order_reference,status,created_at").order("created_at", { ascending: false }).limit(5),
  ]);

  const resultErrors = [
    customers.error && `customers: ${customers.error.message}`,
    orders.error && `orders: ${orders.error.message}`,
    pending.error && `pending orders: ${pending.error.message}`,
    completed.error && `completed orders: ${completed.error.message}`,
    recentOrders.error && `recent orders: ${recentOrders.error.message}`,
  ].filter(Boolean);

  if (resultErrors.length > 0) {
    throw new Error(`Could not load admin dashboard data (${resultErrors.join("; ")}).`);
  }

  return {
    customerCount: customers.count ?? 0,
    orderCount: orders.count ?? 0,
    pendingCount: pending.count ?? 0,
    completedCount: completed.count ?? 0,
    recentOrders: recentOrders.data ?? [],
  };
}

const customerSelect =
  "id,profile_id,customer_reference,source,created_at";

export async function searchCustomers(term: string) {
  await requireAdmin();
  const supabase = await createClient();
  const normalized = term.trim().replace(/[^a-zA-Z0-9@+ .-]/g, "").slice(0, 60);
  const customerQuery = supabase
    .from("customers")
    .select(customerSelect)
    .is("deleted_at", null)
    .order("created_at", { ascending: false })
    .limit(50);

  if (normalized) {
    const pattern = `%${normalized}%`;
    const { data: matchingProfiles, error: profileError } = await supabase
      .from("profiles")
      .select("id")
      .or(`full_name.ilike.${pattern},email.ilike.${pattern},phone.ilike.${pattern}`)
      .limit(100);

    if (profileError) {
      throw new Error(`Could not search customer profiles: ${profileError.message}`);
    }

    const profileIds = (matchingProfiles ?? []).map((profile) => profile.id);
    const byProfile = profileIds.length
      ? supabase
          .from("customers")
          .select(customerSelect)
          .in("profile_id", profileIds)
          .is("deleted_at", null)
      : Promise.resolve({ data: [], error: null });
    const byReference = supabase
      .from("customers")
      .select(customerSelect)
      .ilike("customer_reference", pattern)
      .is("deleted_at", null);
    const [profileCustomers, referenceCustomers] = await Promise.all([
      byProfile,
      byReference,
    ]);

    if (profileCustomers.error || referenceCustomers.error) {
      throw new Error(
        `Could not search customers: ${profileCustomers.error?.message ?? referenceCustomers.error?.message}`,
      );
    }
    const uniqueCustomers = new Map(
      [...(profileCustomers.data ?? []), ...(referenceCustomers.data ?? [])].map(
        (customer) => [customer.id, customer],
      ),
    );
    const rows = [...uniqueCustomers.values()].slice(0, 50);
    const profiles = await loadProfiles(
      supabase,
      rows.map((customer) => customer.profile_id).filter((id): id is string => Boolean(id)),
    );
    return rows.map((customer) => ({
      ...customer,
      profile: customer.profile_id ? profiles.get(customer.profile_id) ?? null : null,
    }));
  }

  const { data: customers, error } = await customerQuery;
  if (error) {
    throw new Error(`Could not load customers: ${error.message}`);
  }
  const rows = customers ?? [];
  const profiles = await loadProfiles(
    supabase,
    rows.map((customer) => customer.profile_id).filter((id): id is string => Boolean(id)),
  );

  return rows.map((customer) => ({
    ...customer,
    profile: customer.profile_id ? profiles.get(customer.profile_id) ?? null : null,
  }));
}

async function loadProfiles(
  supabase: Awaited<ReturnType<typeof createClient>>,
  profileIds: string[],
) {
  if (profileIds.length === 0) {
    return new Map<
      string,
      { id: string; full_name: string; email: string | null; phone: string | null }
    >();
  }

  const { data, error } = await supabase
    .from("profiles")
    .select("id,full_name,email,phone")
    .in("id", profileIds);

  if (error) {
    throw new Error(`Could not load customer contact details: ${error.message}`);
  }

  return new Map((data ?? []).map((profile) => [profile.id, profile]));
}
