import { Suspense } from "react";
import { connection } from "next/server";
import { AdminNavigation } from "@/components/admin/admin-navigation";
import { requireAdmin } from "@/lib/admin/auth";

export default function ProtectedAdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#eef0f3]" aria-label="Loading administration" />}>
      <ProtectedAdminShell>{children}</ProtectedAdminShell>
    </Suspense>
  );
}

async function ProtectedAdminShell({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  await connection();
  const admin = await requireAdmin();
  return (
    <div className="min-h-screen bg-[#eef0f3] lg:flex">
      <AdminNavigation adminName={admin.name} />
      <div className="min-w-0 flex-1">
        <header className="flex h-16 items-center justify-between border-b border-[#101722]/10 bg-white px-5 lg:px-9">
          <p className="text-sm font-bold text-[#101722]">SALBA FITS Administration</p>
          <span className="max-w-[45%] truncate text-sm text-[#101722]/60">
            {admin.name}
          </span>
        </header>
        {children}
      </div>
    </div>
  );
}
