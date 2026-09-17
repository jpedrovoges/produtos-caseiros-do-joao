import { createClient } from "@/lib/supabase/server";
import type { Product } from "@/types/database";
import ProdutosTable from "./ProdutosTable";
import { createProduct } from "./actions";

export default async function ProdutosPage() {
  const supabase = await createClient();
  const { data: products } = await supabase.from("products").select("*").order("sort_order");

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-brand-brown">Produtos</h1>
        <p className="text-sm text-brand-brown/60">
          Cadastre os produtos com o preço de venda, o custo e o lucro por unidade. Esses valores
          alimentam o relatório semanal.
        </p>
      </div>

      <form
        action={createProduct}
        className="flex flex-col gap-2 rounded-xl border border-brand-tanLight bg-white p-4 sm:flex-row sm:flex-wrap sm:items-end"
      >
        <div className="flex-1">
          <label className="mb-1 block text-xs font-medium text-brand-brown">Nome</label>
          <input
            name="name"
            required
            className="w-full rounded-lg border border-brand-tanLight px-3 py-2 text-sm focus:border-brand-brown focus:outline-none"
          />
        </div>
        <div className="w-full sm:w-32">
          <label className="mb-1 block text-xs font-medium text-brand-brown">Unidade</label>
          <input
            name="unit"
            defaultValue="unidade"
            className="w-full rounded-lg border border-brand-tanLight px-3 py-2 text-sm focus:border-brand-brown focus:outline-none"
          />
        </div>
        <div className="w-full sm:w-28">
          <label className="mb-1 block text-xs font-medium text-brand-brown">Preço (R$)</label>
          <input
            type="number"
            name="price"
            step="0.01"
            min="0"
            defaultValue="0"
            className="w-full rounded-lg border border-brand-tanLight px-3 py-2 text-sm focus:border-brand-brown focus:outline-none"
          />
        </div>
        <div className="w-full sm:w-28">
          <label className="mb-1 block text-xs font-medium text-brand-brown">Custo (R$)</label>
          <input
            type="number"
            name="cost"
            step="0.01"
            min="0"
            defaultValue="0"
            className="w-full rounded-lg border border-brand-tanLight px-3 py-2 text-sm focus:border-brand-brown focus:outline-none"
          />
        </div>
        <div className="w-full sm:w-28">
          <label className="mb-1 block text-xs font-medium text-brand-brown">Lucro (R$)</label>
          <input
            type="number"
            name="profit"
            step="0.01"
            min="0"
            defaultValue="0"
            className="w-full rounded-lg border border-brand-tanLight px-3 py-2 text-sm focus:border-brand-brown focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="rounded-lg bg-brand-brown px-4 py-2 text-sm font-medium text-white hover:bg-brand-brownDark"
        >
          + Adicionar
        </button>
      </form>

      <ProdutosTable products={(products as Product[]) || []} />
    </div>
  );
}
