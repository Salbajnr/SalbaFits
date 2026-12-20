import type { Metadata } from "next";
import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { searchCustomers } from "@/lib/admin/data";
import { CustomerForm } from "./customer-form";

export const metadata: Metadata = { title: "Customers" };

type CustomersPageProps = {
  searchParams: Promise<{ q?: string; add?: string }>;
};

export default async function CustomersPage({
  searchParams,
}: CustomersPageProps) {
  const { q = "", add } = await searchParams;
  const customers = await searchCustomers(q);

  return (
    <main className="mx-auto max-w-7xl p-5 sm:p-8 lg:p-10">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#8a6637]">Customer care</p>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-5xl">Customers</h1>
        </div>
        <Link href="/admin/customers?add=1" className="inline-flex items-center gap-2 rounded-sm bg-[#101722] px-4 py-3 text-sm font-bold text-white">
          <Plus className="h-4 w-4" /> Add customer
        </Link>
      </div>

      <form className="mt-7 flex max-w-2xl gap-2" role="search">
        <label className="sr-only" htmlFor="customer-search">Search customers</label>
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#101722]/40" />
          <input
            id="customer-search"
            name="q"
            defaultValue={q}
            placeholder="Search name, phone, email or reference"
            className="h-12 w-full rounded-sm border border-[#101722]/15 bg-white pl-10 pr-3 outline-none focus:border-[#a3824c]"
          />
        </div>
        <button className="rounded-sm border border-[#101722]/20 px-5 text-sm font-bold hover:bg-white">Search</button>
      </form>

      {add === "1" && (
        <section className="mt-6">
          <h2 className="mb-3 font-[family-name:var(--font-display)] text-3xl">Add an in-person customer</h2>
          <CustomerForm />
        </section>
      )}

      <section className="mt-8 overflow-hidden rounded-sm bg-white shadow-sm">
        <div className="border-b border-[#101722]/10 px-5 py-4">
          <h2 className="font-bold">{customers.length} {customers.length === 1 ? "customer" : "customers"}</h2>
        </div>
        {customers.length === 0 ? (
          <p className="p-8 text-sm text-[#101722]/60">
            {q ? "No customer matches that search." : "No customers yet. Add an in-person customer or wait for online registrations."}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-[#f6f3ee] text-xs uppercase tracking-wide text-[#101722]/55">
                <tr>
                  <th className="px-5 py-3 font-bold">Customer</th>
                  <th className="px-5 py-3 font-bold">Phone</th>
                  <th className="px-5 py-3 font-bold">Reference</th>
                  <th className="px-5 py-3 font-bold">Source</th>
                  <th className="px-5 py-3"><span className="sr-only">Open customer</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#101722]/10">
                {customers.map((customer) => (
                  <tr key={customer.id} className="hover:bg-[#f6f3ee]/60">
                    <td className="px-5 py-4">
                      <Link href={`/admin/customers/${customer.id}`} className="font-bold hover:text-[#8a6637]">
                        {customer.profile?.full_name ?? "Profile unavailable"}
                      </Link>
                      <p className="mt-1 text-xs text-[#101722]/55">{customer.profile?.email ?? "No email"}</p>
                    </td>
                    <td className="px-5 py-4">{customer.profile?.phone ?? "—"}</td>
                    <td className="px-5 py-4">{customer.customer_reference ?? "—"}</td>
                    <td className="px-5 py-4 capitalize">{customer.source.replaceAll("_", " ")}</td>
                    <td className="px-5 py-4 text-right">
                      <Link href={`/admin/customers/${customer.id}`} className="font-bold text-[#8a6637]">View</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
