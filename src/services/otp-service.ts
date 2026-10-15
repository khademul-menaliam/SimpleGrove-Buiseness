import { sendOtpEmail } from "@/lib/mailjet";
import { normalizeEmail } from "./user-service";

interface OtpRecord {
  code: string;
  email: string;
  expiresAt: number; // timestamp ms
  attempts: number;
  lastSentAt: number;
  requestCountInWindow: number;
  windowStart: number;
}

// In-memory store for OTP records
const otpStore = new Map<string, OtpRecord>();

// Configuration constants
const OTP_EXPIRY_MS = 5 * 60 * 1000; // 5 minutes
const COOLDOWN_MS = 60 * 1000; // 60 seconds
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_REQUESTS_PER_WINDOW = 4; // Max 4 OTPs per 15 mins
const MAX_FAILED_ATTEMPTS = 4; // Max 4 failed verify attempts

export const otpService = {
  /**
   * Request and send a new OTP with rate limiting & cooldown
   */
  async requestOtp(
    rawEmail: string,
    purpose: "register" | "login" | "reset_password" = "register"
  ): Promise<{
    success: boolean;
    message?: string;
    cooldownRemaining?: number;
    simulated?: boolean;
    expiresInSeconds?: number;
  }> {
    const email = normalizeEmail(rawEmail);
    if (!email || !email.includes("@")) {
      return { success: false, message: "Please provide a valid email address." };
    }

    const now = Date.now();
    const existing = otpStore.get(email);

    if (existing) {
      // 1. Check Cooldown (60 seconds)
      const timeSinceLastSent = now - existing.lastSentAt;
      if (timeSinceLastSent < COOLDOWN_MS) {
        const remainingSeconds = Math.ceil((COOLDOWN_MS - timeSinceLastSent) / 1000);
        return {
          success: false,
          message: `Please wait ${remainingSeconds} seconds before requesting a new OTP.`,
          cooldownRemaining: remainingSeconds,
        };
      }

      // 2. Check 15-minute Rate Limit Window
      if (now - existing.windowStart < RATE_LIMIT_WINDOW_MS) {
        if (existing.requestCountInWindow >= MAX_REQUESTS_PER_WINDOW) {
          const windowRemainingMinutes = Math.ceil(
            (RATE_LIMIT_WINDOW_MS - (now - existing.windowStart)) / 60000
          );
          return {
            success: false,
            message: `You have reached the maximum OTP request limit. Please try again in ${windowRemainingMinutes} minutes.`,
          };
        }
      } else {
        // Reset window
        existing.windowStart = now;
        existing.requestCountInWindow = 0;
      }
    }

    // Generate 6-digit OTP
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = now + OTP_EXPIRY_MS;

    // Send email via Mailjet
    const sendResult = await sendOtpEmail(email, code, purpose);
    if (!sendResult.success) {
      return {
        success: false,
        message: sendResult.message || "Unable to send verification OTP email.",
      };
    }

    // Record in memory store
    const record: OtpRecord = {
      code,
      email,
      expiresAt,
      attempts: 0,
      lastSentAt: now,
      requestCountInWindow: existing
        ? now - existing.windowStart < RATE_LIMIT_WINDOW_MS
          ? existing.requestCountInWindow + 1
          : 1
        : 1,
      windowStart: existing && now - existing.windowStart < RATE_LIMIT_WINDOW_MS ? existing.windowStart : now,
    };

    otpStore.set(email, record);

    return {
      success: true,
      message: "A 6-digit verification code has been sent to your email.",
      simulated: sendResult.simulated,
      expiresInSeconds: 300,
    };
  },

  /**
   * Verify an OTP code against stored record
   */
  async verifyOtp(rawEmail: string, code: string): Promise<{ success: boolean; message?: string }> {
    const email = normalizeEmail(rawEmail);
    const cleanCode = code.trim();

    if (!email || !cleanCode) {
      return { success: false, message: "Email and OTP code are required." };
    }

    const record = otpStore.get(email);
    if (!record) {
      return {
        success: false,
        message: "No active OTP found. Please request a new verification code.",
      };
    }

    const now = Date.now();

    // Check expiration
    if (now > record.expiresAt) {
      otpStore.delete(email);
      return {
        success: false,
        message: "OTP code has expired. Please request a new code.",
      };
    }

    // Check brute force attempts
    if (record.attempts >= MAX_FAILED_ATTEMPTS) {
      otpStore.delete(email);
      return {
        success: false,
        message: "Too many failed attempts. This OTP is invalidated. Please request a new code.",
      };
    }

    if (record.code !== cleanCode) {
      record.attempts += 1;
      const remainingAttempts = MAX_FAILED_ATTEMPTS - record.attempts;
      return {
        success: false,
        message: `Invalid OTP code. You have ${remainingAttempts} attempts remaining.`,
      };
    }

    // OTP Verified successfully! Remove from active store
    otpStore.delete(email);
    return { success: true, message: "OTP verified successfully!" };
  },
};
