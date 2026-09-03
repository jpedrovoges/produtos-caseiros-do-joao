"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function createCustomer(formData: FormData) {
  const supabase = await createClient();
  const name = String(formData.get("name") || "").trim();
  const address = String(formData.get("address") || "").trim() || null;
  const free = formData.get("free") === "on";
  if (!name) return;

  await supabase.from("customers").insert({ name, address, free });
  revalidatePath("/clientes");
  revalidatePath("/pedidos");
}

export async function updateCustomer(
  id: string,
  fields: {
    name?: string;
    address?: string | null;
    free?: boolean;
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

export async function deleteCustomer(id: string): Promise<{ ok: boolean; error?: string }> {
  const supabase = await createClient();

  const { count } = await supabase
    .from("orders")
    .select("id", { count: "exact", head: true })
    .eq("customer_id", id);

  if (count) {
    return { ok: false, error: "Esse cliente já tem pedidos lançados e não pode ser excluído." };
  }

  const { error } = await supabase.from("customers").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };

  revalidatePath("/clientes");
  revalidatePath("/pedidos");
  return { ok: true };
}
