# Produtos Caseiros do João — Sistema de Pedidos

Sistema web (funciona no computador e no celular) para lançar pedidos diários por cliente e produto, marcar trocas, e gerar o relatório semanal de vendas por produto.

## O que já vem pronto

- Login para as 3 pessoas da equipe (mesmo nível de acesso).
- Tela **Pedidos**: por dia da semana, uma linha por cliente e uma coluna por produto — igual à planilha que vocês já usavam, só que compartilhada e com histórico. Cada célula tem a quantidade e, marcando o checkbox **troca**, um campo separado para a quantidade trocada (com observação) — o valor da troca é descontado do valor daquele produto.
- Tela **Clientes** e **Produtos**: cadastro e edição direto pelo sistema (a ordem dos clientes é a ordem da rota de entrega).
- Tela **Relatórios**: relatório da semana por produto (quantidade vendida, receita, quantidade de trocas), com exportação em PDF e CSV.
- Banco de dados já pronto com os campos de latitude/longitude do cliente, para quando o mapa de rotas for adicionado depois — não precisa mexer no banco de novo nessa hora.

## 1. Criar o projeto no Supabase

1. Crie uma conta em https://supabase.com e um novo projeto (escolha uma região no Brasil, se disponível).
2. No painel do projeto, vá em **SQL Editor** → **New query**, cole o conteúdo de `supabase/migrations/0001_init.sql` e rode. Em seguida rode também `supabase/migrations/0002_order_items_venda_troca.sql` (permite lançar venda e troca do mesmo produto no mesmo pedido). Depois rode `supabase/migrations/0003_customer_free.sql` (adiciona o cliente "sem cobrança", que não entra no relatório) e `supabase/migrations/0004_products_cost_profit.sql` (adiciona o custo e o lucro por unidade de cada produto, usados no relatório).
3. Ainda no SQL Editor, rode o conteúdo de `supabase/seed.sql` — isso já cadastra os produtos (Milho, Cará, Orelha) e os clientes da planilha antiga, para não precisar digitar tudo de novo. Depois, ajuste o preço de venda, o custo e o lucro de cada produto pela tela **Produtos** do sistema (a planilha antiga não tinha esses valores).
4. Opcional: rode `supabase/seed_pedidos_semana.sql` para já entrar com os pedidos da semana de 07/09 a 12/09/2026 preenchidos, no mesmo padrão (cliente/dia/produto) da planilha antiga — assim você só ajusta o que mudar em vez de lançar tudo do zero. Se quiser aplicar esse padrão em outra semana, troque as datas no início do arquivo antes de rodar.
5. Em **Authentication → Users**, clique em **Add user** e crie uma conta (e-mail/senha) para cada uma das 3 pessoas que vão usar o sistema. Não é preciso habilitar cadastro público — só essas contas existem.
6. Em **Project Settings → API**, copie a **Project URL** e a **anon public key**.

## 2. Configurar o projeto localmente

1. Copie `.env.local.example` para `.env.local` e cole a URL e a chave do Supabase.
2. Instale as dependências e rode local:
   ```
   npm install
   npm run dev
   ```
3. Acesse http://localhost:3000 e entre com um dos e-mails criados no passo anterior.

## 3. Subir para o GitHub e publicar na Vercel

1. Crie um repositório no GitHub e suba este projeto (`git init`, `git add`, `git commit`, `git push`).
2. Em https://vercel.com, clique em **Add New → Project** e importe esse repositório (a Vercel detecta Next.js automaticamente).
3. Em **Environment Variables**, adicione `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` (os mesmos valores do `.env.local`).
4. Clique em **Deploy**. A cada novo `git push` na branch principal, a Vercel publica a nova versão automaticamente.

## Uso do dia a dia

- **Pedidos**: escolha o dia da semana no topo. A tela já mostra só os clientes que têm pedido lançado naquele dia (nem todo cliente pede todo dia); use o campo "+ adicionar cliente nesse dia" para incluir alguém novo. Digite a quantidade de cada produto — se ficar em branco, não conta como pedido. Se houve troca, marque a caixinha **troca**: aparece um campo para a quantidade trocada (esse valor é descontado do valor daquele produto) e uma observação opcional. A coluna **Valor** mostra o total do pedido do cliente, já com o desconto da troca. Tudo é salvo automaticamente ao sair do campo.
- **Relatórios**: no fim da semana, abra essa tela — ela já soma tudo por produto (quantidade vendida, receita, trocas) e permite baixar em PDF ou Excel/CSV para guardar ou imprimir.

## Sobre o mapa de rotas (próxima etapa)

Os clientes já têm campos de latitude/longitude no banco (`customers.lat`, `customers.lng`), só não há tela para isso ainda. Quando quiser adicionar o mapa, é só me pedir — o banco de dados já está pronto, não precisa recriar nada.
