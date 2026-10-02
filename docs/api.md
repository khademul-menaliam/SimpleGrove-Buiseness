# API Reference

## 1. Get Products
- **Endpoint**: `GET /api/products`
- **Query Parameters**:
  - `category` (optional): Filter by category slug (e.g. `lampshade`, `combo`, `basket`, `vase`)
  - `search` (optional): Query keyword in English or Bengali
  - `sort` (optional): `price-asc`, `price-desc`, `popular`, `newest`
  - `minPrice` / `maxPrice` (optional): Numeric price constraints
  - `inStock` (optional): `true` or `false`
- **Response**:
  ```json
  {
    "success": true,
    "count": 8,
    "products": [...]
  }
  ```

---

## 2. Create Order
- **Endpoint**: `POST /api/orders`
- **Payload**:
  ```json
  {
    "customer": {
      "fullName": "তারিকুল ইসলাম",
      "phone": "017XXXXXXXX",
      "fullAddress": "বাসা নং ১২, রোড ৩, মিরপুর, ঢাকা",
      "deliveryArea": "inside_dhaka",
      "specialNotes": "ডেলিভারির আগে ফোন করবেন"
    },
    "items": [
      { "productId": "prod-1", "quantity": 1 }
    ],
    "couponCode": "BAMBOO50",
    "paymentMethod": "cash_on_delivery"
  }
  ```
- **Response**:
  ```json
  {
    "success": true,
    "order": {
      "id": "ord_1727850000000",
      "orderNumber": "BHD-498210",
      "subtotal": 2250,
      "discountAmount": 100,
      "deliveryFee": 80,
      "totalAmount": 2230,
      "orderStatus": "confirmed"
    }
  }
  ```
