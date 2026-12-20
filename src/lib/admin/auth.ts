import "server-only";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnvironment } from "@/lib/supabase/env";

export async function requireAdmin() {
  if (!getSupabaseEnvironment()) {
    redirect("/admin/login?error=setup");
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/admin/login");
  }

  const { data: isAdmin, error: roleError } =
    await supabase.rpc("is_owner_admin");

  if (roleError) {
    throw new Error(
      `Could not verify administrator access. Apply the admin security migration. ${roleError.message}`,
    );
  }
  if (!isAdmin) {
    redirect("/admin/login");
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("auth_user_id", user.id)
    .maybeSingle();

  if (profileError) {
    throw new Error(`Could not load administrator profile: ${profileError.message}`);
  }

  return {
    id: user.id,
    email: user.email ?? "",
    name: profile?.full_name ?? user.email ?? "Administrator",
  };
}
