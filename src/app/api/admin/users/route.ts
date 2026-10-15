import { NextRequest, NextResponse } from "next/server";
import { userService } from "@/services/user-service";

export async function GET() {
  try {
    const customers = await userService.getAllUsersWithStats();
    return NextResponse.json({ success: true, customers });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to load customers";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, phone, password, role, defaultAddress } = body;

    if (!name || !email || !phone) {
      return NextResponse.json(
        { success: false, message: "Name, email, and phone number are required." },
        { status: 400 }
      );
    }

    const result = await userService.createUser({
      name,
      email,
      phone,
      password,
      role: role || "customer",
      defaultAddress,
    });

    if (result.error || !result.user) {
      return NextResponse.json({ success: false, message: result.error || "Failed to create user." }, { status: 400 });
    }

    return NextResponse.json({ success: true, message: "Customer created successfully!", user: result.user });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
