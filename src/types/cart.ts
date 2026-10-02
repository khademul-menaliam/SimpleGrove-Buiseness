import { Product } from "./product";

export interface CartItem {
  id: string;
  product: Product;
  quantity: number;
  selectedVariant?: string;
}

export interface Cart {
  items: CartItem[];
  subtotal: number;
  discountAmount: number;
  deliveryFee: number;
  total: number;
  appliedCoupon?: string;
  deliveryArea: "inside_dhaka" | "outside_dhaka";
}
