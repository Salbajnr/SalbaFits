import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin/auth";
import { createClient } from "@/lib/supabase/server";
import { ContentSectionForm } from "./content-section-form";

export const metadata: Metadata = { title: "Brand Content" };

const sections = [
  { key: "home", title: "Homepage", fields: [{ key: "headline", label: "Headline" }, { key: "subheading", label: "Subheading", multiline: true }, { key: "ctaText", label: "Call-to-action label" }] },
  { key: "about", title: "About the brand", fields: [{ key: "heading", label: "Heading" }, { key: "body", label: "Brand story", multiline: true }] },
  { key: "contact", title: "Contact details", fields: [{ key: "email", label: "Email" }, { key: "phone", label: "Phone" }, { key: "location", label: "Location" }, { key: "instagram", label: "Instagram URL" }, { key: "website", label: "Website URL" }] },
  { key: "social", title: "Social links", fields: [{ key: "instagram", label: "Instagram URL" }, { key: "facebook", label: "Facebook URL" }, { key: "tiktok", label: "TikTok URL" }] },
] as const;

export default async function ContentPage() {
  await requireAdmin();
  const supabase = await createClient();
  const { data: contentRows, error } = await supabase.from("site_content").select("content_key,content,published");
  if (error) throw new Error(`Could not load brand content: ${error.message}`);
  const contentMap = new Map((contentRows ?? []).map((row) => [row.content_key, row]));

  return (
    <main className="mx-auto max-w-5xl space-y-6 p-5 sm:p-8 lg:p-10">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#8a6637]">Public website</p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-5xl">Brand content</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[#101722]/60">Save approved text and contact links here. Publishing stores the content for public use; existing pages still need to be wired to consume these records.</p>
      </div>
      {sections.map((section) => {
        const row = contentMap.get(section.key);
        const values = row?.content && typeof row.content === "object" ? row.content as Record<string, string> : {};
        return (
          <ContentSectionForm
            key={section.key}
            contentKey={section.key}
            title={section.title}
            fields={[...section.fields]}
            values={values}
            published={row?.published ?? false}
          />
        );
      })}
    </main>
  );
}
