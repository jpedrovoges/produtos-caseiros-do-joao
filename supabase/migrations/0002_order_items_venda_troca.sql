-- Permite lançar, no mesmo pedido e produto, uma linha de venda e uma linha de troca ao mesmo tempo
-- (antes só existia uma linha por produto por pedido).
alter table order_items drop constraint if exists order_items_order_id_product_id_key;
alter table order_items add constraint order_items_order_id_product_id_type_key unique (order_id, product_id, type);
