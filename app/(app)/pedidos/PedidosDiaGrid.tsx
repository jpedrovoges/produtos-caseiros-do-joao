"use client";

import { useState } from "react";
import { upsertItem } from "./actions";
import type { Product, Customer, OrderItemType } from "@/types/database";

export interface CellState {
  quantity: number;
  type: OrderItemType;
  observacao: string;
}

type Status = "idle" | "saving" | "saved" | "erro";

const EMPTY_CELL: CellState = { quantity: 0, type: "venda", observacao: "" };

function cellKey(customerId: string, productId: string) {
  return `${customerId}:${productId}`;
}

export default function PedidosDiaGrid({
  date,
  products,
  customers,
  initialData,
}: {
  date: string;
  products: Product[];
  customers: Customer[];
  initialData: Record<string, Record<string, CellState>>;
}) {
  const [cells, setCells] = useState<Record<string, CellState>>(() => {
    const flat: Record<string, CellState> = {};
    for (const customerId of Object.keys(initialData)) {
      for (const productId of Object.keys(initialData[customerId])) {
        flat[cellKey(customerId, productId)] = initialData[customerId][productId];
      }
    }
    return flat;
  });
  const [status, setStatus] = useState<Record<string, Status>>({});
  const [openNote, setOpenNote] = useState<string | null>(null);

  function getCell(customerId: string, productId: string): CellState {
    return cells[cellKey(customerId, productId)] || EMPTY_CELL;
  }

  async function save(customerId: string, productId: string, cell: CellState) {
    const key = cellKey(customerId, productId);
    setStatus((prev) => ({ ...prev, [key]: "saving" }));
    try {
      await upsertItem({
        customerId,
        date,
        productId,
        quantity: cell.quantity,
        type: cell.type,
        observacao: cell.observacao,
      });
      setStatus((prev) => ({ ...prev, [key]: "saved" }));
    } catch {
      setStatus((prev) => ({ ...prev, [key]: "erro" }));
    }
  }

  function updateQuantity(customerId: string, productId: string, quantity: number) {
    const key = cellKey(customerId, productId);
    setCells((prev) => ({ ...prev, [key]: { ...(prev[key] || EMPTY_CELL), quantity } }));
  }

  function updateObservacao(customerId: string, productId: string, observacao: string) {
    const key = cellKey(customerId, productId);
    setCells((prev) => ({ ...prev, [key]: { ...(prev[key] || EMPTY_CELL), observacao } }));
  }

  function commit(customerId: string, productId: string) {
    const key = cellKey(customerId, productId);
    const cell = cells[key] || EMPTY_CELL;
    save(customerId, productId, cell);
  }

  function toggleTroca(customerId: string, productId: string) {
    const key = cellKey(customerId, productId);
    setCells((prev) => {
      const current = prev[key] || EMPTY_CELL;
      const updated: CellState = {
        ...current,
        type: current.type === "troca" ? "venda" : "troca",
      };
      save(customerId, productId, updated);
      return { ...prev, [key]: updated };
    });
    setOpenNote((prev) => (prev === key ? prev : key));
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-brand-tanLight bg-white">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-brand-tanLight bg-brand-cream">
            <th className="sticky left-0 z-10 bg-brand-cream px-3 py-2 text-left font-medium text-brand-brown">
              Cliente
            </th>
            {products.map((p) => (
              <th key={p.id} className="min-w-[120px] px-2 py-2 text-center font-medium text-brand-brown">
                {p.name}
                <div className="text-xs font-normal text-brand-brown/50">{p.unit}</div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {customers.map((customer) => (
            <tr key={customer.id} className="border-b border-brand-tanLight/60 last:border-0">
              <td className="sticky left-0 z-10 whitespace-nowrap bg-white px-3 py-2 font-medium text-brand-brown">
                {customer.name}
              </td>
              {products.map((product) => {
                const cell = getCell(customer.id, product.id);
                const key = cellKey(customer.id, product.id);
                const st = status[key] || "idle";
                const isTroca = cell.type === "troca";
                const showNote = openNote === key || cell.observacao.length > 0;
                return (
                  <td key={product.id} className="px-2 py-2 align-top">
                    <div className="flex flex-col items-center gap-1">
                      <div className="relative">
                        <input
                          type="number"
                          min={0}
                          step="1"
                          value={cell.quantity || ""}
                          onChange={(e) =>
                            updateQuantity(customer.id, product.id, Number(e.target.value) || 0)
                          }
                          onBlur={() => commit(customer.id, product.id)}
                          className={`w-16 rounded-md border px-2 py-1 text-center focus:outline-none ${
                            isTroca
                              ? "border-amber-400 bg-amber-50"
                              : "border-brand-tanLight focus:border-brand-brown"
                          }`}
                        />
                        {st === "saving" && (
                          <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-brand-tan" />
                        )}
                        {st === "erro" && (
                          <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-red-500" />
                        )}
                      </div>
                      <label className="flex items-center gap-1 text-xs text-brand-brown/70">
                        <input
                          type="checkbox"
                          checked={isTroca}
                          onChange={() => toggleTroca(customer.id, product.id)}
                        />
                        troca
                      </label>
                      {showNote && (
                        <input
                          type="text"
                          placeholder="obs. da troca"
                          value={cell.observacao}
                          onChange={(e) =>
                            updateObservacao(customer.id, product.id, e.target.value)
                          }
                          onBlur={() => commit(customer.id, product.id)}
                          className="w-28 rounded-md border border-brand-tanLight px-1.5 py-1 text-xs focus:border-brand-brown focus:outline-none"
                        />
                      )}
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
