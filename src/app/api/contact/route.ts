import { NextRequest, NextResponse } from "next/server";

// In-memory rate limiting map: IP -> array of timestamps
const rateLimitMap = new Map<string, number[]>();

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "unknown-ip";
    const now = Date.now();
    const windowMs = 5 * 60 * 1000; // 5 minutes
    const maxRequests = 5; // Max 5 inquiries per 5 minutes per IP

    // Clean old timestamps
    const timestamps = (rateLimitMap.get(ip) || []).filter((time) => now - time < windowMs);

    if (timestamps.length >= maxRequests) {
      return NextResponse.json(
        {
          success: false,
          message: "Too many messages sent. Please wait a few minutes before submitting another inquiry.",
        },
        { status: 429 }
      );
    }

    const body = await req.json();
    const { fullName, phone, email, location, message, honeypot } = body;

    // Honeypot bot protection
    if (honeypot) {
      return NextResponse.json({ success: true, message: "Inquiry received." });
    }

    if (!fullName || !phone || !message) {
      return NextResponse.json(
        { success: false, message: "Name, phone, and message are required." },
        { status: 400 }
      );
    }

    // Record timestamp for rate-limiting
    timestamps.push(now);
    rateLimitMap.set(ip, timestamps);

    return NextResponse.json({
      success: true,
      message: "Your inquiry has been received successfully. Our team will contact you shortly!",
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Error processing request";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
