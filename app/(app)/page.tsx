import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { toISODate, formatWeekRangeLabel } from "@/lib/utils";

export default async function DashboardPage() {
  const supabase = await createClient();
  const today = toISODate(new Date());

  const [{ count: customerCount }, { count: productCount }, { data: todayOrders }] =
    await Promise.all([
      supabase.from("customers").select("*", { count: "exact", head: true }).eq("active", true),
      supabase.from("products").select("*", { count: "exact", head: true }).eq("active", true),
      supabase
        .from("orders")
        .select("id, order_items(quantity, type)")
        .eq("order_date", today),
    ]);

  const itemCount = (todayOrders || []).reduce(
    (sum, o: any) => sum + (o.order_items?.length || 0),
    0
  );
  const trocaCount = (todayOrders || []).reduce(
    (sum, o: any) =>
      sum + (o.order_items?.filter((i: any) => i.type === "troca").length || 0),
    0
  );

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-brand-brown">Olá!</h1>
        <p className="text-brand-brown/70">Semana de {formatWeekRangeLabel(today)}</p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Card label="Pedidos hoje" value={todayOrders?.length ?? 0} />
        <Card label="Itens lançados hoje" value={itemCount} />
        <Card label="Trocas hoje" value={trocaCount} />
        <Card label="Clientes ativos" value={customerCount ?? 0} />
      </div>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/pedidos"
          className="rounded-xl bg-brand-brown px-5 py-3 font-medium text-white hover:bg-brand-brownDark"
        >
          Lançar pedidos de hoje
        </Link>
        <Link
          href="/relatorios"
          className="rounded-xl border border-brand-tanLight bg-white px-5 py-3 font-medium text-brand-brown hover:bg-brand-cream"
        >
          Ver relatório da semana
        </Link>
      </div>

      {(customerCount ?? 0) === 0 || (productCount ?? 0) === 0 ? (
        <p className="text-sm text-brand-brown/60">
          Dica: cadastre seus produtos e clientes nas telas <b>Produtos</b> e <b>Clientes</b> antes
          de lançar os pedidos.
        </p>
      ) : null}
    </div>
  );
}

function Card({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-brand-tanLight bg-white p-4">
      <p className="text-2xl font-semibold text-brand-brown">{value}</p>
      <p className="text-sm text-brand-brown/60">{label}</p>
    </div>
  );
}
