import { createClient } from "@/lib/supabase/server";
import type { Customer } from "@/types/database";
import ClientesTable from "./ClientesTable";
import AddClienteForm from "./AddClienteForm";

export default async function ClientesPage() {
  const supabase = await createClient();
  const [{ data: customers }, { data: orderRows }] = await Promise.all([
    supabase.from("customers").select("*").order("name"),
    supabase.from("orders").select("customer_id"),
  ]);
  const usedCustomerIds = Array.from(
    new Set((orderRows || []).map((o) => o.customer_id as string))
  );

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-brand-brown">Clientes</h1>
        <p className="text-sm text-brand-brown/60">
          Lista em ordem alfabética. Quando o endereço estiver preenchido, aparece um link para
          abrir no Google Maps.
        </p>
      </div>

      <AddClienteForm />

      <ClientesTable customers={(customers as Customer[]) || []} usedCustomerIds={usedCustomerIds} />
    </div>
  );
}
