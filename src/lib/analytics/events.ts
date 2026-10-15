import { event } from "./meta-pixel";
import { gaEvent } from "./google-analytics";
import { Product } from "@/types/product";
import { CartItem } from "@/types/cart";
import { Order } from "@/types/order";

/**
 * Unified E-commerce Event Dispatchers (Meta Pixel + Google Analytics)
 */
export const analytics = {
  viewContent: (product: Product) => {
    // Meta Pixel
    event("ViewContent", {
      content_name: product.name,
      content_category: product.categoryName || product.categorySlug,
      content_ids: [product.id, product.sku],
      content_type: "product",
      value: product.price,
      currency: "BDT",
    });

    // Google Analytics GA4
    gaEvent("view_item", {
      currency: "BDT",
      value: product.price,
      items: [
        {
          item_id: product.id,
          item_name: product.name,
          item_category: product.categoryName || product.categorySlug,
          price: product.price,
          quantity: 1,
        },
      ],
    });
  },

  addToCart: (product: Product, quantity: number = 1) => {
    // Meta Pixel
    event("AddToCart", {
      content_name: product.name,
      content_category: product.categoryName || product.categorySlug,
      content_ids: [product.id, product.sku],
      content_type: "product",
      value: product.price * quantity,
      currency: "BDT",
      num_items: quantity,
    });

    // Google Analytics GA4
    gaEvent("add_to_cart", {
      currency: "BDT",
      value: product.price * quantity,
      items: [
        {
          item_id: product.id,
          item_name: product.name,
          item_category: product.categoryName || product.categorySlug,
          price: product.price,
          quantity,
        },
      ],
    });
  },

  initiateCheckout: (items: CartItem[], totalAmount: number) => {
    // Meta Pixel
    event("InitiateCheckout", {
      content_ids: items.map((item) => item.product.id),
      content_type: "product",
      value: totalAmount,
      currency: "BDT",
      num_items: items.reduce((acc, curr) => acc + curr.quantity, 0),
    });

    // Google Analytics GA4
    gaEvent("begin_checkout", {
      currency: "BDT",
      value: totalAmount,
      items: items.map((item) => ({
        item_id: item.product.id,
        item_name: item.product.name,
        price: item.product.price,
        quantity: item.quantity,
      })),
    });
  },

  purchase: (order: Order) => {
    // Meta Pixel
    event("Purchase", {
      content_ids: order.items.map((item) => item.productId),
      content_type: "product",
      value: order.totalAmount,
      currency: "BDT",
      num_items: order.items.reduce((acc, curr) => acc + curr.quantity, 0),
      order_id: order.orderNumber,
    });

    // Google Analytics GA4
    gaEvent("purchase", {
      transaction_id: order.orderNumber,
      value: order.totalAmount,
      currency: "BDT",
      items: order.items.map((item) => ({
        item_id: item.productId,
        item_name: item.productName,
        price: item.price,
        quantity: item.quantity,
      })),
    });
  },

  search: (query: string) => {
    event("Search", {
      search_string: query,
    });
    gaEvent("search", {
      search_term: query,
    });
  },
};
