import { NextRequest, NextResponse } from "next/server";
import { orderService } from "@/services/order-service";
import { verifyAdminSession, unauthorizedResponse } from "@/lib/admin-auth";

export async function GET(req: NextRequest) {
  try {
    const auth = await verifyAdminSession(req);
    if (!auth.authenticated) return unauthorizedResponse(auth.error);

    const { searchParams } = new URL(req.url);
    const fresh = searchParams.get("fresh") === "1";
    const orders = await orderService.getAllOrders({ forceRefresh: fresh });
    return NextResponse.json({ success: true, orders });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "An error occurred";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const auth = await verifyAdminSession(req);
    if (!auth.authenticated) return unauthorizedResponse(auth.error);

    const body = await req.json();
    const { orderId, status } = body;
    if (!orderId || !status) {
      return NextResponse.json({ success: false, message: "orderId and status are required" }, { status: 400 });
    }

    const updated = await orderService.updateOrderStatus(orderId, status);
    if (!updated) {
      return NextResponse.json({ success: false, message: "Order not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, order: updated });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "An error occurred";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
