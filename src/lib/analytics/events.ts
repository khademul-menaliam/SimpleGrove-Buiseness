import { event } from "./meta-pixel";
import { Product } from "@/types/product";
import { CartItem } from "@/types/cart";
import { Order } from "@/types/order";

/**
 * Standard E-commerce Event Dispatchers
 */
export const analytics = {
  viewContent: (product: Product) => {
    event("ViewContent", {
      content_name: product.name,
      content_category: product.categoryName || product.categorySlug,
      content_ids: [product.id, product.sku],
      content_type: "product",
      value: product.price,
      currency: "BDT",
    });
  },

  addToCart: (product: Product, quantity: number = 1) => {
    event("AddToCart", {
      content_name: product.name,
      content_category: product.categoryName || product.categorySlug,
      content_ids: [product.id, product.sku],
      content_type: "product",
      value: product.price * quantity,
      currency: "BDT",
      num_items: quantity,
    });
  },

  initiateCheckout: (items: CartItem[], totalAmount: number) => {
    event("InitiateCheckout", {
      content_ids: items.map((item) => item.product.id),
      content_type: "product",
      value: totalAmount,
      currency: "BDT",
      num_items: items.reduce((acc, curr) => acc + curr.quantity, 0),
    });
  },

  purchase: (order: Order) => {
    event("Purchase", {
      content_ids: order.items.map((item) => item.productId),
      content_type: "product",
      value: order.totalAmount,
      currency: "BDT",
      num_items: order.items.reduce((acc, curr) => acc + curr.quantity, 0),
      order_id: order.orderNumber,
    });
  },

  search: (query: string) => {
    event("Search", {
      search_string: query,
    });
  },
};
