export interface Product {
  id: string;
  name: string;
  unit: string;
  price: number;
  cost: number;
  profit: number;
  active: boolean;
  sort_order: number;
  created_at: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string | null;
  address: string | null;
  neighborhood: string | null;
  lat: number | null;
  lng: number | null;
  notes: string | null;
  active: boolean;
  free: boolean;
  sort_order: number;
  created_at: string;
}

export type OrderStatus = "pendente" | "entregue" | "cancelado";
export type OrderItemType = "venda" | "troca";

export interface Order {
  id: string;
  order_number: number;
  customer_id: string;
  order_date: string;
  status: OrderStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  type: OrderItemType;
  observacao: string | null;
}
