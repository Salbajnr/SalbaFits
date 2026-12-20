import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { Plus } from "lucide-react";
import { requireAdmin } from "@/lib/admin/auth";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Orders" };

type OrdersPageProps = {
  searchParams: Promise<{ q?: string; status?: string }>;
};

const statuses = ["pending", "confirmed", "in_production", "ready_for_dispatch", "completed", "cancelled", "on_hold"];

export default async function OrdersPage({ searchParams }: OrdersPageProps) {
  await requireAdmin();
  const { q = "", status = "" } = await searchParams;
  const supabase = await createClient();
  const safeQuery = q.trim().replace(/[^a-zA-Z0-9-]/g, "").slice(0, 40);
  let query = supabase
    .from("orders")
    .select("id,customer_id,order_reference,status,subtotal_ngn,created_at")
    .order("created_at", { ascending: false })
    .limit(100);
  if (safeQuery) query = query.ilike("order_reference", `%${safeQuery}%`);
  if (statuses.includes(status)) query = query.eq("status", status);

  const { data: orders, error } = await query;
  if (error) throw new Error(`Could not load orders: ${error.message}`);
  const customerIds = [...new Set((orders ?? []).map((order) => order.customer_id))];
  const { data: customers, error: customerError } = customerIds.length
    ? await supabase.from("customers").select("id,profile_id,profiles(full_name,phone)").in("id", customerIds)
    : { data: [], error: null };
  if (customerError) throw new Error(`Could not load order customers: ${customerError.message}`);

  const customerMap = new Map((customers ?? []).map((customer) => [customer.id, customer]));
  return (
    <main className="mx-auto max-w-7xl p-5 sm:p-8 lg:p-10">
      <div className="flex items-end justify-between gap-5"><div><p className="text-xs font-bold uppercase tracking-[0.25em] text-[#8a6637]">Work queue</p><h1 className="mt-2 font-[family-name:var(--font-display)] text-5xl">Orders</h1></div><Link href="/admin/orders/new" className="inline-flex items-center gap-2 rounded-sm bg-[#101722] px-4 py-3 text-sm font-bold text-white"><Plus className="h-4 w-4" /> Create order</Link></div>
      <form className="mt-7 flex flex-wrap gap-2">
        <label className="sr-only" htmlFor="order-search">Search order reference</label>
        <div className="relative min-w-[220px] flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#101722]/40" />
          <input id="order-search" name="q" defaultValue={q} placeholder="Search order reference" className="h-11 w-full rounded-sm border border-[#101722]/15 bg-white pl-10 pr-3" />
        </div>
        <label className="sr-only" htmlFor="status-filter">Filter by status</label>
        <select id="status-filter" name="status" defaultValue={status} className="h-11 rounded-sm border border-[#101722]/15 bg-white px-3 text-sm">
          <option value="">All statuses</option>
          {statuses.map((item) => <option key={item} value={item}>{item.replaceAll("_", " ")}</option>)}
        </select>
        <button className="rounded-sm bg-[#101722] px-5 text-sm font-bold text-white">Filter</button>
      </form>
      <section className="mt-7 overflow-hidden rounded-sm bg-white shadow-sm">
        {!orders?.length ? (
          <p className="p-8 text-sm text-[#101722]/55">No orders match the selected filters.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-[#f6f3ee] text-xs uppercase tracking-wide text-[#101722]/55">
                <tr><th className="px-5 py-3">Order</th><th className="px-5 py-3">Customer</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Amount</th><th className="px-5 py-3">Placed</th><th className="px-5 py-3"><span className="sr-only">Open</span></th></tr>
              </thead>
              <tbody className="divide-y divide-[#101722]/10">
                {orders.map((order) => {
                  const customer = customerMap.get(order.customer_id);
                  const customerProfile = Array.isArray(customer?.profiles) ? customer.profiles[0] : customer?.profiles;
                  return (
                    <tr key={order.id}>
                      <td className="px-5 py-4 font-bold">{order.order_reference}</td>
                      <td className="px-5 py-4">{customerProfile?.full_name ?? "Customer"}<p className="mt-1 text-xs text-[#101722]/55">{customerProfile?.phone ?? ""}</p></td>
                      <td className="px-5 py-4 capitalize">{order.status.replaceAll("_", " ")}</td>
                      <td className="px-5 py-4">{order.subtotal_ngn === null ? "—" : `₦${Number(order.subtotal_ngn).toLocaleString("en-NG")}`}</td>
                      <td className="px-5 py-4">{new Date(order.created_at).toLocaleDateString("en-NG")}</td>
                      <td className="px-5 py-4 text-right"><Link href={`/admin/orders/${order.id}`} className="font-bold text-[#8a6637]">Manage</Link></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
