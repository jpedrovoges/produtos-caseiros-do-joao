"use client";

import { useState } from "react";
import type { Customer } from "@/types/database";
import { updateCustomer, setCustomerActive } from "./actions";

export default function ClientesTable({ customers }: { customers: Customer[] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-brand-tanLight bg-white">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-brand-tanLight bg-brand-cream text-left text-brand-brown">
            <th className="px-3 py-2 font-medium">Nome</th>
            <th className="px-3 py-2 font-medium">Telefone</th>
            <th className="px-3 py-2 font-medium">Endereço</th>
            <th className="px-3 py-2 font-medium">Bairro</th>
            <th className="px-3 py-2 font-medium">Ativo</th>
          </tr>
        </thead>
        <tbody>
          {customers.map((customer) => (
            <Row key={customer.id} customer={customer} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Row({ customer }: { customer: Customer }) {
  const [name, setName] = useState(customer.name);
  const [phone, setPhone] = useState(customer.phone || "");
  const [address, setAddress] = useState(customer.address || "");
  const [neighborhood, setNeighborhood] = useState(customer.neighborhood || "");
  const [active, setActive] = useState(customer.active);

  function commit() {
    updateCustomer(customer.id, {
      name,
      phone: phone || null,
      address: address || null,
      neighborhood: neighborhood || null,
    });
  }

  async function toggleActive() {
    const next = !active;
    setActive(next);
    await setCustomerActive(customer.id, next);
  }

  const inputClass =
    "w-full min-w-[90px] rounded-md border border-transparent px-2 py-1 hover:border-brand-tanLight focus:border-brand-brown focus:outline-none";

  const mapsQuery = [address, neighborhood].filter(Boolean).join(", ");
  const mapsUrl = mapsQuery
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapsQuery)}`
    : null;

  return (
    <tr className="border-b border-brand-tanLight/60 last:border-0">
      <td className="px-3 py-2">
        <input value={name} onChange={(e) => setName(e.target.value)} onBlur={commit} className={inputClass} />
      </td>
      <td className="px-3 py-2">
        <input value={phone} onChange={(e) => setPhone(e.target.value)} onBlur={commit} className={inputClass} />
      </td>
      <td className="px-3 py-2">
        <div className="flex items-center gap-1.5">
          <input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            onBlur={commit}
            className={inputClass}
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
          value={neighborhood}
          onChange={(e) => setNeighborhood(e.target.value)}
          onBlur={commit}
          className={inputClass}
        />
      </td>
      <td className="px-3 py-2">
        <input type="checkbox" className="chk" checked={active} onChange={toggleActive} />
      </td>
    </tr>
  );
}
