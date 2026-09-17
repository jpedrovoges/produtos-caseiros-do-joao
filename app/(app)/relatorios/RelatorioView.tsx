"use client";

import { formatBRL } from "@/lib/utils";

export interface ReportRow {
  productId: string;
  name: string;
  unit: string;
  qtdVendida: number;
  receita: number;
  custo: number;
  lucro: number;
  qtdTroca: number;
}

export default function RelatorioView({
  rows,
  weekLabel,
}: {
  rows: ReportRow[];
  weekLabel: string;
}) {
  const totalReceita = rows.reduce((s, r) => s + r.receita, 0);
  const totalCusto = rows.reduce((s, r) => s + r.custo, 0);
  const totalLucro = rows.reduce((s, r) => s + r.lucro, 0);
  const totalQtd = rows.reduce((s, r) => s + r.qtdVendida, 0);
  const totalTroca = rows.reduce((s, r) => s + r.qtdTroca, 0);

  function exportCSV() {
    const header = [
      "Produto",
      "Unidade",
      "Qtd. vendida",
      "Receita (R$)",
      "A pagar (R$)",
      "Lucro (R$)",
      "Qtd. trocas",
    ];
    const lines = rows.map((r) => [
      r.name,
      r.unit,
      r.qtdVendida.toString().replace(".", ","),
      r.receita.toFixed(2).replace(".", ","),
      r.custo.toFixed(2).replace(".", ","),
      r.lucro.toFixed(2).replace(".", ","),
      r.qtdTroca.toString().replace(".", ","),
    ]);
    lines.push([
      "Total",
      "",
      totalQtd.toString(),
      totalReceita.toFixed(2).replace(".", ","),
      totalCusto.toFixed(2).replace(".", ","),
      totalLucro.toFixed(2).replace(".", ","),
      totalTroca.toString(),
    ]);

    const csv = [header, ...lines].map((row) => row.join(";")).join("\n");
    const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `relatorio-${weekLabel.replace(/\//g, "-")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function exportPDF() {
    const { default: jsPDF } = await import("jspdf");
    const autoTableModule = await import("jspdf-autotable");
    const autoTable = autoTableModule.default;

    const doc = new jsPDF();
    doc.setFontSize(14);
    doc.text("Produtos Caseiros do João", 14, 16);
    doc.setFontSize(11);
    doc.text(`Relatório de vendas — semana de ${weekLabel}`, 14, 24);

    autoTable(doc, {
      startY: 30,
      head: [
        ["Produto", "Unidade", "Qtd. vendida", "Receita", "A pagar", "Lucro", "Qtd. trocas"],
      ],
      body: rows.map((r) => [
        r.name,
        r.unit,
        r.qtdVendida.toString(),
        formatBRL(r.receita),
        formatBRL(r.custo),
        formatBRL(r.lucro),
        r.qtdTroca.toString(),
      ]),
      foot: [
        [
          "Total",
          "",
          totalQtd.toString(),
          formatBRL(totalReceita),
          formatBRL(totalCusto),
          formatBRL(totalLucro),
          totalTroca.toString(),
        ],
      ],
      headStyles: { fillColor: [92, 58, 33] },
      footStyles: { fillColor: [232, 201, 160], textColor: [64, 40, 15] },
    });

    doc.save(`relatorio-${weekLabel.replace(/\//g, "-")}.pdf`);
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-2">
        <button
          onClick={exportPDF}
          className="rounded-lg bg-brand-brown px-4 py-2 text-sm font-medium text-white hover:bg-brand-brownDark"
        >
          Exportar PDF
        </button>
        <button
          onClick={exportCSV}
          className="rounded-lg border border-brand-tanLight bg-white px-4 py-2 text-sm font-medium text-brand-brown hover:bg-brand-cream"
        >
          Exportar CSV
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-brand-tanLight bg-white">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-brand-tanLight bg-brand-cream text-left text-brand-brown">
              <th className="px-3 py-2 font-medium">Produto</th>
              <th className="px-3 py-2 font-medium">Unidade</th>
              <th className="px-3 py-2 text-right font-medium">Qtd. vendida</th>
              <th className="px-3 py-2 text-right font-medium">Receita</th>
              <th className="px-3 py-2 text-right font-medium">A pagar</th>
              <th className="px-3 py-2 text-right font-medium">Lucro</th>
              <th className="px-3 py-2 text-right font-medium">Qtd. trocas</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.productId} className="border-b border-brand-tanLight/60 last:border-0">
                <td className="px-3 py-2 font-medium text-brand-brown">{r.name}</td>
                <td className="px-3 py-2 text-brand-brown/70">{r.unit}</td>
                <td className="px-3 py-2 text-right">{r.qtdVendida}</td>
                <td className="px-3 py-2 text-right">{formatBRL(r.receita)}</td>
                <td className="px-3 py-2 text-right">{formatBRL(r.custo)}</td>
                <td className={`px-3 py-2 text-right ${r.lucro < 0 ? "text-red-600" : ""}`}>
                  {formatBRL(r.lucro)}
                </td>
                <td className="px-3 py-2 text-right">{r.qtdTroca}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="bg-brand-cream font-semibold text-brand-brown">
              <td className="px-3 py-2" colSpan={2}>
                Total
              </td>
              <td className="px-3 py-2 text-right">{totalQtd}</td>
              <td className="px-3 py-2 text-right">{formatBRL(totalReceita)}</td>
              <td className="px-3 py-2 text-right">{formatBRL(totalCusto)}</td>
              <td className={`px-3 py-2 text-right ${totalLucro < 0 ? "text-red-600" : ""}`}>
                {formatBRL(totalLucro)}
              </td>
              <td className="px-3 py-2 text-right">{totalTroca}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
