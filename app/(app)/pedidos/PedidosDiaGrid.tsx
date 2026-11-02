"use client";

import { useState } from "react";
import { upsertItem, copyDayToNextWeek, removeCustomerFromDay } from "./actions";
import { formatBRL, formatDatePtBR, parseISODate } from "@/lib/utils";
import type { Product, Customer } from "@/types/database";

export interface CellState {
  quantity: number;
  trocaQuantity: number;
}

type Status = "idle" | "saving" | "saved" | "erro";

const EMPTY_CELL: CellState = { quantity: 0, trocaQuantity: 0 };

function cellKey(customerId: string, productId: string) {
  return `${customerId}:${productId}`;
}

function digitsOnly(value: string) {
  return Number(value.replace(/[^0-9]/g, "")) || 0;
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
  const [showTroca, setShowTroca] = useState<Record<string, boolean>>(() => {
    const shown: Record<string, boolean> = {};
    for (const key of Object.keys(initialData).flatMap((customerId) =>
      Object.keys(initialData[customerId]).map((productId) => cellKey(customerId, productId))
    )) {
      const [customerId, productId] = key.split(":");
      if ((initialData[customerId]?.[productId]?.trocaQuantity ?? 0) > 0) shown[key] = true;
    }
    return shown;
  });
  const [visibleIds, setVisibleIds] = useState<string[]>(() => {
    const ids = Object.keys(initialData);
    return customers.filter((c) => ids.includes(c.id)).map((c) => c.id);
  });
  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [savingAll, setSavingAll] = useState(false);
  const [copying, setCopying] = useState(false);
  const [copyMessage, setCopyMessage] = useState("");

  const visibleCustomers = customers.filter((c) => visibleIds.includes(c.id));
  const hiddenCustomers = customers.filter((c) => !visibleIds.includes(c.id));
  const searchResults = search.trim()
    ? hiddenCustomers.filter((c) => c.name.toLowerCase().includes(search.trim().toLowerCase()))
    : hiddenCustomers;

  function rowTotal(customerId: string) {
    const customer = customers.find((c) => c.id === customerId);
    if (customer?.free) return 0;
    return products.reduce((sum, product) => {
      const cell = getCell(customerId, product.id);
      return sum + (cell.quantity - cell.trocaQuantity) * product.price;
    }, 0);
  }

  function productQtyTotal(productId: string) {
    return visibleCustomers.reduce((sum, customer) => {
      const cell = getCell(customer.id, productId);
      return sum + (cell.quantity - cell.trocaQuantity);
    }, 0);
  }

  async function handleCopyToNextWeek() {
    setCopying(true);
    setCopyMessage("");
    try {
      await saveAll();
      const { copied, nextDate } = await copyDayToNextWeek(date);
      setCopyMessage(
        `Copiado para ${formatDatePtBR(parseISODate(nextDate))}: ${copied} item(ns), sem trocas.`
      );
    } catch {
      setCopyMessage("Erro ao copiar para a próxima semana.");
    } finally {
      setCopying(false);
    }
  }

  function addCustomer(id: string) {
    setVisibleIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setSearch("");
    setSearchOpen(false);
  }

  async function removeCustomer(id: string) {
    const customer = customers.find((c) => c.id === id);
    const hasContent = products.some((p) => {
      const cell = getCell(id, p.id);
      return cell.quantity > 0 || cell.trocaQuantity > 0;
    });
    if (
      hasContent &&
      !window.confirm(`Remover ${customer?.name ?? "cliente"} desse dia? O pedido lançado será apagado.`)
    ) {
      return;
    }

    setVisibleIds((prev) => prev.filter((existing) => existing !== id));
    try {
      await removeCustomerFromDay(id, date);
      setCells((prev) => {
        const next = { ...prev };
        for (const p of products) delete next[cellKey(id, p.id)];
        return next;
      });
      setShowTroca((prev) => {
        const next = { ...prev };
        for (const p of products) delete next[cellKey(id, p.id)];
        return next;
      });
    } catch {
      setVisibleIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
      window.alert("Erro ao remover o cliente desse dia. Tente novamente.");
    }
  }

  function rowStatus(customerId: string): Status {
    let saving = false;
    let erro = false;
    let saved = false;
    for (const product of products) {
      const key = cellKey(customerId, product.id);
      for (const s of [status[key + ":venda"], status[key + ":troca"]]) {
        if (s === "saving") saving = true;
        else if (s === "erro") erro = true;
        else if (s === "saved") saved = true;
      }
    }
    if (saving) return "saving";
    if (erro) return "erro";
    if (saved) return "saved";
    return "idle";
  }

  function getCell(customerId: string, productId: string): CellState {
    return cells[cellKey(customerId, productId)] || EMPTY_CELL;
  }

  async function saveVenda(customerId: string, productId: string, quantity: number) {
    const key = cellKey(customerId, productId) + ":venda";
    setStatus((prev) => ({ ...prev, [key]: "saving" }));
    try {
      await upsertItem({ customerId, date, productId, type: "venda", quantity, observacao: "" });
      setStatus((prev) => ({ ...prev, [key]: "saved" }));
    } catch {
      setStatus((prev) => ({ ...prev, [key]: "erro" }));
    }
  }

  async function saveTroca(customerId: string, productId: string, trocaQuantity: number) {
    const key = cellKey(customerId, productId) + ":troca";
    setStatus((prev) => ({ ...prev, [key]: "saving" }));
    try {
      await upsertItem({
        customerId,
        date,
        productId,
        type: "troca",
        quantity: trocaQuantity,
        observacao: "",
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

  function updateTrocaQuantity(customerId: string, productId: string, trocaQuantity: number) {
    const key = cellKey(customerId, productId);
    setCells((prev) => ({ ...prev, [key]: { ...(prev[key] || EMPTY_CELL), trocaQuantity } }));
  }

  function commitVenda(customerId: string, productId: string) {
    const cell = cells[cellKey(customerId, productId)] || EMPTY_CELL;
    saveVenda(customerId, productId, cell.quantity);
  }

  function commitTroca(customerId: string, productId: string) {
    const cell = cells[cellKey(customerId, productId)] || EMPTY_CELL;
    saveTroca(customerId, productId, cell.trocaQuantity);
  }

  async function saveAll() {
    setSavingAll(true);
    const tasks: Promise<void>[] = [];
    for (const customer of visibleCustomers) {
      for (const product of products) {
        const cell = getCell(customer.id, product.id);
        tasks.push(saveVenda(customer.id, product.id, cell.quantity));
        if (showTroca[cellKey(customer.id, product.id)]) {
          tasks.push(saveTroca(customer.id, product.id, cell.trocaQuantity));
        }
      }
    }
    await Promise.all(tasks);
    setSavingAll(false);
  }

  function toggleTroca(customerId: string, productId: string) {
    const key = cellKey(customerId, productId);
    const willShow = !showTroca[key];
    setShowTroca((prev) => ({ ...prev, [key]: willShow }));
    if (!willShow) {
      setCells((prev) => ({
        ...prev,
        [key]: { ...(prev[key] || EMPTY_CELL), trocaQuantity: 0 },
      }));
      saveTroca(customerId, productId, 0);
    }
  }

  const numericInputProps = {
    type: "text" as const,
    inputMode: "numeric" as const,
    pattern: "[0-9]*",
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-2 rounded-xl border border-brand-tanLight bg-white p-3 sm:flex-row sm:flex-wrap sm:items-center">
        {hiddenCustomers.length > 0 && (
          <div className="relative flex-1 sm:max-w-xs">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onFocus={() => setSearchOpen(true)}
              onBlur={() => setSearchOpen(false)}
              placeholder="Buscar cliente para adicionar nesse dia..."
              className="w-full rounded-lg border border-brand-tanLight px-3 py-1.5 text-sm focus:border-brand-brown focus:outline-none"
            />
            {searchOpen && searchResults.length > 0 && (
              <ul className="absolute left-0 right-0 z-20 mt-1 max-h-64 overflow-y-auto rounded-lg border border-brand-tanLight bg-white shadow-lg">
                {searchResults.map((c) => (
                  <li key={c.id}>
                    <button
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        addCustomer(c.id);
                      }}
                      className="block w-full px-3 py-1.5 text-left text-sm text-brand-brown hover:bg-brand-cream"
                    >
                      {c.name}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
        {visibleCustomers.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
            {copyMessage && <span className="text-xs text-brand-brown/70">{copyMessage}</span>}
            <button
              onClick={handleCopyToNextWeek}
              disabled={copying}
              title="Copia os clientes e quantidades de hoje (sem trocas) para o mesmo dia da semana que vem"
              className="rounded-full border border-brand-tanLight bg-white px-3 py-1 text-xs font-medium text-brand-brown hover:bg-brand-cream disabled:opacity-50"
            >
              {copying ? "Copiando..." : "Copiar p/ semana que vem"}
            </button>
            <button
              onClick={saveAll}
              disabled={savingAll}
              className="rounded-full bg-emerald-700 px-6 py-2 text-sm font-semibold text-white shadow hover:bg-emerald-800 disabled:opacity-50"
            >
              {savingAll ? "Salvando..." : "Salvar"}
            </button>
          </div>
        )}
      </div>

      {visibleCustomers.length === 0 ? (
        <p className="rounded-xl border border-brand-tanLight bg-white p-4 text-sm text-brand-brown/70">
          Nenhum pedido lançado ainda nesse dia. Use o campo acima para adicionar um cliente.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-brand-tanLight bg-white">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-brand-tanLight bg-brand-cream">
                <th className="sticky left-0 z-10 max-w-[100px] bg-brand-cream px-2 py-2 text-left font-medium text-brand-brown">
                  Cliente
                </th>
                {products.map((p) => (
                  <th
                    key={p.id}
                    className="min-w-[120px] px-2 py-2 text-center font-medium text-brand-brown"
                  >
                    {p.name}
                    <div className="text-xs font-normal text-brand-brown/50">{p.unit}</div>
                  </th>
                ))}
                <th className="min-w-[100px] px-2 py-2 text-center font-medium text-brand-brown">
                  Valor
                </th>
              </tr>
            </thead>
            <tbody>
              {visibleCustomers.map((customer) => (
                <tr key={customer.id} className="border-b border-brand-tanLight/60 last:border-0">
                  <td className="sticky left-0 z-10 max-w-[100px] bg-white px-2 py-2 font-medium text-brand-brown">
                    <span className="inline-flex w-full items-center gap-1">
                      <button
                        type="button"
                        onClick={() => removeCustomer(customer.id)}
                        title="Remover cliente desse dia"
                        className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs text-brand-brown/50 hover:bg-red-100 hover:text-red-600"
                      >
                        ✕
                      </button>
                      <span className="truncate" title={customer.name}>
                        {customer.name}
                      </span>
                      {customer.free && (
                        <span
                          title="Sem cobrança: conta na quantidade do dia, mas o valor fica zero e não entra no relatório semanal"
                          className="shrink-0 rounded-full bg-brand-tanLight px-1.5 py-0.5 text-[10px] font-medium text-brand-brown/70"
                        >
                          sem cobrança
                        </span>
                      )}
                      {rowStatus(customer.id) === "saved" && (
                        <span title="Salvo no banco de dados">✔️</span>
                      )}
                      {rowStatus(customer.id) === "saving" && (
                        <span
                          title="Salvando..."
                          className="h-2 w-2 animate-pulse rounded-full bg-brand-tan"
                        />
                      )}
                      {rowStatus(customer.id) === "erro" && (
                        <span title="Erro ao salvar" className="text-red-500">
                          ⚠️
                        </span>
                      )}
                    </span>
                  </td>
                  {products.map((product) => {
                    const cell = getCell(customer.id, product.id);
                    const key = cellKey(customer.id, product.id);
                    const vendaStatus = status[key + ":venda"] || "idle";
                    const trocaStatus = status[key + ":troca"] || "idle";
                    const trocaOpen = !!showTroca[key];
                    return (
                      <td key={product.id} className="px-2 py-2 align-top">
                        <div className="flex flex-col items-center gap-1">
                          <div className="relative">
                            <input
                              {...numericInputProps}
                              value={cell.quantity || ""}
                              onChange={(e) =>
                                updateQuantity(customer.id, product.id, digitsOnly(e.target.value))
                              }
                              onBlur={() => commitVenda(customer.id, product.id)}
                              className="w-16 rounded-md border border-brand-tanLight px-2 py-1 text-center focus:border-brand-brown focus:outline-none"
                            />
                            {vendaStatus === "saving" && (
                              <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-brand-tan" />
                            )}
                            {vendaStatus === "erro" && (
                              <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-red-500" />
                            )}
                          </div>

                          <label className="flex items-center gap-1.5 text-xs text-brand-brown/70">
                            <input
                              type="checkbox"
                              className="chk"
                              checked={trocaOpen}
                              onChange={() => toggleTroca(customer.id, product.id)}
                            />
                            troca
                          </label>

                          {trocaOpen && (
                            <div className="relative">
                              <input
                                {...numericInputProps}
                                placeholder="qtd. troca"
                                value={cell.trocaQuantity || ""}
                                onChange={(e) =>
                                  updateTrocaQuantity(
                                    customer.id,
                                    product.id,
                                    digitsOnly(e.target.value)
                                  )
                                }
                                onBlur={() => commitTroca(customer.id, product.id)}
                                className="w-16 rounded-md border border-amber-400 bg-amber-50 px-2 py-1 text-center focus:outline-none"
                              />
                              {trocaStatus === "saving" && (
                                <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-brand-tan" />
                              )}
                              {trocaStatus === "erro" && (
                                <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-red-500" />
                              )}
                            </div>
                          )}
                        </div>
                      </td>
                    );
                  })}
                  <td className="px-2 py-2 text-center align-top font-medium text-brand-brown">
                    {formatBRL(rowTotal(customer.id))}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-brand-cream font-semibold text-brand-brown">
                <td className="sticky left-0 z-10 max-w-[100px] bg-brand-cream px-2 py-2">
                  Total do dia
                </td>
                {products.map((product) => (
                  <td key={product.id} className="px-2 py-2 text-center">
                    {productQtyTotal(product.id)}
                  </td>
                ))}
                <td className="px-2 py-2 text-center">
                  {formatBRL(visibleCustomers.reduce((sum, c) => sum + rowTotal(c.id), 0))}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </div>
  );
}
