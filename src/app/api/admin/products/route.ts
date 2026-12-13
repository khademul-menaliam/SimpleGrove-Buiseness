import { NextRequest, NextResponse } from "next/server";
import { productService } from "@/services/product-service";
import { revalidatePath } from "next/cache";
import { verifyAdminSession, unauthorizedResponse } from "@/lib/admin-auth";

export async function GET(req: NextRequest) {
  try {
    const auth = await verifyAdminSession(req);
    if (!auth.authenticated) return unauthorizedResponse(auth.error);

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || undefined;
    const category = searchParams.get("category") || undefined;
    const includeInactive = searchParams.get("includeInactive") !== "false";

    const products = await productService.getAllProducts({
      search,
      category,
      includeInactive,
    });
    return NextResponse.json({ success: true, products });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "An error occurred";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await verifyAdminSession(req);
    if (!auth.authenticated) return unauthorizedResponse(auth.error);

    const body = await req.json();
    if (!body.name || body.price === undefined) {
      return NextResponse.json(
        { success: false, message: "Product title and price are required" },
        { status: 400 }
      );
    }

    const created = await productService.createProduct(body);

    // Invalidate frontend cache immediately for real-time updates
    try {
      revalidatePath("/");
      revalidatePath("/shop");
      revalidatePath("/flash-sale");
      revalidatePath("/combo-offers");
      revalidatePath("/best-sellers");
      revalidatePath("/trending");
    } catch {}

    return NextResponse.json({ success: true, product: created });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "An error occurred";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const auth = await verifyAdminSession(req);
    if (!auth.authenticated) return unauthorizedResponse(auth.error);

    const body = await req.json();
    const { id, ...updates } = body;
    if (!id) {
      return NextResponse.json({ success: false, message: "Product ID is required" }, { status: 400 });
    }

    const updated = await productService.updateProduct(id, updates);
    if (!updated) {
      return NextResponse.json({ success: false, message: "Product not found" }, { status: 404 });
    }

    // Invalidate frontend cache immediately
    try {
      revalidatePath("/");
      revalidatePath("/shop");
      if (updated.slug) revalidatePath(`/products/${updated.slug}`);
      revalidatePath("/flash-sale");
      revalidatePath("/combo-offers");
      revalidatePath("/best-sellers");
      revalidatePath("/trending");
    } catch {}

    return NextResponse.json({ success: true, product: updated });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "An error occurred";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const auth = await verifyAdminSession(req);
    if (!auth.authenticated) return unauthorizedResponse(auth.error);

    const body = await req.json();
    const { id, ...toggles } = body;
    if (!id) {
      return NextResponse.json({ success: false, message: "Product ID is required" }, { status: 400 });
    }

    const updated = await productService.updateProduct(id, toggles);
    if (!updated) {
      return NextResponse.json({ success: false, message: "Product not found" }, { status: 404 });
    }

    // Invalidate frontend cache immediately
    try {
      revalidatePath("/");
      revalidatePath("/shop");
      if (updated.slug) revalidatePath(`/products/${updated.slug}`);
      revalidatePath("/flash-sale");
      revalidatePath("/combo-offers");
      revalidatePath("/best-sellers");
      revalidatePath("/trending");
    } catch {}

    return NextResponse.json({ success: true, product: updated });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "An error occurred";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const auth = await verifyAdminSession(req);
    if (!auth.authenticated) return unauthorizedResponse(auth.error);

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, message: "Product ID is required" }, { status: 400 });
    }

    const deleted = await productService.deleteProduct(id);

    try {
      revalidatePath("/");
      revalidatePath("/shop");
      revalidatePath("/flash-sale");
      revalidatePath("/combo-offers");
    } catch {}

    return NextResponse.json({ success: deleted });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "An error occurred";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
