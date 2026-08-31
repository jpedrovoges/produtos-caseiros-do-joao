import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Produtos Caseiros do João",
  description: "Sistema de pedidos, clientes e relatórios de vendas — Produtos Caseiros do João",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen bg-brand-bg font-sans antialiased">{children}</body>
    </html>
  );
}
