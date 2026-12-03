# Produtos Caseiros do João

Sistema web para gerenciar os pedidos e as vendas de uma pequena produção de pães caseiros. Ele substitui a planilha usada no dia a dia: a equipe lança os pedidos de cada cliente, calcula quantos pães produzir, registra vendas e trocas durante a entrega e fecha a semana com um relatório de faturamento e lucro.

Funciona no computador e no celular, com os dados compartilhados entre todos os usuários.

## Funcionalidades

- **Pedidos**: grade por dia da semana, com uma linha por cliente e uma coluna por produto. O rodapé mostra o total de cada produto no dia, que é a quantidade a produzir. Dá para copiar os pedidos de um dia para o mesmo dia da semana seguinte.
- **Vendas**: tela pensada para usar no celular durante a entrega. Uma busca encontra rápido os clientes do dia, e cada cliente aparece num card com botões **+ / −** para ajustar a quantidade e as trocas de cada produto. O total do cliente é atualizado na hora.
- **Trocas**: os produtos devolvidos são registrados separados da venda e descontados do valor do cliente.
- **Salvamento automático**: cada alteração vai direto para o banco de dados, com indicação de salvo ou de erro.
- **Clientes**: cadastro com nome e endereço. A ordem dos clientes segue a rota de entrega. Clientes marcados como **sem cobrança** contam na produção, mas ficam fora do faturamento.
- **Produtos**: cadastro com preço de venda, custo e lucro por unidade.
- **Relatórios**: resumo semanal por produto, com quantidade vendida, trocas, receita, custo e lucro. Exporta em PDF e CSV.
- **Acesso restrito**: login por e-mail e senha, só para as contas da equipe.

## Tecnologias

- [Next.js](https://nextjs.org) (App Router, Server Actions) + React + TypeScript
- [Tailwind CSS](https://tailwindcss.com)
- [Supabase](https://supabase.com) (PostgreSQL + autenticação)
- [jsPDF](https://github.com/parallax/jsPDF) para a exportação dos relatórios
- Hospedagem na [Vercel](https://vercel.com)

## Próximos passos

- Mapa da rota de entrega. Com a ordem em que os clientes estao na rota.

---
