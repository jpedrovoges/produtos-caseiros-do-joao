"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function createCustomer(formData: FormData) {
  const supabase = await createClient();
  const name = String(formData.get("name") || "").trim();
  const phone = String(formData.get("phone") || "").trim() || null;
  const address = String(formData.get("address") || "").trim() || null;
  const neighborhood = String(formData.get("neighborhood") || "").trim() || null;
  if (!name) return;

  const { data: maxRow } = await supabase
    .from("customers")
    .select("sort_order")
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();
  const nextOrder = (maxRow?.sort_order ?? 0) + 1;

  await supabase
    .from("customers")
    .insert({ name, phone, address, neighborhood, sort_order: nextOrder });
  revalidatePath("/clientes");
  revalidatePath("/pedidos");
}

export async function updateCustomer(
  id: string,
  fields: {
    name?: string;
    phone?: string | null;
    address?: string | null;
    neighborhood?: string | null;
    sort_order?: number;
  }
) {
  const supabase = await createClient();
  await supabase.from("customers").update(fields).eq("id", id);
  revalidatePath("/clientes");
  revalidatePath("/pedidos");
}

export async function setCustomerActive(id: string, active: boolean) {
  const supabase = await createClient();
  await supabase.from("customers").update({ active }).eq("id", id);
  revalidatePath("/clientes");
  revalidatePath("/pedidos");
}
