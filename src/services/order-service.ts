import { Order, OrderItem, CustomerShippingAddress } from "@/types/order";
import { siteConfig } from "@/config/site";
import { supabaseServer, isDbConfigured } from "@/lib/supabase/server";
import { productService } from "./product-service";
import { getEffectivePrice } from "@/lib/pricing";

export interface CreateOrderInput {
  userId?: string;
  customer: CustomerShippingAddress;
  items: { productId: string; quantity: number }[];
  couponCode?: string;
  paymentMethod?: "cash_on_delivery" | "bkash" | "nagad";
  transactionId?: string;
  senderNumber?: string;
}

// Fallback in-memory store if DB is temporarily empty
let fallbackOrders: Order[] = [
  {
    id: "ord-498210",
    orderNumber: "SG-498210",
    userId: "f0000000-0000-0000-0000-000000000001",
    customer: {
      fullName: "Tanvir Hasan",
      phone: "01712345678",
      email: "tanvir.hasan@gmail.com",
      fullAddress: "House #12, Road #4, Dhanmondi, Dhaka",
      deliveryArea: "inside_dhaka",
      specialNotes: "Please deliver in the afternoon",
    },
    items: [
      {
        id: "item-1",
        productId: "b0000000-0000-0000-0000-000000000001",
        productName: "Anti-Colic Thermal Glass Baby Feeding Bottle (240ml)",
        productImage: "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80",
        price: 1250,
        quantity: 2,
        total: 2500,
      },
    ],
    subtotal: 2500,
    discountAmount: 0,
    deliveryFee: 60,
    totalAmount: 2560,
    paymentMethod: "cash_on_delivery",
    paymentStatus: "pending",
    orderStatus: "confirmed",
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "ord-498209",
    orderNumber: "SG-498209",
    userId: "f0000000-0000-0000-0000-000000000002",
    customer: {
      fullName: "Sadia Islam",
      phone: "01812345678",
      email: "sadia.islam@yahoo.com",
      fullAddress: "Flat 4B, Banasree Block C, Rampura, Dhaka",
      deliveryArea: "inside_dhaka",
    },
    items: [
      {
        id: "item-2",
        productId: "b0000000-0000-0000-0000-000000000002",
        productName: "Ergonomic Suction Baby Feeding Bowl with Spoon",
        productImage: "https://images.unsplash.com/photo-1584839610506-57c517453dd0?auto=format&fit=crop&w=800&q=80",
        price: 890,
        quantity: 1,
        total: 890,
      },
    ],
    subtotal: 890,
    discountAmount: 0,
    deliveryFee: 60,
    totalAmount: 950,
    paymentMethod: "bkash",
    paymentStatus: "paid",
    orderStatus: "delivered",
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

// In-memory runtime cache for local fallback when DB is not configured
let cachedOrders: Order[] = [...fallbackOrders];
let lastDbOrdersSync = 0;
const ORDERS_CACHE_TTL_MS = 15_000;

// Helper to run promise with strict timeout so server never hangs
async function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T | null> {
  let timer: NodeJS.Timeout;
  const timeoutPromise = new Promise<null>((resolve) => {
    timer = setTimeout(() => resolve(null), ms);
  });
  try {
    return await Promise.race([
      promise.then((res) => {
        clearTimeout(timer);
        return res;
      }),
      timeoutPromise,
    ]);
  } catch {
    return null;
  }
}

// Map Database row to Order interface
function mapDbRowToOrder(row: any, items: any[] = []): Order {
  const orderItems: OrderItem[] = (items || []).map((item: any) => ({
    id: item.id,
    productId: item.product_id,
    productName: item.product_name,
    productImage: item.product_image || "",
    price: Number(item.price),
    quantity: Number(item.quantity),
    total: Number(item.total),
  }));

  return {
    id: row.id,
    orderNumber: row.order_number,
    userId: row.user_id || undefined,
    customer: {
      fullName: row.customer_name,
      phone: row.customer_phone,
      email: row.customer_email || undefined,
      fullAddress: row.customer_address,
      deliveryArea: row.delivery_area as "inside_dhaka" | "outside_dhaka",
      specialNotes: row.special_notes || undefined,
    },
    items: orderItems,
    subtotal: Number(row.subtotal),
    discountAmount: Number(row.discount_amount || 0),
    deliveryFee: Number(row.delivery_fee),
    totalAmount: Number(row.total_amount),
    paymentMethod: row.payment_method || "cash_on_delivery",
    paymentStatus: row.payment_status || "pending",
    orderStatus: row.order_status || "pending",
    appliedCoupon: row.applied_coupon || undefined,
    createdAt: row.created_at || new Date().toISOString(),
    updatedAt: row.updated_at || new Date().toISOString(),
  };
}

export const orderService = {
  /**
   * Fetch all orders from Supabase when configured (with short TTL),
   * or from in-memory fallback when DB is not configured.
   */
  async getAllOrders(options?: { forceRefresh?: boolean }): Promise<Order[]> {
    if (isDbConfigured()) {
      const now = Date.now();
      if (
        options?.forceRefresh ||
        lastDbOrdersSync === 0 ||
        now - lastDbOrdersSync >= ORDERS_CACHE_TTL_MS
      ) {
        try {
          const queryPromise = Promise.resolve(
            supabaseServer
              .from("orders")
              .select("*, order_items(*)")
              .order("created_at", { ascending: false })
          );

          const result = (await withTimeout(queryPromise, 2500)) as {
            data?: Record<string, unknown>[] | null;
            error?: unknown;
          } | null;

          if (result && !result.error && Array.isArray(result.data)) {
            cachedOrders = result.data.map((row) =>
              mapDbRowToOrder(row, (row.order_items as unknown[]) || [])
            );
            lastDbOrdersSync = now;
            return cachedOrders;
          }
        } catch (err) {
          console.error("Database query failed in getAllOrders:", err);
        }
      }
      return lastDbOrdersSync > 0 ? cachedOrders : [];
    }

    return cachedOrders;
  },

  /**
   * Get Orders by User ID or Customer Phone
   */
  async getOrdersByUser(userId?: string, phone?: string): Promise<Order[]> {
    const all = await this.getAllOrders();
    if (!userId && !phone) return all;

    const normPhone = phone ? phone.trim().replace(/[\s\-()]/g, "") : "";

    return all.filter((o) => {
      if (userId && o.userId === userId) return true;
      if (normPhone) {
        const oPhone = o.customer.phone.trim().replace(/[\s\-()]/g, "");
        if (oPhone.includes(normPhone) || normPhone.includes(oPhone)) return true;
      }
      return false;
    });
  },

  /**
   * Get Order by ID
   */
  async getOrderById(id: string): Promise<Order | null> {
    const memoryFound = cachedOrders.find((o) => o.id === id);
    if (memoryFound) return memoryFound;

    if (isDbConfigured()) {
      try {
        const queryPromise = Promise.resolve(
          supabaseServer
            .from("orders")
            .select("*, order_items(*)")
            .eq("id", id)
            .single()
        );

        const result: any = await withTimeout(queryPromise, 500);
        if (result && !result.error && result.data) {
          const fetched = mapDbRowToOrder(result.data, result.data.order_items);
          cachedOrders.unshift(fetched);
          return fetched;
        }
      } catch (err) {
        console.error("Database query failed in getOrderById:", err);
      }
    }

    return fallbackOrders.find((o) => o.id === id) || null;
  },

  /**
   * Get Order by Order Number
   */
  async getOrderByNumber(orderNumber: string): Promise<Order | null> {
    const memoryFound = cachedOrders.find((o) => o.orderNumber === orderNumber);
    if (memoryFound) return memoryFound;

    if (isDbConfigured()) {
      try {
        const queryPromise = Promise.resolve(
          supabaseServer
            .from("orders")
            .select("*, order_items(*)")
            .eq("order_number", orderNumber)
            .single()
        );

        const result: any = await withTimeout(queryPromise, 500);
        if (result && !result.error && result.data) {
          const fetched = mapDbRowToOrder(result.data, result.data.order_items);
          cachedOrders.unshift(fetched);
          return fetched;
        }
      } catch (err) {
        console.error("Database query failed in getOrderByNumber:", err);
      }
    }

    return fallbackOrders.find((o) => o.orderNumber === orderNumber) || null;
  },

  /**
   * Create new Customer Order and insert directly into Database
   */
  async createOrder(input: CreateOrderInput): Promise<{ order: Order; success: boolean }> {
    const id = `ord-${Date.now()}`;
    const orderNumber = `SG-${Math.floor(100000 + Math.random() * 900000)}`;

    const deliveryFee =
      input.customer.deliveryArea === "outside_dhaka"
        ? siteConfig.shipping.outsideDhakaFee
        : siteConfig.shipping.insideDhakaFee;

    // Resolve real product details and enforce positive integer quantities
    const allProducts = await productService.getAllProducts();
    const orderItems: OrderItem[] = input.items.map((item, idx) => {
      const foundProduct = allProducts.find((p) => p.id === item.productId);
      if (!foundProduct) {
        throw new Error(`Invalid product in order: ${item.productId}`);
      }
      if (foundProduct.inStock === false) {
        throw new Error(`"${foundProduct.name}" is currently out of stock.`);
      }
      const quantity = Math.max(1, Math.floor(Number(item.quantity) || 1));
      const price = getEffectivePrice(foundProduct).price;
      const productName = foundProduct.name;
      const productImage = foundProduct.images[0]?.url || "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80";

      return {
        id: `item-${id}-${idx}`,
        productId: item.productId,
        productName,
        productImage,
        price,
        quantity,
        total: price * quantity,
      };
    });

    const subtotal = orderItems.reduce((sum, item) => sum + item.total, 0);

    // Authoritative server-side coupon evaluation
    let discountAmount = 0;
    const cleanCoupon = input.couponCode?.trim().toUpperCase();
    if (cleanCoupon) {
      const matchedCoupon = siteConfig.coupons.find(
        (c) => c.code.toUpperCase() === cleanCoupon
      );
      if (matchedCoupon && (!matchedCoupon.minOrderAmount || subtotal >= matchedCoupon.minOrderAmount)) {
        discountAmount =
          matchedCoupon.discountType === "percentage"
            ? Math.round((subtotal * matchedCoupon.discountValue) / 100)
            : Math.min(subtotal, matchedCoupon.discountValue);
      }
    }

    const totalAmount = Math.max(0, subtotal - discountAmount + deliveryFee);

    const newOrder: Order = {
      id,
      orderNumber,
      userId: input.userId,
      customer: input.customer,
      items: orderItems,
      subtotal,
      discountAmount,
      deliveryFee,
      totalAmount,
      paymentMethod: input.paymentMethod || "cash_on_delivery",
      paymentStatus: input.paymentMethod === "cash_on_delivery" ? "pending" : "paid",
      orderStatus: "pending",
      appliedCoupon: discountAmount > 0 ? cleanCoupon : undefined,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    if (isDbConfigured()) {
      const orderRow = {
        id,
        order_number: orderNumber,
        user_id: input.userId || null,
        customer_name: input.customer.fullName,
        customer_phone: input.customer.phone,
        customer_email: input.customer.email || null,
        customer_address: input.customer.fullAddress,
        delivery_area: input.customer.deliveryArea,
        special_notes: input.customer.specialNotes || null,
        subtotal,
        discount_amount: discountAmount,
        delivery_fee: deliveryFee,
        total_amount: totalAmount,
        payment_method: input.paymentMethod || "cash_on_delivery",
        payment_status: input.paymentMethod === "cash_on_delivery" ? "pending" : "paid",
        order_status: "pending",
        applied_coupon: newOrder.appliedCoupon || null,
        created_at: newOrder.createdAt,
        updated_at: newOrder.updatedAt,
      };

      const orderRes = (await withTimeout(
        Promise.resolve(supabaseServer.from("orders").insert(orderRow)),
        4000
      )) as { error?: { message?: string } | null } | null;

      if (!orderRes || orderRes.error) {
        console.error("Database order insertion failed:", orderRes?.error || "Timeout");
        throw new Error("Unable to save your order right now. Please try again.");
      }

      const itemRows = orderItems.map((item) => ({
        id: item.id,
        order_id: id,
        product_id: item.productId,
        product_name: item.productName,
        product_image: item.productImage,
        price: item.price,
        quantity: item.quantity,
        total: item.total,
      }));

      const itemsRes = (await withTimeout(
        Promise.resolve(supabaseServer.from("order_items").insert(itemRows)),
        4000
      )) as { error?: { message?: string } | null } | null;

      if (!itemsRes || itemsRes.error) {
        console.error("Database order_items insertion failed:", itemsRes?.error || "Timeout");
        // Clean up orphan order row if items failed to save
        await supabaseServer.from("orders").delete().eq("id", id);
        throw new Error("Unable to save order items. Please try again.");
      }
    }

    // Update in-memory cache immediately after DB persistence succeeds
    cachedOrders = [newOrder, ...cachedOrders];
    fallbackOrders = [newOrder, ...fallbackOrders];
    lastDbOrdersSync = Date.now();

    return { order: newOrder, success: true };
  },

  /**
   * Update order fulfillment status in Database
   */
  async updateOrderStatus(id: string, status: Order["orderStatus"]): Promise<boolean> {
    const updatedAt = new Date().toISOString();

    // Immediately update memory cache
    const cacheIdx = cachedOrders.findIndex((o) => o.id === id);
    if (cacheIdx !== -1) {
      cachedOrders[cacheIdx].orderStatus = status;
      cachedOrders[cacheIdx].updatedAt = updatedAt;
    }

    const fallbackIdx = fallbackOrders.findIndex((o) => o.id === id);
    if (fallbackIdx !== -1) {
      fallbackOrders[fallbackIdx].orderStatus = status;
      fallbackOrders[fallbackIdx].updatedAt = updatedAt;
    }

    if (isDbConfigured()) {
      try {
        await supabaseServer
          .from("orders")
          .update({ order_status: status, updated_at: updatedAt })
          .eq("id", id);
      } catch (err) {
        console.error("Database order status update failed:", err);
      }
    }

    return true;
  },
};
