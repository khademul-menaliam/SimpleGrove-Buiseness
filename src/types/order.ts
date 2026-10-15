export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  productNameBn?: string;
  productImage: string;
  price: number;
  quantity: number;
  total: number;
}

export interface CustomerShippingAddress {
  fullName: string;
  phone: string;
  email?: string;
  alternatePhone?: string;
  fullAddress: string;
  city?: string;
  district?: string;
  deliveryArea: "inside_dhaka" | "outside_dhaka";
  specialNotes?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId?: string;
  customer: CustomerShippingAddress;
  items: OrderItem[];
  subtotal: number;
  discountAmount: number;
  deliveryFee: number;
  totalAmount: number;
  paymentMethod: "cash_on_delivery" | "bkash" | "nagad";
  paymentStatus: "pending" | "paid" | "failed";
  transactionId?: string;
  senderNumber?: string;
  orderStatus: OrderStatus;
  appliedCoupon?: string;
  createdAt: string;
  updatedAt: string;
}
