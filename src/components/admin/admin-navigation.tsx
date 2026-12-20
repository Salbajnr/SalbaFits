import Link from "next/link";
import {
  Activity,
  Box,
  ClipboardList,
  LayoutDashboard,
  Settings,
  Shirt,
  Users,
} from "lucide-react";
import { signOutAdmin } from "@/app/admin/logout/actions";

const links = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/customers", label: "Customers & measurements", icon: Users },
  { href: "/admin/orders", label: "Orders", icon: ClipboardList },
  { href: "/admin/products", label: "Products", icon: Shirt },
  { href: "/admin/collections", label: "Collections", icon: Box },
  { href: "/admin/content", label: "Brand content", icon: Activity },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminNavigation({ adminName }: { adminName: string }) {
  return (
    <aside className="w-full bg-[#101722] text-white lg:min-h-screen lg:w-64 lg:shrink-0">
      <div className="flex items-center justify-between px-5 py-5 lg:block lg:px-6 lg:py-7">
        <Link href="/admin" className="font-[family-name:var(--font-display)] text-3xl">
          SALBA <span className="text-[#c0a26a]">FITS</span>
        </Link>
        <span className="text-xs text-white/55 lg:hidden">{adminName}</span>
      </div>
      <nav
        aria-label="Administration"
        className="flex gap-1 overflow-x-auto px-3 pb-3 lg:block lg:px-3"
      >
        {links.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="flex shrink-0 items-center gap-3 rounded-sm px-3 py-3 text-sm text-white/75 hover:bg-white/10 hover:text-white"
          >
            <Icon aria-hidden="true" className="h-4 w-4" />
            {label}
          </Link>
        ))}
        <form action={signOutAdmin} className="shrink-0 lg:hidden">
          <button className="h-full rounded-sm px-3 py-3 text-sm text-white/60 hover:bg-white/10 hover:text-white" type="submit">
            Sign out
          </button>
        </form>
      </nav>
      <form action={signOutAdmin} className="hidden px-6 pb-6 pt-5 lg:block">
        <button className="text-sm text-white/60 hover:text-white" type="submit">
          Sign out
        </button>
      </form>
    </aside>
  );
}
