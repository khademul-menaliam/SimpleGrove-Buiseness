/**
 * Cloudinary Media Storage Helper
 */

export const cloudinaryConfig = {
  cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "",
  apiKey: process.env.CLOUDINARY_API_KEY || "",
  apiSecret: process.env.CLOUDINARY_API_SECRET || "",
};

export function getOptimizedImageUrl(
  publicIdOrUrl: string,
  options?: { width?: number; height?: number; quality?: string | number }
): string {
  if (!publicIdOrUrl) return "/brand/logo.svg";

  // If already an absolute URL (e.g. lh3 or unsplash), return as is
  if (publicIdOrUrl.startsWith("http://") || publicIdOrUrl.startsWith("https://")) {
    return publicIdOrUrl;
  }

  const { width = 800, quality = "auto" } = options || {};
  const cloud = cloudinaryConfig.cloudName;
  if (!cloud) return publicIdOrUrl;

  return `https://res.cloudinary.com/${cloud}/image/upload/w_${width},q_${quality},f_auto/${publicIdOrUrl}`;
}
