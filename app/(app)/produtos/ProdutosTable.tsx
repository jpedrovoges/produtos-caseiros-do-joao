"use client";

import { useState } from "react";
import type { Product } from "@/types/database";
import { updateProduct, setProductActive } from "./actions";

export default function ProdutosTable({ products }: { products: Product[] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-brand-tanLight bg-white">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-brand-tanLight bg-brand-cream text-left text-brand-brown">
            <th className="px-3 py-2 font-medium">Nome</th>
            <th className="px-3 py-2 font-medium">Unidade</th>
            <th className="px-3 py-2 font-medium">Preço (R$)</th>
            <th className="px-3 py-2 font-medium">Ativo</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <Row key={product.id} product={product} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Row({ product }: { product: Product }) {
  const [name, setName] = useState(product.name);
  const [unit, setUnit] = useState(product.unit);
  const [price, setPrice] = useState(String(product.price));
  const [active, setActive] = useState(product.active);

  function commit() {
    updateProduct(product.id, { name, unit, price: Number(price) || 0 });
  }

  async function toggleActive() {
    const next = !active;
    setActive(next);
    await setProductActive(product.id, next);
  }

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
        <input
          value={unit}
          onChange={(e) => setUnit(e.target.value)}
          onBlur={commit}
          className="w-24 rounded-md border border-transparent px-2 py-1 hover:border-brand-tanLight focus:border-brand-brown focus:outline-none"
        />
      </td>
      <td className="px-3 py-2">
        <input
          type="number"
          step="0.01"
          min="0"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          onBlur={commit}
          className="w-24 rounded-md border border-transparent px-2 py-1 hover:border-brand-tanLight focus:border-brand-brown focus:outline-none"
        />
      </td>
      <td className="px-3 py-2">
        <input type="checkbox" className="chk" checked={active} onChange={toggleActive} />
      </td>
    </tr>
  );
}
