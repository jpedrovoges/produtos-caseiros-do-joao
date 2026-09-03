"use client";

import { useState } from "react";
import type { Customer } from "@/types/database";
import { updateCustomer, setCustomerActive, deleteCustomer } from "./actions";

export default function ClientesTable({
  customers,
  usedCustomerIds,
}: {
  customers: Customer[];
  usedCustomerIds: string[];
}) {
  const [list, setList] = useState(customers);
  const usedIds = new Set(usedCustomerIds);

  function handleDeleted(id: string) {
    setList((prev) => prev.filter((c) => c.id !== id));
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-brand-tanLight bg-white">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-brand-tanLight bg-brand-cream text-left text-brand-brown">
            <th className="px-3 py-2 font-medium">Nome</th>
            <th className="px-3 py-2 font-medium">Endereço</th>
            <th className="px-3 py-2 font-medium">Sem cobrança</th>
            <th className="px-3 py-2 font-medium">Ativo</th>
            <th className="px-3 py-2 font-medium"></th>
          </tr>
        </thead>
        <tbody>
          {list.map((customer) => (
            <Row
              key={customer.id}
              customer={customer}
              canDelete={!usedIds.has(customer.id)}
              onDeleted={handleDeleted}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Row({
  customer,
  canDelete,
  onDeleted,
}: {
  customer: Customer;
  canDelete: boolean;
  onDeleted: (id: string) => void;
}) {
  const [name, setName] = useState(customer.name);
  const [address, setAddress] = useState(customer.address || "");
  const [active, setActive] = useState(customer.active);
  const [free, setFree] = useState(customer.free);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  function commit() {
    updateCustomer(customer.id, {
      name,
      address: address || null,
    });
  }

  async function toggleActive() {
    const next = !active;
    setActive(next);
    await setCustomerActive(customer.id, next);
  }

  async function toggleFree() {
    const next = !free;
    setFree(next);
    await updateCustomer(customer.id, { free: next });
  }

  async function handleDelete() {
    if (!window.confirm(`Excluir o cliente "${customer.name}"? Essa ação não pode ser desfeita.`)) {
      return;
    }
    setDeleting(true);
    setError("");
    const result = await deleteCustomer(customer.id);
    if (result.ok) {
      onDeleted(customer.id);
    } else {
      setError(result.error || "Erro ao excluir.");
      setDeleting(false);
    }
  }

  const mapsUrl = address
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`
    : null;

  return (
    <tr className="border-b border-brand-tanLight/60 last:border-0">
      <td className="px-3 py-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          onBlur={commit}
          className="w-full min-w-[140px] rounded-md border border-transparent px-2 py-1 hover:border-brand-tanLight focus:border-brand-brown focus:outline-none"
        />
      </td>
      <td className="px-3 py-2">
        <div className="flex items-center gap-1.5">
          <input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            onBlur={commit}
            className="w-28 rounded-md border border-transparent px-2 py-1 hover:border-brand-tanLight focus:border-brand-brown focus:outline-none"
          />
          {mapsUrl && (
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="Abrir no Google Maps"
              className="flex shrink-0 items-center gap-1 rounded-full bg-brand-cream px-2 py-1 text-xs font-medium text-brand-brown hover:bg-brand-tanLight"
            >
              📍 Maps
            </a>
          )}
        </div>
      </td>
      <td className="px-3 py-2">
        <input
          type="checkbox"
          className="chk"
          checked={free}
          onChange={toggleFree}
          title="Aparece na quantidade total do dia, mas o valor fica sempre zero e não entra no relatório semanal"
        />
      </td>
      <td className="px-3 py-2">
        <input type="checkbox" className="chk" checked={active} onChange={toggleActive} />
      </td>
      <td className="px-3 py-2">
        {canDelete ? (
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            title="Excluir cliente (nunca teve pedido lançado)"
            className="rounded-full px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-100 disabled:opacity-50"
          >
            {deleting ? "Excluindo..." : "🗑 Excluir"}
          </button>
        ) : (
          <span
            title="Cliente já tem pedidos lançados e não pode ser excluído"
            className="text-xs text-brand-brown/30"
          >
            —
          </span>
        )}
        {error && <p className="mt-1 max-w-[160px] text-xs text-red-600">{error}</p>}
      </td>
    </tr>
  );
}
