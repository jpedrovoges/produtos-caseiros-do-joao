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
            <th className="px-3 py-2 font-medium">Custo (R$)</th>
            <th className="px-3 py-2 font-medium">Lucro (R$)</th>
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

/** Campo de dinheiro com botão de confirmar — usado em Preço, Custo e Lucro. */
function MoneyCell({
  initial,
  title,
  onConfirm,
}: {
  initial: number;
  title: string;
  onConfirm: (value: number) => Promise<unknown>;
}) {
  const [value, setValue] = useState(String(initial));
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "erro">("idle");

  async function confirm() {
    setStatus("saving");
    try {
      await onConfirm(parsePrice(value));
      setStatus("saved");
    } catch {
      setStatus("erro");
    }
  }

  return (
    <div className="flex items-center gap-2">
      <input
        type="text"
        inputMode="decimal"
        pattern="[0-9]*[.,]?[0-9]*"
        value={value}
        onChange={(e) => {
          setValue(sanitizePrice(e.target.value));
          setStatus("idle");
        }}
        className="w-20 rounded-md border border-brand-tanLight px-2 py-1 focus:border-brand-brown focus:outline-none"
      />
      <button
        type="button"
        onClick={confirm}
        title={title}
        className={`flex h-7 w-7 items-center justify-center rounded-full text-sm transition ${
          status === "saved"
            ? "bg-emerald-600 text-white"
            : status === "erro"
              ? "bg-red-500 text-white"
              : "bg-brand-cream text-brand-brown hover:bg-brand-tanLight"
        }`}
      >
        {status === "saving" ? "…" : "✔"}
      </button>
    </div>
  );
}

function Row({ product }: { product: Product }) {
  const [name, setName] = useState(product.name);
  const [unit, setUnit] = useState(product.unit);
  const [active, setActive] = useState(product.active);

  function commit() {
    updateProduct(product.id, { name, unit });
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
        <MoneyCell
          initial={product.price}
          title="Confirmar preço de venda"
          onConfirm={(price) => updateProduct(product.id, { price })}
        />
      </td>
      <td className="px-3 py-2">
        <MoneyCell
          initial={product.cost}
          title="Confirmar custo"
          onConfirm={(cost) => updateProduct(product.id, { cost })}
        />
      </td>
      <td className="px-3 py-2">
        <MoneyCell
          initial={product.profit}
          title="Confirmar lucro"
          onConfirm={(profit) => updateProduct(product.id, { profit })}
        />
      </td>
      <td className="px-3 py-2">
        <input type="checkbox" className="chk" checked={active} onChange={toggleActive} />
      </td>
    </tr>
  );
}
