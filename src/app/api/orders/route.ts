import { NextRequest, NextResponse } from "next/server";
import { orderService } from "@/services/order-service";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { customer, items, couponCode, paymentMethod, transactionId, senderNumber } = body;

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

    // Server-side authoritative validation and creation
    const order = await orderService.createOrder({
      customer,
      items,
      couponCode,
      paymentMethod,
      transactionId,
      senderNumber,
    });

    return NextResponse.json({ success: true, order }, { status: 201 });
  } catch {
    return NextResponse.json(
      { success: false, error: "অর্ডার প্রক্রিয়াকরণে ব্যর্থ হয়েছে।" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const orders = await orderService.getAllOrders();
    return NextResponse.json({ success: true, orders });
  } catch {
    return NextResponse.json(
      { success: false, error: "অর্ডার লোড করতে ব্যর্থ হয়েছে।" },
      { status: 500 }
    );
  }
}
