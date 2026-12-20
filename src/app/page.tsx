import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, Check, Globe2, Ruler, Scissors } from "lucide-react";
import { Suspense } from "react";
import { HomepageCopy, HomepageCopyFallback } from "@/components/public/homepage-copy";
import { SiteHeader } from "@/components/public/site-header";
import { SiteFooter } from "@/components/public/site-footer";
import { FeaturedPiece, FeaturedPieceFallback } from "@/components/catalogue/featured-piece";

const products = [
  { name: "The occasion edit", note: "Made for your moments", image: "https://cdn.prod.website-files.com/6a098917cb336f165c68e3b7/6a250c8c40b7d2894db4a3af_1.avif", alt: "Contemporary tailored outerwear" },
  { name: "Everyday, elevated", note: "Effortless by design", image: "https://cdn.prod.website-files.com/6a098917cb336f165c68e3b7/6a250bbbde20611e2f01d70d_2.avif", alt: "Modern, refined fashion" },
  { name: "The signature layer", note: "A little more you", image: "https://cdn.prod.website-files.com/6a098917cb336f165c68e3b7/6a250b5cd4c8e03752e22984_3.avif", alt: "A considered wardrobe essential" },
];

const services = [
  { icon: Ruler, title: "Made for your fit", description: "A considered fit, shaped around your proportions and the way you like to wear it." },
  { icon: Scissors, title: "Made with care", description: "Thoughtful tailoring and distinctive details, crafted with care in Jos." },
  { icon: Globe2, title: "Made to travel", description: "Discover SALBA FITS from Nigeria, with delivery available around the world." },
];

const process = [
  { number: "01", title: "Tell us what you have in mind", copy: "Share the piece, occasion and details you are looking for." },
  { number: "02", title: "Make it personal", copy: "We’ll guide you through fit, measurements and the finishing touches." },
  { number: "03", title: "Made with care", copy: "Your piece is prepared with your preferences in mind." },
];

const faqs = [
  { question: "Can I order a piece made to measure?", answer: "Yes. Create an account to get started, or contact us to discuss the piece and fit you have in mind." },
  { question: "Do you deliver outside Nigeria?", answer: "We welcome enquiries from beyond Nigeria. Contact us with your location and we’ll help with delivery options." },
  { question: "How do I choose the right piece?", answer: "Explore the collections for ready-to-wear, or get in touch if you would like help choosing a style or discussing a custom order." },
];

