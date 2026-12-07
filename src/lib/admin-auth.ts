import { NextRequest, NextResponse } from "next/server";
import { userService } from "@/services/user-service";
import { User } from "@/types/user";

export async function verifyAdminSession(req: NextRequest): Promise<{ authenticated: boolean; user?: User; error?: string }> {
  try {
    const cookie = req.cookies.get("sg_customer_session")?.value;
    if (!cookie) {
      return { authenticated: false, error: "Unauthorized: Missing active session." };
    }

    let userId: string | null = null;
    try {
      const parsed = JSON.parse(cookie);
      userId = parsed.userId;
    } catch {
      return { authenticated: false, error: "Unauthorized: Invalid session payload." };
    }

    if (!userId) {
      return { authenticated: false, error: "Unauthorized: Missing user identity." };
    }

    const user = await userService.getUserById(userId);
    if (!user || user.role !== "admin" || user.status !== "active") {
      return { authenticated: false, error: "Forbidden: Administrator role required." };
    }

    return { authenticated: true, user };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Authentication error";
    return { authenticated: false, error: message };
  }
}

export function unauthorizedResponse(message = "Unauthorized: Administrator privileges required.") {
  return NextResponse.json({ success: false, message }, { status: 401 });
}
