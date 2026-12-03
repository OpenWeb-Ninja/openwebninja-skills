# realtime-bestbuy-data

> Full OpenAPI spec: https://openwebninja.s3.us-east-1.amazonaws.com/portal/openapi/realtime_bestbuy_data.yaml

**Host:** `real-time-best-buy-data.p.rapidapi.com`
**Notes:** bestbuy.com (US), prices in USD. Products are keyed by SKU (`product_id`, the number after `/sku/` in a bestbuy.com product URL). Sponsored listings are excluded from search results.

## Endpoints

### GET /search
Product Search — Search Best Buy products by keyword, with sort and price filters. Each page returns up to 18 products, sponsored listings excluded.

**Required:**
- `query` (string) Example: `laptop`

**Optional:**
- `min_price` (string) — only products priced at or above this amount, in USD. Example: `300`
- `max_price` (string) — only products priced at or below this amount, in USD. Example: `500`
- `sort_by` (string, default: best_match) — values: best_match, best_seller, best_discount, price_low, price_high, top_rated, newest
- `page` (integer, default: 1) — range: 1-100

**Pagination:** page_number (param: `page`, max 100)
**Page size:** fixed 18 (no page-size param)
**Response path:** `data` (products in `data.products[]`, plus `data.total_results`)
**Key fields:** product_id, title, brand, price, list_price, rating, review_count, image, url, condition, model, upc, bsin

---

### GET /product-details
Product Details — Get the full details of a Best Buy product by its SKU: price, regular price and savings, rating, description, features, specifications, images, variants and availability.

**Required:**
- `product_id` (string) — the `product_id` of Product Search or the number after `/sku/` in a bestbuy.com product URL. Example: `6668412`

**Pagination:** none
**Response path:** `data`
**Key fields:** product_id, title, brand, price, list_price, savings, currency, rating, review_count, recommended_percentage, description, features (title, description), included_items, specifications (name, value), images, url, availability, condition, color, model, upc, variants (product_id, url, name, value, status)

---

### GET /product-reviews
Product Reviews — Get the customer reviews of a Best Buy product by its SKU, 20 per page. Sort them or filter by star rating.

**Required:**
- `product_id` (string) Example: `6668412`

**Optional:**
- `rating` (string, default: all) — values: all, 1, 2, 3, 4, 5
- `sort_by` (string, default: relevance) — values: relevance, helpful, newest, oldest, highest_rating, lowest_rating
- `page` (integer, default: 1)

**Pagination:** page_number (param: `page`)
**Page size:** fixed 20 (no page-size param)
**Response path:** `data` (the reviews array itself, `data[]`)
**Key fields:** review_id, product_id, title, text, rating, date, author, verified_purchase, recommended, helpful_votes, not_helpful_votes, photos, seller_response

---

### GET /similar-products
Similar Products — Get the products similar to a Best Buy product by its SKU, as Best Buy recommends them on its product page.

**Required:**
- `product_id` (string) Example: `6668412`

**Pagination:** none
**Response path:** `data` (the products array itself, `data[]`)
**Key fields:** same product fields as /search

---

### GET /trending-products
Trending Products — Get the products trending on Best Buy right now, with prices, ratings, model numbers and UPCs. No parameters.

**Pagination:** none
**Response path:** `data` (the products array itself, `data[]`)
**Key fields:** same product fields as /search

---
