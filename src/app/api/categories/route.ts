import { NextResponse } from "next/server";
import { productService } from "@/services/product-service";

export const dynamic = "force-dynamic";
export const revalidate = 300;

export async function GET() {
  try {
    const categories = await productService.getAllCategories();
    return NextResponse.json(
      { success: true, categories },
      {
        headers: {
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600",
        },
      }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to load categories";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
