"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { addDays } from "@/lib/utils";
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
  revalidatePath("/vendas");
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
  revalidatePath("/vendas");
  revalidatePath("/relatorios");
  return { ok: true };
}

export async function removeCustomerFromDay(customerId: string, date: string) {
  const supabase = await createClient();

  // order_items são apagados em cascata (on delete cascade)
  const { error } = await supabase
    .from("orders")
    .delete()
    .eq("customer_id", customerId)
    .eq("order_date", date);

  if (error) throw error;

  revalidatePath("/pedidos");
  revalidatePath("/vendas");
  revalidatePath("/relatorios");
  return { ok: true };
}

export async function copyDayToNextWeek(date: string) {
  const supabase = await createClient();
  const nextDate = addDays(date, 7);

  const { data: orders } = await supabase
    .from("orders")
    .select("customer_id, order_items(product_id, quantity, type)")
    .eq("order_date", date);

  let copied = 0;
  for (const order of orders || []) {
    for (const item of (order as any).order_items || []) {
      if (item.type !== "venda" || Number(item.quantity) <= 0) continue;

      const orderId = await getOrCreateOrder(order.customer_id, nextDate);
      const { data: product } = await supabase
        .from("products")
        .select("price")
        .eq("id", item.product_id)
        .single();

      const { error } = await supabase.from("order_items").upsert(
        {
          order_id: orderId,
          product_id: item.product_id,
          quantity: item.quantity,
          unit_price: product?.price ?? 0,
          type: "venda",
        },
        { onConflict: "order_id,product_id,type" }
      );
      if (!error) copied++;
    }
  }

  revalidatePath("/pedidos");
  revalidatePath("/vendas");
  revalidatePath("/relatorios");
  return { copied, nextDate };
}
