import type { Metadata } from "next";
import { io } from "next/cache";
import Link from "next/link";
import { ArrowRight, ClipboardList, Users } from "lucide-react";
import { getDashboardData } from "@/lib/admin/data";

export const metadata: Metadata = { title: "Admin Dashboard" };

function MetricCard({ label, value }: { label: string; value: number }) {
  return (
    <article className="rounded-sm bg-white p-6 shadow-sm">
      <p className="text-sm text-[#101722]/55">{label}</p>
      <p className="mt-3 text-3xl font-bold">{value.toLocaleString("en-NG")}</p>
    </article>
  );
}

export default async function AdminPage() {
  await io();
  const data = await getDashboardData();

  return (
    <main className="mx-auto max-w-7xl p-5 sm:p-8 lg:p-10">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#8a6637]">
            SALBA FITS Administration
          </p>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-5xl">
            Overview
          </h1>
        </div>
        <p className="text-sm text-[#101722]/55">
          Business activity at a glance
        </p>
      </div>

      <section aria-label="Business metrics" className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Customers" value={data.customerCount} />
        <MetricCard label="Orders" value={data.orderCount} />
        <MetricCard label="Pending orders" value={data.pendingCount} />
        <MetricCard label="Completed orders" value={data.completedCount} />
      </section>

      <div className="mt-8 grid gap-6 xl:grid-cols-2">
        <section className="rounded-sm bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-[family-name:var(--font-display)] text-3xl">Recent orders</h2>
            <Link href="/admin/orders" className="text-sm font-bold text-[#8a6637]">
              All orders <ArrowRight className="ml-1 inline h-4 w-4" />
            </Link>
          </div>
          {data.recentOrders.length === 0 ? (
            <p className="mt-6 text-sm text-[#101722]/55">No orders have been placed yet.</p>
          ) : (
            <ul className="mt-5 divide-y divide-[#101722]/10">
              {data.recentOrders.map((order) => (
                <li key={order.id} className="flex items-center justify-between gap-4 py-4">
                  <div>
                    <p className="font-bold">{order.order_reference}</p>
                    <p className="mt-1 text-xs text-[#101722]/55">
                      {new Date(order.created_at).toLocaleDateString("en-NG")}
                    </p>
                  </div>
                  <span className="rounded-full bg-[#f6f3ee] px-3 py-1 text-xs font-bold capitalize">
                    {order.status.replaceAll("_", " ")}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-sm bg-white p-6 shadow-sm">
          <h2 className="font-[family-name:var(--font-display)] text-3xl">Quick access</h2>
          <div className="mt-5 grid gap-3">
            <Link href="/admin/customers" className="flex items-center gap-4 rounded-sm border border-[#101722]/10 p-4 hover:border-[#c0a26a]">
              <Users className="h-5 w-5 text-[#8a6637]" />
              <span className="flex-1 font-bold">Find a customer or measurement</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/admin/orders" className="flex items-center gap-4 rounded-sm border border-[#101722]/10 p-4 hover:border-[#c0a26a]">
              <ClipboardList className="h-5 w-5 text-[#8a6637]" />
              <span className="flex-1 font-bold">Review and process orders</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
