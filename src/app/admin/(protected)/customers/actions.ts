"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import { createClient } from "@/lib/supabase/server";

export type CustomerFormState = { error: string | null };

const customerSchema = z.object({
  fullName: z.string().trim().min(2, "Enter the customer's full name.").max(120),
  email: z.union([z.literal(""), z.email()]).optional(),
  phone: z.string().trim().min(7, "Enter a valid phone number.").max(30),
});

export async function createCustomer(
  _previousState: CustomerFormState,
  formData: FormData,
): Promise<CustomerFormState> {
  await requireAdmin();
  const parsed = customerSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email") ?? "",
    phone: formData.get("phone"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the form fields." };
  }

  const supabase = await createClient();
  const { data: customerId, error } = await supabase.rpc("create_manual_customer", {
    p_full_name: parsed.data.fullName,
    p_email: parsed.data.email || null,
    p_phone: parsed.data.phone,
  });

  if (error || !customerId) {
    return {
      error: error?.message.includes("already exists")
        ? "A customer with this phone number already exists. Search for them before creating another record."
        : error?.message ?? "Could not create the customer record.",
    };
  }

  redirect(`/admin/customers/${customerId}`);
}

const customerContactSchema = z.object({
  customerId: z.uuid(),
  fullName: z.string().trim().min(2, "Enter the customer's full name.").max(120),
  email: z.union([z.literal(""), z.email()]).optional(),
  phone: z.string().trim().min(7, "Enter a valid phone number.").max(30),
});

export async function updateCustomerContact(
  _previousState: CustomerFormState,
  formData: FormData,
): Promise<CustomerFormState> {
  await requireAdmin();
  const parsed = customerContactSchema.safeParse({
    customerId: formData.get("customerId"),
    fullName: formData.get("fullName"),
    email: formData.get("email") ?? "",
    phone: formData.get("phone"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check customer details." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("update_customer_contact", {
    p_customer_id: parsed.data.customerId,
    p_full_name: parsed.data.fullName,
    p_email: parsed.data.email || null,
    p_phone: parsed.data.phone,
  });
  if (error) {
    return { error: `Could not update contact details: ${error.message}` };
  }

  revalidatePath("/admin/customers");
  revalidatePath(`/admin/customers/${parsed.data.customerId}`);
  redirect(`/admin/customers/${parsed.data.customerId}?saved=contact`);
}
