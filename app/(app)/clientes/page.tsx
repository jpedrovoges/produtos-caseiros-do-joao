import { createClient } from "@/lib/supabase/server";
import type { Customer } from "@/types/database";
import ClientesTable from "./ClientesTable";
import { createCustomer } from "./actions";

export default async function ClientesPage() {
  const supabase = await createClient();
  const { data: customers } = await supabase.from("customers").select("*").order("sort_order");

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-brand-brown">Clientes</h1>
        <p className="text-sm text-brand-brown/60">
          A ordem aqui é a ordem da rota de entrega. O endereço fica pronto para quando o mapa de
          rotas for adicionado.
        </p>
      </div>

      <form
        action={createCustomer}
        className="flex flex-col gap-2 rounded-xl border border-brand-tanLight bg-white p-4 sm:flex-row sm:items-end sm:flex-wrap"
      >
        <div className="flex-1 basis-40">
          <label className="mb-1 block text-xs font-medium text-brand-brown">Nome</label>
          <input
            name="name"
            required
            className="w-full rounded-lg border border-brand-tanLight px-3 py-2 text-sm focus:border-brand-brown focus:outline-none"
          />
        </div>
        <div className="flex-1 basis-32">
          <label className="mb-1 block text-xs font-medium text-brand-brown">Telefone</label>
          <input
            name="phone"
            className="w-full rounded-lg border border-brand-tanLight px-3 py-2 text-sm focus:border-brand-brown focus:outline-none"
          />
        </div>
        <div className="flex-1 basis-48">
          <label className="mb-1 block text-xs font-medium text-brand-brown">Endereço</label>
          <input
            name="address"
            className="w-full rounded-lg border border-brand-tanLight px-3 py-2 text-sm focus:border-brand-brown focus:outline-none"
          />
        </div>
        <div className="flex-1 basis-32">
          <label className="mb-1 block text-xs font-medium text-brand-brown">Bairro</label>
          <input
            name="neighborhood"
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

      <ClientesTable customers={(customers as Customer[]) || []} />
    </div>
  );
}
