import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="bg-[#171916] px-6 pb-6 pt-12 text-white md:px-10 lg:px-16">
      <div className="mx-auto max-w-[1500px]">
        <div className="grid gap-10 border-b border-white/15 pb-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_.7fr_.8fr]">
          <div>
            <Link href="/" className="inline-flex items-center gap-3"><Image src="/logo.jpg" alt="" width={42} height={42} className="rounded-full" /><span className="text-[12px] font-semibold tracking-[0.26em]">SALBA FITS</span></Link>
            <p className="mt-5 max-w-sm text-sm leading-7 text-white/60">Contemporary Nigerian style and personal tailoring, thoughtfully made in Jos.</p>
            <Link href="/collections" className="mt-5 inline-flex items-center gap-2 border-b border-white/35 pb-2 text-[9px] uppercase tracking-[0.16em] hover:border-white">Explore the collection <ArrowUpRight className="h-3.5 w-3.5" /></Link>
          </div>
          <div><p className="mb-4 text-[9px] uppercase tracking-[0.2em] text-white/45">Explore</p><div className="grid gap-3 text-sm text-white/75"><Link href="/collections" className="hover:text-white">All collections</Link><Link href="/about" className="hover:text-white">Our story</Link><Link href="/auth/register" className="hover:text-white">Made to measure</Link></div></div>
          <div><p className="mb-4 text-[9px] uppercase tracking-[0.2em] text-white/45">Customer care</p><div className="grid gap-3 text-sm text-white/75"><Link href="/contact" className="hover:text-white">Contact us</Link><Link href="/auth/login" className="hover:text-white">Your account</Link><span>Jos, Nigeria · Worldwide enquiries</span></div></div>
        </div>
        <div className="flex flex-col gap-2 pt-5 text-[9px] uppercase tracking-[0.16em] text-white/45 sm:flex-row sm:items-center sm:justify-between"><span>© SALBA FITS. All rights reserved.</span><a href="#top" className="hover:text-white">Back to top ↑</a></div>
      </div>
    </footer>
  );
}
