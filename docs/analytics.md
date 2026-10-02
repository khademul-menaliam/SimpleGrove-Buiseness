# Analytics & Meta Pixel Implementation

## Overview

The application features an decoupled analytics abstraction layer located in `src/lib/analytics/`.

## Events Supported

| Event Name | Trigger Location | Payload |
|---|---|---|
| `PageView` | Route change in client navigation | URL, Page title |
| `ViewContent` | Product detail page mount | Product ID, SKU, Name, Category, Price in BDT |
| `AddToCart` | Product card / Detail add-to-cart | Product ID, SKU, Value, Quantity |
| `InitiateCheckout` | Checkout page mount | Array of product IDs, Total amount, Number of items |
| `Purchase` | Server-confirmed order completion | Order Number, Item IDs, Total value in BDT |
| `Search` | Catalog header search | Search query string |

## Meta Pixel Integration

Configure `NEXT_PUBLIC_META_PIXEL_ID` in `.env.local` to activate live tracking.
