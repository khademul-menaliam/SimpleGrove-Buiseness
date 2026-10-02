import { Order, OrderItem, CustomerShippingAddress } from "@/types/order";
import { siteConfig } from "@/config/site";
import { products } from "@/data/products";

export interface CreateOrderInput {
  customer: CustomerShippingAddress;
  items: { productId: string; quantity: number }[];
  couponCode?: string;
  paymentMethod?: "cash_on_delivery" | "bkash" | "nagad";
  transactionId?: string;
  senderNumber?: string;
}

// Stateful orders storage
const storeOrders: Order[] = [
  {
    id: "ord-498210",
    orderNumber: "BHD-498210",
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
        productId: "bamboo-cone-pendant-01",
        productName: "Talla Bamboo Cone Pendant Lamp",
        productNameBn: "তল্লা বাঁশ শঙ্কু পেন্ডেন্ট ল্যাম্পশেড",
        productImage: "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=800&q=80",
        price: 1540,
        quantity: 2,
        total: 3080,
      }
    ],
    subtotal: 3080,
    discountAmount: 0,
    deliveryFee: 80,
    totalAmount: 3160,
    paymentMethod: "cash_on_delivery",
    paymentStatus: "pending",
    orderStatus: "confirmed",
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "ord-498209",
    orderNumber: "BHD-498209",
    customer: {
      fullName: "ফারজানা উর্মি",
      phone: "01887654321",
      fullAddress: "ফ্ল্যাট ৩বি, ব্লক ডি, বসুন্ধরা আ/এ, ঢাকা",
      deliveryArea: "inside_dhaka",
    },
    items: [
      {
        id: "item-2",
        productId: "bamboo-spiral-floor-02",
        productName: "Bamboo Spiral Floor Lamp Shade",
        productNameBn: "হাতে বোনা সর্পিল ব্যাম্বু ফ্লোর ল্যাম্পশেড",
        productImage: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80",
        price: 2250,
        quantity: 1,
        total: 2250,
      }
    ],
    subtotal: 2250,
    discountAmount: 0,
    deliveryFee: 80,
    totalAmount: 2330,
    paymentMethod: "bkash",
    paymentStatus: "paid",
    orderStatus: "delivered",
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "ord-498208",
    orderNumber: "BHD-498208",
    customer: {
      fullName: "ডা. তামান্না তিথি",
      phone: "01911223344",
      fullAddress: "বাড়ি # ৪৫, জিইসি মোড়, নাসিরাবাদ, চট্টগ্রাম",
      deliveryArea: "outside_dhaka",
    },
    items: [
      {
        id: "item-3",
        productId: "cane-woven-hanging-03",
        productName: "Artisanal Woven Cane Chandelier",
        productNameBn: "প্রিমিয়াম বেতের নান্দনিক কারুকাজ ঝুলন্ত ল্যাম্প",
        productImage: "https://images.unsplash.com/photo-1540932239986-30128078f3c5?auto=format&fit=crop&w=800&q=80",
        price: 2850,
        quantity: 1,
        total: 2850,
      }
    ],
    subtotal: 2850,
    discountAmount: 100,
    deliveryFee: 150,
    totalAmount: 2900,
    paymentMethod: "cash_on_delivery",
    paymentStatus: "pending",
    orderStatus: "shipped",
    appliedCoupon: "BAMBOO50",
    createdAt: new Date(Date.now() - 3600000 * 48).toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

/**
 * Order Service Layer
 * Performs authoritative server-side price, coupon, and shipping calculation
 */
export const orderService = {
  async calculateOrder(input: {
    items: { productId: string; quantity: number }[];
    deliveryArea: "inside_dhaka" | "outside_dhaka";
    couponCode?: string;
  }) {
    let subtotal = 0;
    const validatedItems: OrderItem[] = [];

    for (const item of input.items) {
      const product = products.find((p) => p.id === item.productId);
      if (!product) continue;

      const itemTotal = product.price * item.quantity;
      subtotal += itemTotal;

      validatedItems.push({
        id: `item-${Date.now()}-${item.productId}`,
        productId: product.id,
        productName: product.name,
        productNameBn: product.nameBn,
        productImage: product.images[0]?.url || "",
        price: product.price,
        quantity: item.quantity,
        total: itemTotal,
      });
    }

    // Authoritative Shipping Calculation
    const totalQty = input.items.reduce((acc, curr) => acc + curr.quantity, 0);
    let deliveryFee =
      input.deliveryArea === "inside_dhaka"
        ? siteConfig.shipping.insideDhakaFee
        : siteConfig.shipping.outsideDhakaFee;

    // Free delivery if condition met
    if (totalQty >= siteConfig.shipping.freeShippingMinQty && input.couponCode?.toUpperCase() === "ECOFREE") {
      deliveryFee = 0;
    }

    // Coupon discount calculation
    let discountAmount = 0;
    if (input.couponCode) {
      const matchedCoupon = siteConfig.coupons.find(
        (c) => c.code.toUpperCase() === input.couponCode?.toUpperCase()
      );
      if (matchedCoupon) {
        if (matchedCoupon.discountType === "fixed") {
          discountAmount = matchedCoupon.discountValue;
        } else {
          discountAmount = Math.round((subtotal * matchedCoupon.discountValue) / 100);
        }
      }
    }

    const totalAmount = Math.max(0, subtotal - discountAmount + deliveryFee);

    return {
      items: validatedItems,
      subtotal,
      discountAmount,
      deliveryFee,
      totalAmount,
    };
  },

  async createOrder(input: CreateOrderInput): Promise<Order> {
    const calculation = await this.calculateOrder({
      items: input.items,
      deliveryArea: input.customer.deliveryArea,
      couponCode: input.couponCode,
    });

    const orderNumber = `BHD-${Date.now().toString().slice(-6)}`;

    const newOrder: Order = {
      id: `ord_${Date.now()}`,
      orderNumber,
      customer: input.customer,
      items: calculation.items,
      subtotal: calculation.subtotal,
      discountAmount: calculation.discountAmount,
      deliveryFee: calculation.deliveryFee,
      totalAmount: calculation.totalAmount,
      paymentMethod: input.paymentMethod || "cash_on_delivery",
      paymentStatus: input.paymentMethod === "cash_on_delivery" ? "pending" : "pending",
      transactionId: input.transactionId,
      senderNumber: input.senderNumber,
      orderStatus: "confirmed",
      appliedCoupon: input.couponCode,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    storeOrders.unshift(newOrder);
    return newOrder;
  },

  async getAllOrders(): Promise<Order[]> {
    return storeOrders;
  },

  async getOrderById(id: string): Promise<Order | null> {
    return storeOrders.find((o) => o.id === id || o.orderNumber === id) || null;
  },

  async updateOrderStatus(
    orderId: string,
    status: Order["orderStatus"]
  ): Promise<Order | null> {
    const idx = storeOrders.findIndex(
      (o) => o.id === orderId || o.orderNumber === orderId
    );
    if (idx === -1) return null;

    storeOrders[idx] = {
      ...storeOrders[idx],
      orderStatus: status,
      updatedAt: new Date().toISOString(),
    };

    return storeOrders[idx];
  },
};

