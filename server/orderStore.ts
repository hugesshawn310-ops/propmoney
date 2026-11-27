export interface StoredOrder {
  orderNumber: string;
  email: string;
  fullName: string;
  productionCompany: string;
  address: string;
  suburb: string;
  state: string;
  postcode: string;
  deliveryMethod: string;
  paymentMethod: string;
  items: Array<{
    id: string;
    name: string;
    denomination: string;
    notesCount: number;
    quantity: number;
  }>;
  grandTotal: number;
  createdAt: string;
}

const orderStore = new Map<string, StoredOrder>();

export function saveOrder(order: StoredOrder): void {
  const key = `${order.orderNumber.trim().toUpperCase()}::${order.email.trim().toLowerCase()}`;
  orderStore.set(key, order);
}

export function findOrder(orderNumber: string, email: string): StoredOrder | undefined {
  const key = `${orderNumber.trim().toUpperCase()}::${email.trim().toLowerCase()}`;
  return orderStore.get(key);
}
