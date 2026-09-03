import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Produtos Caseiros do João",
    short_name: "Prod. Caseiros",
    description: "Sistema de pedidos, clientes e relatórios de vendas — Produtos Caseiros do João",
    start_url: "/",
    display: "standalone",
    background_color: "#FDF8F2",
    theme_color: "#5C3A21",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
