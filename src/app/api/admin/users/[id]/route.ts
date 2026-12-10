import { NextRequest, NextResponse } from "next/server";
import { userService } from "@/services/user-service";
import { verifyAdminSession, unauthorizedResponse } from "@/lib/admin-auth";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await verifyAdminSession(req);
  if (!auth.authenticated) {
    return unauthorizedResponse(auth.error);
  }

  try {
    const { id } = await params;
    const customer = await userService.getUserDetails(id);

    if (!customer) {
      return NextResponse.json({ success: false, message: "Customer not found." }, { status: 404 });
    }

    return NextResponse.json({ success: true, customer });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to load customer details";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await verifyAdminSession(req);
  if (!auth.authenticated) {
    return unauthorizedResponse(auth.error);
  }

  try {
    const { id } = await params;
    const body = await req.json();
    const { name, email, phone, defaultAddress, status, newPassword } = body;

    if (newPassword && newPassword.length >= 6) {
      await userService.updatePassword(id, newPassword);
    }

    const updated = await userService.updateUser(id, {
      name,
      email,
      phone,
      defaultAddress,
      status,
    });

    if (!updated) {
      return NextResponse.json({ success: false, message: "Customer not found." }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: "Customer updated successfully!", customer: updated });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to update customer";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
