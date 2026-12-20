import { getPublishedContent, contentString } from "@/lib/content/public";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function HomepageCopyFallback() {
  return (
    <HeroCopy
      headline="Dress with purpose. Made for you."
      subheading="Contemporary Nigerian fashion shaped by your style, proportions and occasion. Explore ready-to-wear pieces or begin a made-to-measure order."
      ctaText="Explore collections"
    />
  );
}

export async function HomepageCopy() {
  const content = await getPublishedContent("home");
  return (
    <HeroCopy
      headline={contentString(content, "headline", "Dress with purpose. Made for you.")}
      subheading={contentString(content, "subheading", "Contemporary Nigerian fashion shaped by your style, proportions and occasion. Explore ready-to-wear pieces or begin a made-to-measure order.")}
      ctaText={contentString(content, "ctaText", "Explore collections")}
    />
  );
}

function HeroCopy({
  headline,
  subheading,
  ctaText,
}: {
  headline: string;
  subheading: string;
  ctaText: string;
}) {
  const [first, ...rest] = headline.split("\n");
  return (
    <>
      <h1 className="max-w-3xl font-[family-name:var(--font-display)] text-6xl leading-[0.92] sm:text-7xl lg:text-[104px]">
        {first}
        {rest.length > 0 && <span className="block italic text-[#e1d3b7]">{rest.join(" ")}</span>}
      </h1>
      <p className="mt-7 max-w-lg text-sm leading-7 text-white/80 sm:text-base">{subheading}</p>
      <div className="mt-9 flex flex-col gap-3 sm:flex-row">
        <Link href="/collections" className="inline-flex h-12 items-center justify-center gap-2 bg-[#f7f5f0] px-6 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#171916] hover:bg-[#e1d3b7]">
          {ctaText} <ArrowRight className="h-4 w-4" />
        </Link>
        <Link href="/auth/register" className="inline-flex h-12 items-center justify-center border border-white/55 px-6 text-[10px] font-semibold uppercase tracking-[0.16em] hover:bg-white hover:text-[#171916]">
          Start an order
        </Link>
      </div>
    </>
  );
}
