import "server-only";

import { io } from "next/cache";
import { getSupabaseEnvironment } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export async function getPublishedContent(contentKey: string) {
  await io();
  if (!getSupabaseEnvironment()) {
    return null;
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("site_content")
    .select("content")
    .eq("content_key", contentKey)
    .eq("published", true)
    .maybeSingle();
  if (error) {
    throw new Error(`Could not load published ${contentKey} content: ${error.message}`);
  }

  if (!data?.content || typeof data.content !== "object" || Array.isArray(data.content)) {
    return null;
  }
  return data.content as Record<string, unknown>;
}

export function contentString(
  content: Record<string, unknown> | null,
  key: string,
  fallback: string,
) {
  const value = content?.[key];
  return typeof value === "string" && value.trim() ? value : fallback;
}
