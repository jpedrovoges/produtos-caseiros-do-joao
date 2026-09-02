import { createClient } from "@/lib/supabase/server";
import type { Customer } from "@/types/database";
import ClientesTable from "./ClientesTable";
import AddClienteForm from "./AddClienteForm";

export default async function ClientesPage() {
  const supabase = await createClient();
  const { data: customers } = await supabase.from("customers").select("*").order("name");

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

      <ClientesTable customers={(customers as Customer[]) || []} />
    </div>
  );
}
