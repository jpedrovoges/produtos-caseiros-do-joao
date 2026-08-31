"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { OrderItemType } from "@/types/database";

async function getOrCreateOrder(customerId: string, date: string): Promise<string> {
  const supabase = await createClient();

  const { data: existing } = await supabase
    .from("orders")
    .select("id")
    .eq("customer_id", customerId)
    .eq("order_date", date)
    .maybeSingle();

  if (existing) return existing.id as string;

  const { data: created, error } = await supabase
    .from("orders")
    .insert({ customer_id: customerId, order_date: date })
    .select("id")
    .single();

  if (error) throw error;
  return created.id as string;
}

export async function upsertItem(params: {
  customerId: string;
  date: string;
  productId: string;
  quantity: number;
  type: OrderItemType;
  observacao: string;
}) {
  const { customerId, date, productId, quantity, type, observacao } = params;
  const supabase = await createClient();
  const hasContent = quantity > 0 || observacao.trim().length > 0;

  if (!hasContent) {
    const { data: order } = await supabase
      .from("orders")
      .select("id")
      .eq("customer_id", customerId)
      .eq("order_date", date)
      .maybeSingle();

    if (order) {
      await supabase
        .from("order_items")
        .delete()
        .eq("order_id", order.id)
        .eq("product_id", productId)
        .eq("type", type);

      const { count } = await supabase
        .from("order_items")
        .select("*", { count: "exact", head: true })
        .eq("order_id", order.id);

      if (!count) {
        await supabase.from("orders").delete().eq("id", order.id);
      }
    }

    revalidatePath("/pedidos");
    revalidatePath("/relatorios");
    return { ok: true };
  }

  const orderId = await getOrCreateOrder(customerId, date);

  const { data: product } = await supabase
    .from("products")
    .select("price")
    .eq("id", productId)
    .single();

  const { error } = await supabase.from("order_items").upsert(
    {
      order_id: orderId,
      product_id: productId,
      quantity,
      unit_price: product?.price ?? 0,
      type,
      observacao: observacao || null,
    },
    { onConflict: "order_id,product_id,type" }
  );

  if (error) throw error;

  revalidatePath("/pedidos");
  revalidatePath("/relatorios");
  return { ok: true };
}
