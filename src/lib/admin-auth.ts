import { NextRequest, NextResponse } from "next/server";
import { userService } from "@/services/user-service";
import { User } from "@/types/user";
import { getSessionFromRequest } from "@/lib/session";

export async function verifyAdminSession(req: NextRequest): Promise<{ authenticated: boolean; user?: User; error?: string }> {
  try {
    const session = getSessionFromRequest(req);
    if (!session) {
      return { authenticated: false, error: "Unauthorized: Missing or invalid session." };
    }

    const user = await userService.getUserById(session.userId);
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
