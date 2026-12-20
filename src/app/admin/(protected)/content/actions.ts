"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin/auth";
import { createClient } from "@/lib/supabase/server";

export type ContentActionState = { error: string | null };

const contentFields: Record<string, string[]> = {
  home: ["headline", "subheading", "ctaText"],
  about: ["heading", "body"],
  contact: ["email", "phone", "location", "instagram", "website"],
  social: ["instagram", "facebook", "tiktok"],
};

export async function saveSiteContent(
  _previousState: ContentActionState,
  formData: FormData,
): Promise<ContentActionState> {
  await requireAdmin();
  const parsed = z.object({
    contentKey: z.enum(["home", "about", "contact", "social"]),
    published: z.boolean(),
  }).safeParse({
    contentKey: formData.get("contentKey"),
    published: formData.get("published") === "on",
  });
  if (!parsed.success) return { error: "Unsupported content section." };

  const content: Record<string, string> = {};
  for (const field of contentFields[parsed.data.contentKey]) {
    const value = formData.get(`field_${field}`);
    if (typeof value !== "string" || value.length > 2000) {
      return { error: `Invalid value for ${field}.` };
    }
    content[field] = value.trim();
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("save_site_content", {
    p_content_key: parsed.data.contentKey,
    p_content: content,
    p_published: parsed.data.published,
  });
  if (error) return { error: `Could not save brand content: ${error.message}` };

  revalidatePath("/admin/content");
  revalidatePath("/");
  revalidatePath("/about");
  revalidatePath("/contact");
  redirect("/admin/content?saved=1");
}
