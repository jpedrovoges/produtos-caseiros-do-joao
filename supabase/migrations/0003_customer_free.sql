-- Cliente "sem cobrança": conta na quantidade total do dia, mas valor sempre zero
-- e não entra no relatório semanal (nem quantidade, nem valor).
alter table customers add column if not exists free boolean not null default false;
