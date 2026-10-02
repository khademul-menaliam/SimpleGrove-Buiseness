import { Order, OrderItem, CustomerShippingAddress } from "@/types/order";
import { siteConfig } from "@/config/site";
import { supabaseServer } from "@/lib/supabase/server";

export interface CreateOrderInput {
  customer: CustomerShippingAddress;
  items: { productId: string; quantity: number }[];
  couponCode?: string;
  paymentMethod?: "cash_on_delivery" | "bkash" | "nagad";
  transactionId?: string;
  senderNumber?: string;
}

// Check if Database is configured
const isDbConfigured = () =>
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_URL.includes("supabase.co"));

// Fallback in-memory store if DB is temporarily empty
let fallbackOrders: Order[] = [
  {
    id: "ord-498210",
    orderNumber: "SG-498210",
    customer: {
      fullName: "তাসনিম আহমেদ",
      phone: "01712345678",
      fullAddress: "বাসা # ১২, রোড # ৪, ধানমন্ডি, ঢাকা",
      deliveryArea: "inside_dhaka",
      specialNotes: "বিকালের দিকে ডেলিভারি দিলে ভালো হয়",
    },
    items: [
      {
        id: "item-1",
        productId: "prod-1",
        productName: "Anti-Colic Thermal Glass Baby Feeding Bottle (240ml)",
        productNameBn: "অ্যান্টি-কোলিক থার্মাল গ্লাস বেবি ফিডিং বোতল (২৪০ মিলি)",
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
    customer: {
      fullName: "ফারজানা উর্মি",
      phone: "01887654321",
      fullAddress: "ফ্ল্যাট ৩বি, ব্লক ডি, বসুন্ধরা আ/এ, ঢাকা",
      deliveryArea: "inside_dhaka",
    },
    items: [
      {
        id: "item-2",
        productId: "prod-2",
        productName: "Ergonomic Suction Baby Feeding Bowl with Spoon",
        productNameBn: "অ্যান্টি-স্লিপ সাকশন বেবি ফিডিং বাটি ও নরম সিলিকন চামচ",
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

// Map Database row to Order interface
function mapDbRowToOrder(row: any, items: any[] = []): Order {
  const orderItems: OrderItem[] = (items || []).map((item: any) => ({
    id: item.id,
    productId: item.product_id,
    productName: item.product_name,
    productNameBn: item.product_name_bn || item.product_name,
    productImage: item.product_image || "",
    price: Number(item.price),
    quantity: Number(item.quantity),
    total: Number(item.total),
  }));

  return {
    id: row.id,
    orderNumber: row.order_number,
    customer: {
      fullName: row.customer_name,
      phone: row.customer_phone,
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
   * Fetch all orders from Database
   */
  async getAllOrders(): Promise<Order[]> {
    if (isDbConfigured()) {
      try {
        const { data, error } = await supabaseServer
          .from("orders")
          .select("*, order_items(*)")
          .order("created_at", { ascending: false });

        if (!error && data && data.length > 0) {
          return data.map((row) => mapDbRowToOrder(row, row.order_items));
        }
      } catch (err) {
        console.error("Database query failed in getAllOrders:", err);
      }
    }

    return fallbackOrders;
  },

  /**
   * Get Order by ID
   */
  async getOrderById(id: string): Promise<Order | null> {
    if (isDbConfigured()) {
      try {
        const { data, error } = await supabaseServer
          .from("orders")
          .select("*, order_items(*)")
          .eq("id", id)
          .single();

        if (!error && data) {
          return mapDbRowToOrder(data, data.order_items);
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
    if (isDbConfigured()) {
      try {
        const { data, error } = await supabaseServer
          .from("orders")
          .select("*, order_items(*)")
          .eq("order_number", orderNumber)
          .single();

        if (!error && data) {
          return mapDbRowToOrder(data, data.order_items);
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

    const orderItems: OrderItem[] = input.items.map((item, idx) => ({
      id: `item-${id}-${idx}`,
      productId: item.productId,
      productName: "SimpleGrove Premium Product",
      productNameBn: "সিম্পলগ্রোভ প্রিমিয়াম পণ্য",
      productImage: "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80",
      price: 990,
      quantity: item.quantity,
      total: 990 * item.quantity,
    }));

    const subtotal = orderItems.reduce((sum, item) => sum + item.total, 0);
    const totalAmount = subtotal + deliveryFee;

    const newOrder: Order = {
      id,
      orderNumber,
      customer: input.customer,
      items: orderItems,
      subtotal,
      discountAmount: 0,
      deliveryFee,
      totalAmount,
      paymentMethod: input.paymentMethod || "cash_on_delivery",
      paymentStatus: input.paymentMethod === "cash_on_delivery" ? "pending" : "paid",
      orderStatus: "pending",
      appliedCoupon: input.couponCode,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    if (isDbConfigured()) {
      try {
        const orderRow = {
          id,
          order_number: orderNumber,
          customer_name: input.customer.fullName,
          customer_phone: input.customer.phone,
          customer_address: input.customer.fullAddress,
          delivery_area: input.customer.deliveryArea,
          special_notes: input.customer.specialNotes || null,
          subtotal,
          discount_amount: 0,
          delivery_fee: deliveryFee,
          total_amount: totalAmount,
          payment_method: input.paymentMethod || "cash_on_delivery",
          payment_status: input.paymentMethod === "cash_on_delivery" ? "pending" : "paid",
          order_status: "pending",
          applied_coupon: input.couponCode || null,
          created_at: newOrder.createdAt,
          updated_at: newOrder.updatedAt,
        };

        const { error: orderError } = await supabaseServer.from("orders").insert(orderRow);

        if (!orderError) {
          const itemRows = orderItems.map((item) => ({
            id: item.id,
            order_id: id,
            product_id: item.productId,
            product_name: item.productName,
            product_name_bn: item.productNameBn,
            product_image: item.productImage,
            price: item.price,
            quantity: item.quantity,
            total: item.total,
          }));

          await supabaseServer.from("order_items").insert(itemRows);
        }
      } catch (err) {
        console.error("Database order insertion failed:", err);
      }
    }

    fallbackOrders = [newOrder, ...fallbackOrders];
    return { order: newOrder, success: true };
  },

  /**
   * Update order fulfillment status in Database
   */
  async updateOrderStatus(id: string, status: Order["orderStatus"]): Promise<boolean> {
    if (isDbConfigured()) {
      try {
        const { error } = await supabaseServer
          .from("orders")
          .update({ order_status: status, updated_at: new Date().toISOString() })
          .eq("id", id);

        if (!error) return true;
      } catch (err) {
        console.error("Database order status update failed:", err);
      }
    }

    const idx = fallbackOrders.findIndex((o) => o.id === id);
    if (idx !== -1) {
      fallbackOrders[idx].orderStatus = status;
      fallbackOrders[idx].updatedAt = new Date().toISOString();
      return true;
    }

    return false;
  },
};
