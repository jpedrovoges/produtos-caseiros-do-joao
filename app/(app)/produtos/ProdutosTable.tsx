"use client";

import { useState } from "react";
import type { Product } from "@/types/database";
import { updateProduct, setProductActive } from "./actions";

function sanitizePrice(value: string) {
  return value.replace(/[^0-9.,]/g, "");
}

function parsePrice(value: string) {
  return Number(value.replace(",", ".")) || 0;
}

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
  const [priceStatus, setPriceStatus] = useState<"idle" | "saving" | "saved" | "erro">("idle");

  function commit() {
    updateProduct(product.id, { name, unit });
  }

  async function confirmPrice() {
    setPriceStatus("saving");
    try {
      await updateProduct(product.id, { price: parsePrice(price) });
      setPriceStatus("saved");
    } catch {
      setPriceStatus("erro");
    }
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
        <div className="flex items-center gap-2">
          <input
            type="text"
            inputMode="decimal"
            pattern="[0-9]*[.,]?[0-9]*"
            value={price}
            onChange={(e) => {
              setPrice(sanitizePrice(e.target.value));
              setPriceStatus("idle");
            }}
            className="w-20 rounded-md border border-brand-tanLight px-2 py-1 focus:border-brand-brown focus:outline-none"
          />
          <button
            type="button"
            onClick={confirmPrice}
            title="Confirmar preço"
            className={`flex h-7 w-7 items-center justify-center rounded-full text-sm transition ${
              priceStatus === "saved"
                ? "bg-emerald-600 text-white"
                : priceStatus === "erro"
                  ? "bg-red-500 text-white"
                  : "bg-brand-cream text-brand-brown hover:bg-brand-tanLight"
            }`}
          >
            {priceStatus === "saving" ? "…" : "✔"}
          </button>
        </div>
      </td>
      <td className="px-3 py-2">
        <input type="checkbox" className="chk" checked={active} onChange={toggleActive} />
      </td>
    </tr>
  );
}
