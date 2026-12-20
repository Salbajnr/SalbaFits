import { getPublishedContent, contentString } from "@/lib/content/public";

export function ContactCopyFallback() {
  return <ContactDetails location="Jos, Nigeria" email="Contact details coming soon" phone="Contact details coming soon" instagram="" website="" />;
}

export async function ContactCopy() {
  const content = await getPublishedContent("contact");
  return (
    <ContactDetails
      location={contentString(content, "location", "Jos, Nigeria")}
      email={contentString(content, "email", "Contact details coming soon")}
      phone={contentString(content, "phone", "Contact details coming soon")}
      instagram={contentString(content, "instagram", "")}
      website={contentString(content, "website", "")}
    />
  );
}

function ContactDetails({
  location,
  email,
  phone,
  instagram,
  website,
}: {
  location: string;
  email: string;
  phone: string;
  instagram: string;
  website: string;
}) {
  const instagramUrl = safeExternalUrl(instagram);
  const websiteUrl = safeExternalUrl(website);
  return (
    <div className="mt-1 grid gap-x-8 border-t border-[#171916]/15 sm:grid-cols-2">
      <div className="border-b border-[#171916]/15 py-5"><p className="text-[8px] uppercase tracking-[0.18em] text-[#89734d]">Location</p><p className="mt-2 text-sm">{location}</p></div>
      <div className="border-b border-[#171916]/15 py-5"><p className="text-[8px] uppercase tracking-[0.18em] text-[#89734d]">Delivery</p><p className="mt-2 text-sm">Nigeria and worldwide</p></div>
      <div className="border-b border-[#171916]/15 py-5"><p className="text-[8px] uppercase tracking-[0.18em] text-[#89734d]">Email</p><p className="mt-2 break-words text-sm">{email}</p></div>
      <div className="border-b border-[#171916]/15 py-5"><p className="text-[8px] uppercase tracking-[0.18em] text-[#89734d]">Phone</p><p className="mt-2 text-sm">{phone}</p></div>
      {instagramUrl && <div className="border-b border-[#171916]/15 py-5"><p className="text-[8px] uppercase tracking-[0.18em] text-[#89734d]">Instagram</p><a href={instagramUrl} rel="noreferrer" target="_blank" className="mt-2 inline-block text-sm underline decoration-[#171916]/20 underline-offset-4">{instagram}</a></div>}
      {websiteUrl && <div className="border-b border-[#171916]/15 py-5"><p className="text-[8px] uppercase tracking-[0.18em] text-[#89734d]">Website</p><a href={websiteUrl} rel="noreferrer" target="_blank" className="mt-2 inline-block text-sm underline decoration-[#171916]/20 underline-offset-4">{website}</a></div>}
    </div>
  );
}

function safeExternalUrl(value: string) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}
