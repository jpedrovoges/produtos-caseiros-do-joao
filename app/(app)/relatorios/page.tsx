import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { toISODate, getWeekDays, addDays, formatWeekRangeLabel } from "@/lib/utils";
import RelatorioView, { type ReportRow } from "./RelatorioView";

export default async function RelatoriosPage({
  searchParams,
}: {
  searchParams: Promise<{ dia?: string }>;
}) {
  const params = await searchParams;
  const dia = params.dia || toISODate(new Date());
  const weekDays = getWeekDays(dia);
  const weekStartISO = toISODate(weekDays[0]);
  const weekEndISO = toISODate(weekDays[weekDays.length - 1]);
  const supabase = await createClient();

  const [{ data: products }, { data: items }] = await Promise.all([
    supabase.from("products").select("*").eq("active", true).order("sort_order"),
    supabase
      .from("order_items")
      .select(
        "quantity, unit_price, type, product_id, orders!inner(order_date, customers(free))"
      )
      .gte("orders.order_date", weekStartISO)
      .lte("orders.order_date", weekEndISO),
  ]);

  const byProduct: Record<
    string,
    { qtdVendida: number; receitaBruta: number; qtdTroca: number; valorTroca: number }
  > = {};
  for (const p of products || []) {
    byProduct[p.id] = { qtdVendida: 0, receitaBruta: 0, qtdTroca: 0, valorTroca: 0 };
  }
  for (const item of items || []) {
    // Cliente "sem cobrança" não entra no relatório semanal (nem quantidade, nem valor).
    if ((item as any).orders?.customers?.free) continue;
    const bucket = byProduct[item.product_id];
    if (!bucket) continue;
    const valor = Number(item.quantity) * Number(item.unit_price);
    if (item.type === "troca") {
      bucket.qtdTroca += Number(item.quantity);
      bucket.valorTroca += valor;
    } else {
      bucket.qtdVendida += Number(item.quantity);
      bucket.receitaBruta += valor;
    }
  }

  const rows: ReportRow[] = (products || []).map((p) => {
    const bucket = byProduct[p.id];
    const qtdVendida = bucket?.qtdVendida ?? 0;
    const qtdTroca = bucket?.qtdTroca ?? 0;
    const custoUnit = Number(p.cost) || 0;
    const lucroUnit = Number(p.profit) || 0;
    return {
      productId: p.id,
      name: p.name,
      unit: p.unit,
      qtdVendida,
      // Receita já descontada do valor das trocas (troca é valor que não é recebido).
      receita: (bucket?.receitaBruta ?? 0) - (bucket?.valorTroca ?? 0),
      // A troca também foi produzida/comprada, então entra no custo a pagar.
      custo: (qtdVendida + qtdTroca) * custoUnit,
      // A troca não gera lucro e ainda consome o custo da unidade entregue.
      lucro: qtdVendida * lucroUnit - qtdTroca * custoUnit,
      qtdTroca,
    };
  });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-brand-brown">Relatório semanal de vendas</h1>
          <p className="text-sm text-brand-brown/60">Semana de {formatWeekRangeLabel(dia)}</p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={`/relatorios?dia=${addDays(weekStartISO, -7)}`}
            className="rounded-lg border border-brand-tanLight bg-white px-3 py-1.5 text-sm text-brand-brown hover:bg-brand-cream"
          >
            ← Semana anterior
          </Link>
          <Link
            href={`/relatorios?dia=${addDays(weekStartISO, 7)}`}
            className="rounded-lg border border-brand-tanLight bg-white px-3 py-1.5 text-sm text-brand-brown hover:bg-brand-cream"
          >
            Próxima semana →
          </Link>
        </div>
      </div>

      <RelatorioView rows={rows} weekLabel={formatWeekRangeLabel(dia)} />
    </div>
  );
}
