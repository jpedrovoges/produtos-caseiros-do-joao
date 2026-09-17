-- Custo e lucro por unidade do produto, usados no relatório semanal
-- ("quanto tenho que pagar" e "quanto tenho que lucrar").
alter table products add column if not exists cost numeric(10,2) not null default 0;
alter table products add column if not exists profit numeric(10,2) not null default 0;
