type OrderStatus =
  | "Labeled"
  | "Draft"
  | "Confirmed"
  | "PickedUp"
  | "Canceled"
  | "Return";

interface Order {
  id: string;
  code: string;
  tracking: string;
  qty: number;
  buyerName: string;
  country: string;
  status: OrderStatus;
  createdAt: string; // hoặc Date
  store?: string;
  carrier?: string;
}
