import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import {
  toISODate,
  getWeekDays,
  WEEKDAY_LABELS,
  formatDatePtBR,
  addDays,
  formatWeekRangeLabel,
} from "@/lib/utils";
import PedidosDiaGrid, { type CellState } from "./PedidosDiaGrid";
import type { Product, Customer } from "@/types/database";

export default async function PedidosPage({
  searchParams,
}: {
  searchParams: Promise<{ dia?: string }>;
}) {
  const params = await searchParams;
  const dia = params.dia || toISODate(new Date());
  const weekDays = getWeekDays(dia);
  const weekStartISO = toISODate(weekDays[0]);
  const supabase = await createClient();

  const [{ data: products }, { data: customers }, { data: orders }] = await Promise.all([
    supabase.from("products").select("*").eq("active", true).order("sort_order"),
    supabase.from("customers").select("*").eq("active", true).order("name"),
    supabase
      .from("orders")
      .select("id, customer_id, order_items(id, product_id, quantity, type, observacao)")
      .eq("order_date", dia),
  ]);

  const initialData: Record<string, Record<string, CellState>> = {};
  for (const order of orders || []) {
    const entry: Record<string, CellState> = {};
    for (const item of (order as any).order_items || []) {
      const cell = entry[item.product_id] || { quantity: 0, trocaQuantity: 0, observacao: "" };
      if (item.type === "troca") {
        cell.trocaQuantity = Number(item.quantity);
        if (item.observacao) cell.observacao = item.observacao;
      } else {
        cell.quantity = Number(item.quantity);
      }
      entry[item.product_id] = cell;
    }
    initialData[(order as any).customer_id] = entry;
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-brand-brown">Pedidos</h1>
          <p className="text-sm text-brand-brown/60">Semana de {formatWeekRangeLabel(dia)}</p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={`/pedidos?dia=${addDays(weekStartISO, -7)}`}
            className="rounded-lg border border-brand-tanLight bg-white px-3 py-1.5 text-sm text-brand-brown hover:bg-brand-cream"
          >
            ← Semana anterior
          </Link>
          <Link
            href={`/pedidos?dia=${addDays(weekStartISO, 7)}`}
            className="rounded-lg border border-brand-tanLight bg-white px-3 py-1.5 text-sm text-brand-brown hover:bg-brand-cream"
          >
            Próxima semana →
          </Link>
        </div>
      </div>

      <div className="flex gap-1 overflow-x-auto rounded-xl border border-brand-tanLight bg-white p-1">
        {weekDays.map((d, i) => {
          const iso = toISODate(d);
          const active = iso === dia;
          return (
            <Link
              key={iso}
              href={`/pedidos?dia=${iso}`}
              className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition ${
                active
                  ? "bg-brand-brown text-white"
                  : "text-brand-brown/70 hover:bg-brand-cream"
              }`}
            >
              {WEEKDAY_LABELS[i]} <span className="opacity-70">{formatDatePtBR(d)}</span>
            </Link>
          );
        })}
      </div>

      {(products?.length ?? 0) === 0 || (customers?.length ?? 0) === 0 ? (
        <p className="rounded-xl border border-brand-tanLight bg-white p-4 text-sm text-brand-brown/70">
          Cadastre pelo menos um produto e um cliente (nas telas <b>Produtos</b> e{" "}
          <b>Clientes</b>) para começar a lançar pedidos.
        </p>
      ) : (
        <PedidosDiaGrid
          key={dia}
          date={dia}
          products={products as Product[]}
          customers={customers as Customer[]}
          initialData={initialData}
        />
      )}
    </div>
  );
}
