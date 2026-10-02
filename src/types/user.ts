import { Order } from "./order";

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: "customer" | "admin";
  status: "active" | "suspended";
  defaultAddress?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerWithStats extends User {
  totalOrders: number;
  totalSpend: number;
  lastOrderDate?: string;
  recentOrders?: Order[];
}

export interface AuthSession {
  user: User;
  token: string;
}
