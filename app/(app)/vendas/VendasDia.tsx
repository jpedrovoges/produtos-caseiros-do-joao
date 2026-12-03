"use client";

import { useEffect, useRef, useState } from "react";
import { upsertItem } from "../pedidos/actions";
import { formatBRL } from "@/lib/utils";
import type { CellState } from "../pedidos/PedidosDiaGrid";
import type { Product, Customer, OrderItemType } from "@/types/database";

type Status = "saving" | "saved" | "erro";

const EMPTY_CELL: CellState = { quantity: 0, trocaQuantity: 0 };
const SAVE_DELAY_MS = 700;

function cellKey(customerId: string, productId: string) {
  return `${customerId}:${productId}`;
}

function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
}

export default function VendasDia({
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
  const [search, setSearch] = useState("");
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  // Ao sair da página, salva na hora o que ainda estava aguardando
  const pending = useRef<Record<string, () => void>>({});
  useEffect(() => {
    const t = timers.current;
    const p = pending.current;
    return () => {
      for (const key of Object.keys(t)) {
        clearTimeout(t[key]);
        p[key]?.();
      }
    };
  }, []);

  const term = normalize(search);
  const filtered = term
    ? customers.filter((c) => normalize(c.name).includes(term))
    : customers;

  function getCell(customerId: string, productId: string): CellState {
    return cells[cellKey(customerId, productId)] || EMPTY_CELL;
  }

  function customerTotal(customer: Customer) {
    if (customer.free) return 0;
    return products.reduce((sum, p) => {
      const cell = getCell(customer.id, p.id);
      return sum + (cell.quantity - cell.trocaQuantity) * p.price;
    }, 0);
  }

  function customerStatus(customerId: string): Status | null {
    let result: Status | null = null;
    for (const p of products) {
      for (const type of ["venda", "troca"]) {
        const s = status[`${cellKey(customerId, p.id)}:${type}`];
        if (s === "saving") return "saving";
        if (s === "erro") result = "erro";
        else if (s === "saved" && !result) result = "saved";
      }
    }
    return result;
  }

  function scheduleSave(customerId: string, productId: string, type: OrderItemType, quantity: number) {
    const key = `${cellKey(customerId, productId)}:${type}`;
    clearTimeout(timers.current[key]);
    setStatus((prev) => ({ ...prev, [key]: "saving" }));

    const run = async () => {
      delete timers.current[key];
      delete pending.current[key];
      try {
        await upsertItem({ customerId, date, productId, type, quantity, observacao: "" });
        setStatus((prev) => ({ ...prev, [key]: "saved" }));
      } catch {
        setStatus((prev) => ({ ...prev, [key]: "erro" }));
      }
    };
    pending.current[key] = run;
    timers.current[key] = setTimeout(run, SAVE_DELAY_MS);
  }

  function setValue(customerId: string, productId: string, type: OrderItemType, value: number) {
    const v = Math.max(0, value);
    const key = cellKey(customerId, productId);
    const field = type === "venda" ? "quantity" : "trocaQuantity";
    setCells((prev) => ({ ...prev, [key]: { ...(prev[key] || EMPTY_CELL), [field]: v } }));
    scheduleSave(customerId, productId, type, v);
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="sticky top-0 z-20 -mx-4 bg-[#fdf8f2] px-4 py-2">
        <div className="relative">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Buscar entre os ${customers.length} clientes do dia...`}
            className="w-full rounded-xl border border-brand-tanLight bg-white px-4 py-3 text-base focus:border-brand-brown focus:outline-none"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Limpar busca"
              className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-brand-brown/60 hover:bg-brand-cream"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="rounded-xl border border-brand-tanLight bg-white p-4 text-sm text-brand-brown/70">
          Nenhum cliente desse dia com &quot;{search}&quot;.
        </p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((customer) => {
            const st = customerStatus(customer.id);
            return (
              <div
                key={customer.id}
                className="flex flex-col rounded-2xl border border-brand-tanLight bg-white shadow-sm"
              >
                <div className="flex items-start justify-between gap-2 border-b border-brand-tanLight/60 px-4 py-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h2 className="truncate text-lg font-semibold text-brand-brown">
                        {customer.name}
                      </h2>
                      {st === "saving" && (
                        <span title="Salvando..." className="h-2.5 w-2.5 animate-pulse rounded-full bg-brand-tan" />
                      )}
                      {st === "saved" && <span title="Salvo">✔️</span>}
                      {st === "erro" && (
                        <span title="Erro ao salvar" className="text-red-500">⚠️</span>
                      )}
                    </div>
                    {(customer.address || customer.neighborhood) && (
                      <p className="truncate text-xs text-brand-brown/60">
                        {[customer.address, customer.neighborhood].filter(Boolean).join(" · ")}
                      </p>
                    )}
                  </div>
                  <div className="shrink-0 text-right">
                    {customer.free ? (
                      <span className="rounded-full bg-brand-tanLight px-2 py-0.5 text-xs font-medium text-brand-brown/70">
                        sem cobrança
                      </span>
                    ) : (
                      <span className="text-lg font-bold text-emerald-700">
                        {formatBRL(customerTotal(customer))}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-col divide-y divide-brand-tanLight/50">
                  {products.map((product) => {
                    const cell = getCell(customer.id, product.id);
                    const empty = cell.quantity === 0 && cell.trocaQuantity === 0;
                    return (
                      <div
                        key={product.id}
                        className={`flex flex-wrap items-center justify-between gap-x-2 gap-y-1 px-4 py-2 ${empty ? "opacity-60" : ""}`}
                      >
                        <div className="min-w-0">
                          <div className="truncate font-medium text-brand-brown">{product.name}</div>
                          <div className="text-xs text-brand-brown/50">
                            {formatBRL(product.price)} / {product.unit}
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-3">
                          <Stepper
                            label="Qtd"
                            value={cell.quantity}
                            onChange={(v) => setValue(customer.id, product.id, "venda", v)}
                          />
                          <Stepper
                            label="Troca"
                            variant="troca"
                            value={cell.trocaQuantity}
                            onChange={(v) => setValue(customer.id, product.id, "troca", v)}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Stepper({
  label,
  value,
  onChange,
  variant = "venda",
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  variant?: "venda" | "troca";
}) {
  const troca = variant === "troca";
  const btn = `flex h-9 w-9 items-center justify-center rounded-full text-lg font-bold select-none active:scale-95 disabled:opacity-30 ${
    troca ? "bg-amber-100 text-amber-800" : "bg-brand-cream text-brand-brown"
  }`;
  return (
    <div className="flex flex-col items-center gap-0.5">
      <span className={`text-[10px] font-medium uppercase ${troca ? "text-amber-700" : "text-brand-brown/60"}`}>
        {label}
      </span>
      <div className="flex items-center gap-1">
        <button
          type="button"
          aria-label={`Diminuir ${label}`}
          disabled={value <= 0}
          onClick={() => onChange(value - 1)}
          className={btn}
        >
          −
        </button>
        <input
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          value={value || ""}
          placeholder="0"
          onChange={(e) => onChange(Number(e.target.value.replace(/[^0-9]/g, "")) || 0)}
          className={`w-10 rounded-md border px-1 py-1 text-center text-base font-semibold focus:outline-none ${
            troca ? "border-amber-300 bg-amber-50" : "border-brand-tanLight"
          }`}
        />
        <button
          type="button"
          aria-label={`Aumentar ${label}`}
          onClick={() => onChange(value + 1)}
          className={btn}
        >
          +
        </button>
      </div>
    </div>
  );
}
