import { NextRequest, NextResponse } from "next/server";
import { orderService } from "@/services/order-service";
import { userService } from "@/services/user-service";
import { getSessionFromRequest } from "@/lib/session";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { customer, items, couponCode, paymentMethod, transactionId, senderNumber } = body;

    // 1. Optional User Resolution from signed session cookie (Authenticated or Guest Checkout)
    const session = getSessionFromRequest(request);
    let resolvedUser = null;
    if (session?.userId) {
      resolvedUser = await userService.getUserById(session.userId);
      if (resolvedUser?.status === "suspended") {
        return NextResponse.json(
          {
            success: false,
            error: "Your account is currently suspended. Please contact customer support.",
          },
          { status: 403 }
        );
      }
    }

    // 2. Validate Order Information
    if (!customer || !customer.fullName || !customer.phone || !customer.fullAddress) {
      return NextResponse.json(
        { success: false, error: "Customer name, mobile number, and complete address are required." },
        { status: 400 }
      );
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { success: false, error: "No items found in cart." },
        { status: 400 }
      );
    }

    // 3. Server-side authoritative order creation (linked to user if signed in, or guest)
    const { order, success } = await orderService.createOrder({
      userId: resolvedUser?.id,
      customer: {
        ...customer,
        email: customer.email || resolvedUser?.email,
      },
      items,
      couponCode,
      paymentMethod,
      transactionId,
      senderNumber,
    });

    return NextResponse.json({ success, order, user: resolvedUser }, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to process order.";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const orderNumber = searchParams.get("orderNumber");
    const phone = searchParams.get("phone");

    // Safe single-order lookup for Track My Order & Customer Invoice
    if (orderNumber) {
      const cleanOrderNo = orderNumber.trim();
      const matched =
        (await orderService.getOrderByNumber(cleanOrderNo)) ||
        (await orderService.getOrderById(cleanOrderNo));

      if (!matched) {
        return NextResponse.json(
          { success: false, error: "Order not found. Please check your Order Number." },
          { status: 404 }
        );
      }

      if (phone) {
        const normInput = phone.replace(/\D/g, "").slice(-11);
        const normOrder = (matched.customer?.phone || "").replace(/\D/g, "").slice(-11);
        if (!normInput || normInput !== normOrder) {
          return NextResponse.json(
            { success: false, error: "Phone number does not match this Order Number." },
            { status: 403 }
          );
        }
      } else {
        return NextResponse.json(
          { success: false, error: "Phone number is required to verify order access." },
          { status: 400 }
        );
      }

      return NextResponse.json({ success: true, order: matched });
    }

    // Listing orders requires a valid signed session; never expose all orders publicly
    const session = getSessionFromRequest(request);
    if (!session) {
      return NextResponse.json(
        { success: false, error: "Unauthorized: Please sign in to view your orders." },
        { status: 401 }
      );
    }

    const user = await userService.getUserById(session.userId);
    const orders = await orderService.getOrdersByUser(session.userId, user?.phone);

    return NextResponse.json({ success: true, orders });
  } catch {
    return NextResponse.json(
      { success: false, error: "Failed to fetch orders." },
      { status: 500 }
    );
  }
}
