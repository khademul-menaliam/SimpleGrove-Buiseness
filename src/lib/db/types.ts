/**
 * Universal Database Provider Interface
 * Supports seamless switching between Supabase (Postgres) and MySQL
 */
import { Product } from "@/types/product";
import { Order } from "@/types/order";
import { FullCmsData } from "@/types/cms";

export interface DatabaseAdapter {
  // CMS & Site Configuration
  getCmsData(): Promise<FullCmsData | null>;
  saveCmsData(data: FullCmsData): Promise<boolean>;

  // Products
  getProducts(): Promise<Product[]>;
  getProductById(id: string): Promise<Product | null>;
  getProductBySlug(slug: string): Promise<Product | null>;
  createProduct(product: Partial<Product>): Promise<Product>;
  updateProduct(id: string, updates: Partial<Product>): Promise<Product | null>;
  deleteProduct(id: string): Promise<boolean>;

  // Orders
  getOrders(): Promise<Order[]>;
  getOrderById(id: string): Promise<Order | null>;
  createOrder(order: Partial<Order>): Promise<Order>;
  updateOrderStatus(id: string, status: Order["orderStatus"]): Promise<boolean>;
}
