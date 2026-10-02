import crypto from "crypto";

/**
 * Hash a plain-text password with PBKDF2 and a random salt
 */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derivedKey = crypto.pbkdf2Sync(password, salt, 1000, 64, "sha512").toString("hex");
  return `${salt}:${derivedKey}`;
}

/**
 * Verify a plain-text password against a stored PBKDF2 hash
 */
export function verifyPassword(password: string, storedHash: string): boolean {
  try {
    if (!storedHash || !storedHash.includes(":")) {
      return false;
    }
    const [salt, key] = storedHash.split(":");
    if (!salt || !key) return false;
    const derivedKey = crypto.pbkdf2Sync(password, salt, 1000, 64, "sha512").toString("hex");
    return key === derivedKey;
  } catch (err) {
    console.error("verifyPassword error:", err);
    return false;
  }
}

/**
 * Generate a simple secure random session token
 */
export function generateToken(): string {
  return crypto.randomBytes(32).toString("hex");
}
