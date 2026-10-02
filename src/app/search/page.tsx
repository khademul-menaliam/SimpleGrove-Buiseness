"use client";

import { useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";

function SearchRedirectContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const q = searchParams.get("q") || searchParams.get("search") || "";
    if (q) {
      router.replace(`/shop?search=${encodeURIComponent(q)}`);
    } else {
      router.replace("/shop");
    }
  }, [router, searchParams]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-20 text-center flex flex-col items-center justify-center min-h-[50vh]">
      <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
      <p className="text-muted-olive font-medium text-sm">
        Redirecting to shop catalog...
      </p>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-20 text-center flex flex-col items-center justify-center min-h-[50vh]">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
          <p className="text-muted-olive font-medium text-sm">Loading...</p>
        </div>
      }
    >
      <SearchRedirectContent />
    </Suspense>
  );
}
