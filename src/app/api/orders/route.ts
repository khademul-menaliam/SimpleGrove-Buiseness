import { NextRequest, NextResponse } from "next/server";
import { orderService } from "@/services/order-service";
import { userService } from "@/services/user-service";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { customer, items, couponCode, paymentMethod, transactionId, senderNumber, userId } = body;

    // 1. Strict Authentication Enforcement: Prevent Unauthenticated & Spam Orders
    if (!userId) {
      return NextResponse.json(
        {
          success: false,
          error: "Authentication required. Please sign in or register to securely place your order.",
        },
        { status: 401 }
      );
    }

    const resolvedUser = await userService.getUserById(userId);
    if (!resolvedUser) {
      return NextResponse.json(
        {
          success: false,
          error: "Valid user account not found. Please log in again to place your order.",
        },
        { status: 401 }
      );
    }

    if (resolvedUser.status === "suspended") {
      return NextResponse.json(
        {
          success: false,
          error: "Your account is currently suspended. Please contact customer support.",
        },
        { status: 403 }
      );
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

    // 3. Server-side authoritative order creation linked to verified user
    const { order, success } = await orderService.createOrder({
      userId: resolvedUser.id,
      customer: {
        ...customer,
        email: customer.email || resolvedUser.email,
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
    const userId = searchParams.get("userId");
    const phone = searchParams.get("phone");

    let orders;
    if (userId || phone) {
      orders = await orderService.getOrdersByUser(userId || undefined, phone || undefined);
    } else {
      orders = await orderService.getAllOrders();
    }

    return NextResponse.json({ success: true, orders });
  } catch {
    return NextResponse.json(
      { success: false, error: "Failed to fetch orders." },
      { status: 500 }
    );
  }
}
