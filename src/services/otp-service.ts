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
      return { success: false, message: "অনুগ্রহ করে একটি সঠিক ইমেইল ঠিকানা দিন।" };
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
          message: `অনুগ্রহ করে ${remainingSeconds} সেকেন্ড পর পুনরায় চেষ্টা করুন।`,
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
            message: `আপনি ওটিপি অনুরোধের সীমা অতিক্রম করেছেন। অনুগ্রহ করে ${windowRemainingMinutes} মিনিট পর চেষ্টা করুন।`,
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
        message: sendResult.message || "ইমেইলে ওটিপি পাঠানো সম্ভব হয়নি।",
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
      message: "আপনার ইমেইলে ৬-ডিজিটের ভেরিফিকেশন কোড পাঠানো হয়েছে।",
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
      return { success: false, message: "ইমেইল ও ওটিপি কোড আবশ্যক।" };
    }

    const record = otpStore.get(email);
    if (!record) {
      return {
        success: false,
        message: "কোনো সক্রিয় ওটিপি পাওয়া যায়নি। অনুগ্রহ করে নতুন ওটিপি নিন।",
      };
    }

    const now = Date.now();

    // Check expiration
    if (now > record.expiresAt) {
      otpStore.delete(email);
      return {
        success: false,
        message: "ওটিপি কোডের মেয়াদ উত্তীর্ণ হয়ে গেছে। নতুন কোড অনুরোধ করুন।",
      };
    }

    // Check brute force attempts
    if (record.attempts >= MAX_FAILED_ATTEMPTS) {
      otpStore.delete(email);
      return {
        success: false,
        message: "অতিরিক্ত ভুল প্রচেষ্টার কারণে ওটিপি বাতিল করা হয়েছে। নতুন কোড নিন।",
      };
    }

    if (record.code !== cleanCode) {
      record.attempts += 1;
      const remainingAttempts = MAX_FAILED_ATTEMPTS - record.attempts;
      return {
        success: false,
        message: `ভুল ওটিপি কোড! আপনার আর ${remainingAttempts} বার চেষ্টা করার সুযোগ আছে।`,
      };
    }

    // OTP Verified successfully! Remove from active store
    otpStore.delete(email);
    return { success: true, message: "ওটিপি সফলভাবে যাচাই হয়েছে!" };
  },
};
