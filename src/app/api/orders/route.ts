import { NextRequest, NextResponse } from "next/server";
import { orderService } from "@/services/order-service";
import { userService } from "@/services/user-service";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { customer, items, couponCode, paymentMethod, transactionId, senderNumber, userId } = body;

    if (!customer || !customer.fullName || !customer.phone || !customer.fullAddress) {
      return NextResponse.json(
        { success: false, error: "গ্রাহকের নাম, মোবাইল নম্বর এবং সম্পূর্ণ ঠিকানা আবশ্যক।" },
        { status: 400 }
      );
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { success: false, error: "কার্টে কোনো পণ্য পাওয়া যায়নি।" },
        { status: 400 }
      );
    }

    // Auto-link or auto-register customer account
    let resolvedUser = null;
    let resolvedUserId = userId;

    if (resolvedUserId) {
      resolvedUser = await userService.getUserById(resolvedUserId);
    }

    if (!resolvedUser) {
      resolvedUser = await userService.findOrCreateFromCheckout({
        fullName: customer.fullName,
        phone: customer.phone,
        email: customer.email,
        fullAddress: customer.fullAddress,
      });
      resolvedUserId = resolvedUser.id;
    }

    // Server-side authoritative validation and creation
    const { order, success } = await orderService.createOrder({
      userId: resolvedUserId,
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

    const response = NextResponse.json({ success, order, user: resolvedUser }, { status: 201 });

    // Set customer session cookie so they remain logged in
    if (resolvedUser) {
      response.cookies.set(
        "sg_customer_session",
        JSON.stringify({ userId: resolvedUser.id, token: `tok_${resolvedUser.id}` }),
        {
          httpOnly: false,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          maxAge: 60 * 60 * 24 * 30,
          path: "/",
        }
      );
    }

    return response;
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "অর্ডার প্রক্রিয়াকরণে ব্যর্থ হয়েছে।";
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
      { success: false, error: "অর্ডার লোড করতে ব্যর্থ হয়েছে।" },
      { status: 500 }
    );
  }
}
