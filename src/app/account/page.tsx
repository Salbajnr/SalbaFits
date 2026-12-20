import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ClipboardList, Ruler, UserRound } from "lucide-react";
import { SiteHeader } from "@/components/public/site-header";
import { SiteFooter } from "@/components/public/site-footer";

export const metadata: Metadata = { title: "My Account" };

export default function AccountPage() {
  return (
    <>
      <SiteHeader />
      <main className="min-h-[70vh] bg-[#f7f5f0] px-6 py-14 text-[#171916] md:px-10 lg:px-16 lg:py-20">
        <div className="mx-auto max-w-[1500px]"><p className="text-[9px] uppercase tracking-[0.25em] text-[#89734d]">Customer account</p><div className="mt-3 flex flex-wrap items-end justify-between gap-6 border-b border-[#171916]/15 pb-8"><div><h1 className="font-[family-name:var(--font-display)] text-6xl">My account</h1><p className="mt-3 max-w-xl text-sm leading-6 text-[#55564f]">Your profile, fit details and order enquiries, together in one place.</p></div><Link href="/auth/login" className="inline-flex items-center gap-3 border border-[#171916]/25 px-5 py-4 text-[9px] uppercase tracking-[0.16em] hover:bg-[#171916] hover:text-white">Sign in <ArrowRight className="h-4 w-4" /></Link></div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">{[{ icon: UserRound, item: "Profile", text: "Keep your contact details and preferences up to date." }, { icon: Ruler, item: "Measurements", text: "Save fit details to support a more personal order." }, { icon: ClipboardList, item: "Orders", text: "Keep track of your order enquiries and history." }].map(({ icon: Icon, item, text }, index) => <article key={item} className="group min-h-52 border border-[#171916]/15 bg-[#f7f5f0] p-6 transition hover:bg-[#eae7df]"><div className="flex items-center justify-between"><Icon className="h-5 w-5 text-[#89734d]" strokeWidth={1.5} /><span className="text-[9px] tracking-[0.16em] text-[#77766e]">0{index + 1}</span></div><h2 className="mt-8 font-[family-name:var(--font-display)] text-3xl">{item}</h2><p className="mt-2 text-sm leading-6 text-[#55564f]">{text}</p></article>)}</div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
