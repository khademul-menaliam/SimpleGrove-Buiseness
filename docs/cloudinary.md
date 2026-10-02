# Cloudinary Media Storage Guide

## Media Delivery

Cloudinary handles product media optimization, format conversion (WebP/AVIF), and responsive resizing.

### Helper Module: `src/lib/cloudinary/index.ts`
```ts
import { getOptimizedImageUrl } from "@/lib/cloudinary";

const imageUrl = getOptimizedImageUrl("bamboo_lamp_hero_01", { width: 800 });
```

Binary uploads are routed directly to Cloudinary; Supabase only stores metadata such as `cloudinary_public_id` and image dimensions.
