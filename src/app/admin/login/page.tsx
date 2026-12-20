import type { Metadata } from "next";
import Link from "next/link";
import { getSupabaseEnvironment } from "@/lib/supabase/env";
import { AdminLoginForm } from "./login-form";

export const metadata: Metadata = { title: "Administrator Sign In" };

export default function AdminLoginPage() {
  const configured = Boolean(getSupabaseEnvironment());

  return (
    <main className="grid min-h-screen place-items-center bg-[#eef0f3] px-5 py-12">
      <section className="w-full max-w-md rounded-sm bg-white p-8 shadow-sm sm:p-10">
        <Link
          href="/"
          className="text-xs font-bold uppercase tracking-[0.25em] text-[#8a6637]"
        >
          SALBA FITS · Administration
        </Link>
        <h1 className="mt-5 font-[family-name:var(--font-display)] text-5xl">
          Admin sign in
        </h1>
        <p className="mt-3 text-sm leading-6 text-[#101722]/60">
          Sign in with an account that has been granted owner-admin access.
        </p>
        {!configured && (
          <p role="status" className="mt-5 rounded-sm bg-amber-50 p-3 text-sm leading-6 text-amber-950">
            Supabase is not configured. Add the public project URL and anon key to
            <code className="mx-1">.env.local</code>, then restart the app.
          </p>
        )}
        <div className="mt-7">
          <AdminLoginForm />
        </div>
      </section>
    </main>
  );
}
