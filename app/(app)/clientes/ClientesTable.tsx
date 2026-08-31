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
            <th className="px-3 py-2 font-medium">Ordem</th>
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
  const [sortOrder, setSortOrder] = useState(String(customer.sort_order));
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
      sort_order: Number(sortOrder) || 0,
    });
  }

  async function toggleActive() {
    const next = !active;
    setActive(next);
    await setCustomerActive(customer.id, next);
  }

  const inputClass =
    "w-full min-w-[90px] rounded-md border border-transparent px-2 py-1 hover:border-brand-tanLight focus:border-brand-brown focus:outline-none";

  return (
    <tr className="border-b border-brand-tanLight/60 last:border-0">
      <td className="px-3 py-2">
        <input
          type="number"
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
          onBlur={commit}
          className={`${inputClass} w-16`}
        />
      </td>
      <td className="px-3 py-2">
        <input value={name} onChange={(e) => setName(e.target.value)} onBlur={commit} className={inputClass} />
      </td>
      <td className="px-3 py-2">
        <input value={phone} onChange={(e) => setPhone(e.target.value)} onBlur={commit} className={inputClass} />
      </td>
      <td className="px-3 py-2">
        <input
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          onBlur={commit}
          className={inputClass}
        />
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
        <input type="checkbox" checked={active} onChange={toggleActive} />
      </td>
    </tr>
  );
}
