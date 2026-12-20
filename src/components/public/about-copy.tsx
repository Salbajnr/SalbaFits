import { getPublishedContent, contentString } from "@/lib/content/public";

export function AboutCopyFallback() {
  return <AboutContent heading="Fashion shaped in Jos, for wherever life takes you." body="We are developing the complete brand story for this platform. Our interim design principle is simple: expressive Nigerian style, precise craftsmanship and a considered fit for every customer.\n\nEvery made-to-measure order will be handled with attention to detail, clear communication and secure measurement records." />;
}

export async function AboutCopy() {
  const content = await getPublishedContent("about");
  return (
    <AboutContent
      heading={contentString(content, "heading", "Fashion shaped in Jos, for wherever life takes you.")}
      body={contentString(content, "body", "We are developing the complete brand story for this platform. Our interim design principle is simple: expressive Nigerian style, precise craftsmanship and a considered fit for every customer.\n\nEvery made-to-measure order will be handled with attention to detail, clear communication and secure measurement records.")}
    />
  );
}

function AboutContent({ heading, body }: { heading: string; body: string }) {
  return (
    <>
      <h1 className="mt-5 max-w-3xl font-[family-name:var(--font-display)] text-6xl leading-none">{heading}</h1>
      <div className="mt-10 max-w-2xl space-y-5 text-lg leading-8 text-[#101722]/70">
        {body.split(/\n{2,}/).map((paragraph, index) => <p key={index}>{paragraph}</p>)}
      </div>
    </>
  );
}
