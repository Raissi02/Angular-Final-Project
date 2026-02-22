export type OrderStatus = 'pending' | 'proceeding' | 'delivered';

export interface OrderItem {
  productId: string;
  productName: string;
  productImg: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}
