"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type AdminLoginState = { error: string | null };

const credentialsSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
});

export async function signInAdmin(
  _previousState: AdminLoginState,
  formData: FormData,
): Promise<AdminLoginState> {
  const credentials = credentialsSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!credentials.success) {
    return { error: "Enter a valid email address and password." };
  }

  let supabase;
  try {
    supabase = await createClient();
  } catch (error) {
    return {
      error:
        error instanceof Error
          ? error.message
          : "Supabase configuration is unavailable.",
    };
  }

  const { error: signInError } = await supabase.auth.signInWithPassword({
    email: credentials.data.email,
    password: credentials.data.password,
  });

  if (signInError) {
    return { error: "Unable to sign in with those credentials." };
  }

  const { data: isAdmin, error: roleError } =
    await supabase.rpc("is_owner_admin");

  if (roleError || !isAdmin) {
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) {
      throw new Error(`Could not end unauthorized admin session: ${signOutError.message}`);
    }

    return {
      error: roleError
        ? "Administrator access could not be verified. Apply the latest Supabase migration."
        : "This account does not have administrator access.",
    };
  }

  redirect("/admin");
}
