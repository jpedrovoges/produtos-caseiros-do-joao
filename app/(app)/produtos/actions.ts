"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function createProduct(formData: FormData) {
  const supabase = await createClient();
  const name = String(formData.get("name") || "").trim();
  const unit = String(formData.get("unit") || "unidade").trim() || "unidade";
  const price = Number(formData.get("price") || 0);
  const cost = Number(formData.get("cost") || 0);
  const profit = Number(formData.get("profit") || 0);
  if (!name) return;

  const { data: maxRow } = await supabase
    .from("products")
    .select("sort_order")
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();
  const nextOrder = (maxRow?.sort_order ?? 0) + 1;

  await supabase.from("products").insert({ name, unit, price, cost, profit, sort_order: nextOrder });
  revalidatePath("/produtos");
  revalidatePath("/pedidos");
}

export async function updateProduct(
  id: string,
  fields: { name?: string; unit?: string; price?: number; cost?: number; profit?: number },
) {
  const supabase = await createClient();
  const { error } = await supabase.from("products").update(fields).eq("id", id);
  if (error) throw error;
  revalidatePath("/produtos");
  revalidatePath("/pedidos");
  revalidatePath("/relatorios");
}

export async function setProductActive(id: string, active: boolean) {
  const supabase = await createClient();
  await supabase.from("products").update({ active }).eq("id", id);
  revalidatePath("/produtos");
  revalidatePath("/pedidos");
}