export default function Home() {
  return (
    <>
    <main className="bg-[#f7f5f0] text-[#171916]">
      <SiteHeader />
      <section className="relative isolate min-h-[720px] overflow-hidden bg-[#171916] text-white lg:min-h-[790px]">
        <Image src={products[0].image} alt="" fill priority unoptimized className="absolute inset-0 object-cover object-center opacity-65" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/35 to-black/5" />
        <div className="relative z-10 mx-auto flex min-h-[630px] max-w-[1500px] items-center px-6 pb-20 pt-12 md:px-12 lg:min-h-[700px] lg:px-16">
          <div className="max-w-[780px]">
            <p className="mb-7 text-[10px] uppercase tracking-[0.35em] text-[#e1d3b7]">Jos, Nigeria · Made for wherever life takes you</p>
            <Suspense fallback={<HomepageCopyFallback />}><HomepageCopy /></Suspense>
          </div>
          <a href="#new-arrivals" className="absolute bottom-9 left-6 flex items-center gap-3 text-[9px] uppercase tracking-[0.2em] text-white/75 md:left-12 lg:left-16"><ArrowDown className="h-4 w-4" /> Discover SALBA</a>
          <span className="absolute bottom-9 right-6 text-[9px] uppercase tracking-[0.2em] text-white/65 md:right-12 lg:right-16">01 — 03</span>
        </div>
      </section>

      <section aria-label="SALBA FITS values" className="border-b border-[#171916]/10 bg-[#f7f5f0] px-6 py-5 md:px-12 lg:px-16">
        <div className="mx-auto grid max-w-[1500px] grid-cols-1 gap-4 text-center text-[9px] uppercase tracking-[0.2em] text-[#55564f] sm:grid-cols-3 sm:gap-6">
          {["Thoughtful design", "A more personal fit", "Made with care"].map((item) => <p key={item} className="flex items-center justify-center gap-3"><Check className="h-3.5 w-3.5 text-[#89734d]" />{item}</p>)}
        </div>
      </section>

      <section id="new-arrivals" className="px-6 py-20 md:px-12 md:py-28 lg:px-16">
        <div className="mx-auto max-w-[1500px]">
          <div className="mb-11 flex items-end justify-between gap-6 md:mb-14">
            <div><p className="mb-3 text-[10px] uppercase tracking-[0.3em] text-[#89734d]">Considered pieces, made personal</p><h2 className="font-[family-name:var(--font-display)] text-5xl leading-none sm:text-6xl">Find your feeling.</h2></div>
            <Link href="/collections" className="hidden items-center gap-2 border-b border-[#171916]/35 pb-2 text-[10px] uppercase tracking-[0.16em] hover:border-[#89734d] hover:text-[#89734d] sm:inline-flex">Explore all <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {products.map((product, index) => <Link key={product.name} href="/collections" className={`group ${index === 2 ? "sm:col-span-2 lg:col-span-1" : ""}`}><div className="relative aspect-[4/5] overflow-hidden bg-[#e9e5dc]"><Image src={product.image} alt={product.alt} fill unoptimized className="object-cover transition duration-700 group-hover:scale-[1.035]" /><span className="absolute left-4 top-4 bg-[#f7f5f0] px-3 py-2 text-[9px] uppercase tracking-[0.18em]">SALBA selection</span><span className="absolute bottom-4 right-4 grid h-10 w-10 place-items-center rounded-full bg-[#f7f5f0] opacity-0 transition group-hover:opacity-100"><ArrowRight className="h-4 w-4" /></span></div><div className="flex items-baseline justify-between gap-3 py-4"><h3 className="font-[family-name:var(--font-display)] text-2xl">{product.name}</h3><p className="text-[10px] uppercase tracking-[0.12em] text-[#77766e]">{product.note}</p></div></Link>)}
          </div>
          <Link href="/collections" className="mt-5 inline-flex items-center gap-2 border-b border-[#171916]/35 pb-2 text-[10px] uppercase tracking-[0.16em] sm:hidden">Explore collections <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </section>

      <Suspense fallback={<FeaturedPieceFallback />}>
        <FeaturedPiece />
      </Suspense>

      <section className="px-6 pb-20 md:px-12 md:pb-28 lg:px-16">
        <div className="mx-auto grid max-w-[1500px] overflow-hidden bg-[#eae7df] lg:grid-cols-[.95fr_1.05fr]">
          <div className="relative min-h-[340px] bg-[#d9d4c9] sm:min-h-[460px]">
            <Image src={products[2].image} alt="A closer look at a considered wardrobe piece" fill unoptimized className="object-cover" />
          </div>
          <div className="flex flex-col justify-center px-7 py-12 sm:px-12 lg:px-16">
            <p className="mb-4 text-[10px] uppercase tracking-[0.3em] text-[#89734d]">A little about us</p>
            <h2 className="max-w-xl font-[family-name:var(--font-display)] text-5xl leading-[1.02] sm:text-6xl">Clothes should feel like they belong to you.</h2>
            <p className="mt-6 max-w-lg text-sm leading-7 text-[#55564f]">SALBA FITS brings contemporary Nigerian style and personal tailoring together. We make getting dressed feel more considered, from the first idea to the finishing details.</p>
            <Link href="/about" className="mt-8 inline-flex w-fit items-center gap-2 border-b border-[#171916]/35 pb-2 text-[10px] uppercase tracking-[0.16em] hover:border-[#89734d] hover:text-[#89734d]">Get to know SALBA <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </div>
      </section>

      <section className="bg-[#eae7df] px-6 py-20 md:px-12 md:py-24 lg:px-16">
        <div className="mx-auto max-w-[1500px]"><div className="mb-12 max-w-2xl"><p className="mb-3 text-[10px] uppercase tracking-[0.3em] text-[#89734d]">The SALBA approach</p><h2 className="font-[family-name:var(--font-display)] text-5xl leading-[1.02] sm:text-6xl">Details that make it yours.</h2></div><div className="grid gap-9 border-t border-[#171916]/20 pt-8 md:grid-cols-3 md:gap-12">{services.map(({ icon: Icon, title, description }, index) => <article key={title}><div className="flex items-center justify-between"><Icon className="h-6 w-6 text-[#89734d]" strokeWidth={1.35} /><span className="text-[10px] tracking-[0.15em] text-[#77766e]">0{index + 1}</span></div><h3 className="mt-8 font-[family-name:var(--font-display)] text-3xl">{title}</h3><p className="mt-3 max-w-sm text-sm leading-7 text-[#55564f]">{description}</p></article>)}</div></div>
      </section>

      <section className="px-6 py-20 md:px-12 md:py-28 lg:px-16">
        <div className="mx-auto max-w-[1500px]">
          <div className="mb-12 max-w-2xl"><p className="mb-3 text-[10px] uppercase tracking-[0.3em] text-[#89734d]">A simple place to begin</p><h2 className="font-[family-name:var(--font-display)] text-5xl leading-[1.02] sm:text-6xl">Your piece, your way.</h2><p className="mt-5 max-w-lg text-sm leading-7 text-[#55564f]">Have something specific in mind? We’ll help you take it from an idea to a considered fit.</p></div>
          <div className="grid border-y border-[#171916]/20 md:grid-cols-3">
            {process.map((step, index) => <article key={step.number} className={`py-7 md:py-9 ${index > 0 ? "md:border-l md:border-[#171916]/20 md:pl-8 lg:pl-12" : ""} ${index < process.length - 1 ? "border-b border-[#171916]/20 md:border-b-0 md:pr-8 lg:pr-12" : ""}`}><span className="text-[10px] tracking-[0.18em] text-[#89734d]">STEP {step.number}</span><h3 className="mt-6 max-w-xs font-[family-name:var(--font-display)] text-3xl leading-tight">{step.title}</h3><p className="mt-3 max-w-sm text-sm leading-7 text-[#55564f]">{step.copy}</p></article>)}
          </div>
          <Link href="/auth/register" className="mt-8 inline-flex items-center gap-3 bg-[#171916] px-5 py-4 text-[10px] uppercase tracking-[0.16em] text-white hover:bg-[#89734d]">Start a made-to-measure order <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </section>

      <section className="bg-[#171916] px-6 py-20 text-white md:px-12 md:py-28 lg:px-16">
        <div className="mx-auto grid max-w-[1500px] items-center gap-12 lg:grid-cols-[1.05fr_.95fr] lg:gap-20"><div className="relative aspect-[5/4] overflow-hidden bg-[#30332e]"><Image src={products[1].image} alt="Explore the SALBA FITS collection" fill unoptimized className="object-cover" /></div><div className="max-w-xl lg:py-10"><p className="mb-5 text-[10px] uppercase tracking-[0.3em] text-[#d8c6a2]">A wardrobe that feels like you</p><h2 className="font-[family-name:var(--font-display)] text-5xl leading-[1.02] sm:text-6xl">Your style.<br /><em>Made personal.</em></h2><p className="mt-6 max-w-lg text-sm leading-7 text-white/65">Discover ready-to-wear pieces or start a made-to-measure order, thoughtfully shaped around your style, proportions and occasion.</p><Link href="/auth/register" className="mt-9 inline-flex items-center gap-3 border border-white/50 px-5 py-4 text-[10px] uppercase tracking-[0.16em] hover:bg-white hover:text-[#171916]">Start your order <ArrowRight className="h-4 w-4" /></Link></div></div>
      </section>

      <section className="px-6 py-20 md:px-12 md:py-24 lg:px-16">
        <div className="mx-auto grid max-w-[1500px] gap-12 lg:grid-cols-[.8fr_1.2fr] lg:gap-24">
          <div><p className="mb-3 text-[10px] uppercase tracking-[0.3em] text-[#89734d]">Good to know</p><h2 className="font-[family-name:var(--font-display)] text-5xl leading-[1.02] sm:text-6xl">A few helpful answers.</h2><p className="mt-5 max-w-sm text-sm leading-7 text-[#55564f]">Still have a question? We’re happy to help you find your way.</p><Link href="/contact" className="mt-6 inline-flex items-center gap-2 border-b border-[#171916]/35 pb-2 text-[10px] uppercase tracking-[0.16em] hover:border-[#89734d] hover:text-[#89734d]">Contact us <ArrowRight className="h-4 w-4" /></Link></div>
          <div className="border-t border-[#171916]/20">{faqs.map((faq) => <details key={faq.question} className="group border-b border-[#171916]/20"><summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 font-[family-name:var(--font-display)] text-2xl [&::-webkit-details-marker]:hidden"><span>{faq.question}</span><span className="text-xl text-[#89734d] transition group-open:rotate-45">+</span></summary><p className="max-w-2xl pb-6 pr-8 text-sm leading-7 text-[#55564f]">{faq.answer}</p></details>)}</div>
        </div>
      </section>

    </main>
    <SiteFooter />
    </>
  );
}
