import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/public/site-header";
import { SiteFooter } from "@/components/public/site-footer";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <>
      <SiteHeader />
      <main className="bg-[#f7f5f0] px-6 py-10 text-[#171916] md:px-10 lg:px-16 lg:py-14">
        <div className="mx-auto grid max-w-[1200px] overflow-hidden bg-[#eae7df] lg:grid-cols-2">
          <div className="relative hidden min-h-[620px] lg:block"><Image src="https://cdn.prod.website-files.com/6a098917cb336f165c68e3b7/6a250bbbde20611e2f01d70d_2.avif" alt="A considered SALBA FITS wardrobe piece" fill unoptimized className="object-cover" /><div className="absolute inset-0 bg-gradient-to-t from-black/55 to-transparent" /><p className="absolute bottom-8 left-8 max-w-sm font-[family-name:var(--font-display)] text-4xl leading-tight text-white">A more personal fit begins with you.</p></div>
          <div className="flex min-h-[570px] items-center justify-center px-6 py-12 sm:px-12 lg:px-14"><form className="w-full max-w-md" action="#"><p className="text-[9px] uppercase tracking-[0.24em] text-[#89734d]">Customer account</p><h1 className="mt-3 font-[family-name:var(--font-display)] text-5xl">Welcome back.</h1><p className="mt-3 text-sm leading-6 text-[#55564f]">Sign in to keep your SALBA FITS preferences together.</p><label className="mt-8 block text-[9px] uppercase tracking-[0.16em]" htmlFor="email">Email address</label><input id="email" type="email" required className="mt-2 h-12 w-full border border-[#171916]/20 bg-[#f7f5f0] px-4 text-sm outline-none focus:border-[#89734d]" /><label className="mt-5 block text-[9px] uppercase tracking-[0.16em]" htmlFor="password">Password</label><input id="password" type="password" required className="mt-2 h-12 w-full border border-[#171916]/20 bg-[#f7f5f0] px-4 text-sm outline-none focus:border-[#89734d]" /><button type="submit" className="mt-6 flex h-12 w-full items-center justify-center gap-3 bg-[#171916] text-[9px] uppercase tracking-[0.16em] text-white hover:bg-[#89734d]">Sign in <ArrowRight className="h-4 w-4" /></button><p className="mt-5 text-center text-sm text-[#55564f]">New to SALBA FITS? <Link href="/auth/register" className="underline decoration-[#89734d] underline-offset-4">Create an account</Link></p></form></div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
