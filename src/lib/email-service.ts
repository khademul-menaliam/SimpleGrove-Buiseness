import nodemailer from "nodemailer";

interface SendEmailParams {
  toEmail: string;
  toName?: string;
  subject: string;
  textPart: string;
  htmlPart: string;
}

export async function sendEmail({
  toEmail,
  toName = "Customer",
  subject,
  textPart,
  htmlPart,
}: SendEmailParams): Promise<{ success: boolean; message?: string; simulated?: boolean }> {
  const host = process.env.SMTP_HOST || "in-v3.mailjet.com";
  const port = parseInt(process.env.SMTP_PORT || "587", 10);
  const secure = process.env.SMTP_SECURE === "true" || port === 465;
  const user = process.env.SMTP_USER || process.env.MAILJET_API_KEY;
  const pass = process.env.SMTP_PASS || process.env.MAILJET_SECRET_KEY;
  const fromEmail = process.env.SMTP_FROM_EMAIL || process.env.MAILJET_FROM_EMAIL || "support@simplegrove.com";
  const fromName = process.env.SMTP_FROM_NAME || process.env.MAILJET_FROM_NAME || "SimpleGrove Support";

  // If SMTP/Mailjet credentials are not configured or still placeholders, log to console for development
  if (!user || !pass || user.includes("your_") || pass.includes("your_")) {
    console.info(`[SMTP Simulation Mode] To: ${toEmail} | Subject: "${subject}" | Content: ${textPart}`);
    return {
      success: true,
      simulated: true,
      message: "SMTP / Mailjet keys not set in .env.local. OTP logged to terminal for testing.",
    };
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: {
        user,
        pass,
      },
      tls: {
        rejectUnauthorized: process.env.NODE_ENV === "production",
      },
    });

    const info = await transporter.sendMail({
      from: `"${fromName}" <${fromEmail}>`,
      to: `"${toName}" <${toEmail}>`,
      subject,
      text: textPart,
      html: htmlPart,
    });

    console.info(`[SMTP Sent] MessageId: ${info.messageId} to ${toEmail}`);
    return { success: true };
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to send email via SMTP";
    console.error("SMTP Delivery Error:", msg);
    return { success: false, message: msg };
  }
}

/**
 * Send OTP Verification Email with responsive HTML design
 */
export async function sendOtpEmail(
  email: string,
  otpCode: string,
  purpose: "register" | "login" | "reset_password" = "register"
): Promise<{ success: boolean; message?: string; simulated?: boolean }> {
  const purposeTitle =
    purpose === "register"
      ? "Account Registration Verification Code"
      : purpose === "reset_password"
      ? "Password Reset Verification"
      : "Login Verification";

  const subject = `[SimpleGrove] Your OTP Verification Code: ${otpCode}`;

  const textPart = `Your SimpleGrove OTP verification code is: ${otpCode}. This code is valid for 5 minutes. Please do not share this code with anyone.`;

  const htmlPart = `
    <div style="max-width: 520px; margin: 0 auto; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #EAE0D5;">
      <div style="background-color: #1B4332; padding: 24px; text-align: center;">
        <h1 style="color: #F8F9FA; font-size: 22px; margin: 0; letter-spacing: 0.5px;">SimpleGrove</h1>
        <p style="color: #D4AF37; font-size: 12px; margin: 4px 0 0; text-transform: uppercase; font-weight: bold;">Pure Lifestyle Essentials</p>
      </div>
      <div style="padding: 32px 24px; text-align: center; color: #2D3748;">
        <h2 style="font-size: 18px; margin: 0 0 12px; color: #1B4332;">${purposeTitle}</h2>
        <p style="font-size: 14px; line-height: 1.6; color: #4A5568; margin: 0 0 24px;">
          Please enter the following 6-digit security code to verify your account:
        </p>
        <div style="background: #F4EBE1; border: 2px dashed #B08968; border-radius: 12px; padding: 18px; display: inline-block; margin: 0 auto 24px;">
          <span style="font-size: 32px; font-weight: 800; letter-spacing: 6px; color: #1B4332; font-family: monospace;">${otpCode}</span>
        </div>
        <p style="font-size: 12px; color: #718096; margin: 0;">
          ⏱️ This code is valid for <strong>5 minutes</strong>. Do not share it with anyone.
        </p>
      </div>
      <div style="background-color: #F7FAFC; padding: 16px 24px; text-align: center; border-top: 1px solid #EDF2F7; font-size: 11px; color: #A0AEC0;">
        © 2026 SimpleGrove Bangladesh. All rights reserved.
      </div>
    </div>
  `;

  return sendEmail({
    toEmail: email,
    subject,
    textPart,
    htmlPart,
  });
}
