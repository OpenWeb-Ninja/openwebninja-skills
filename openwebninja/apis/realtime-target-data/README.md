# realtime-target-data

> Full OpenAPI spec: https://openwebninja.s3.us-east-1.amazonaws.com/portal/openapi/realtime_target_data.yaml

**Host:** `real-time-target-data.p.rapidapi.com`
**Notes:** target.com (US), prices in USD. Products are keyed by TCIN, the number after `A-` in a target.com product URL. Sponsored listings are excluded from search and category results.

## Endpoints

### GET /search
Product Search — Search Target products by keyword, with sort and price filters. Each page returns up to 24 products, sponsored listings excluded.

**Required:**
- `query` (string) Example: `wireless headphones`

**Optional:**
- `min_price` (string) — only products priced at or above this amount, in USD. Example: `10`
- `max_price` (string) — only products priced at or below this amount, in USD. Example: `50`
- `sort_by` (string, default: relevance) — values: relevance, price_low, price_high, top_rated, best_seller, newest
- `page` (integer, default: 1) — range: 1-50

**Pagination:** page_number (param: `page`, max 50)
**Page size:** fixed 24 (no page-size param)
**Response path:** `data` (products in `data.products[]`, plus `data.total_results`)
**Key fields:** tcin, title, brand, price, list_price, price_display, currency, price_type, discount_percent, rating, rating_count, image, url, type, badge, dpci, parent_tcin

---

### GET /products-by-category
Products By Category — Get the Target products in a category by its category id, with sort and price filters. Each page returns up to 24 products, sponsored listings excluded.

**Required:**
- `category_id` (string) — the part after `N-` in a target.com category URL, such as `5xteg` in `/c/headphones-electronics-tech/-/N-5xteg`. Example: `5xteg`

**Optional:**
- `min_price` (string) — USD. Example: `10`
- `max_price` (string) — USD. Example: `50`
- `sort_by` (string, default: featured) — values: featured, price_low, price_high, top_rated, best_seller, newest
- `page` (integer, default: 1) — range: 1-50

**Pagination:** page_number (param: `page`, max 50)
**Page size:** fixed 24 (no page-size param)
**Response path:** `data` (products in `data.products[]`, plus `data.total_results`)
**Key fields:** same product fields as /search

---

### GET /product-details
Product Details — Get the full details of a Target product by its TCIN: prices, ratings, description, specifications, images, variants, availability and recent reviews.

**Required:**
- `tcin` (string) — the `tcin` of Product Search or the number after `A-` in a target.com product URL. Example: `1012764581`

**Pagination:** none
**Response path:** `data`
**Key fields:** tcin, title, brand, price, list_price, price_display, currency, discount_percent, min_price, max_price, rating, rating_count, review_count, recommended_percentage, rating_breakdown (five_star … one_star), description, highlights, specifications (name, value), image, images, url, category, categories, availability (is_sold_out, is_shipping_available, is_store_pickup_available, is_scheduled_delivery_available, source), has_free_shipping, purchase_limit, dimensions, variant_count, selected_variant, variants (tcin, attributes, price, list_price, image, url, is_sold_out, is_shipping_available, is_store_pickup_available), recent_reviews (review_id, title, text, rating, date, author), dpci, upc, parent_tcin

---

### GET /product-reviews
Product Reviews — Get the customer reviews of a Target product by its TCIN, 20 per page. Sort by date, helpfulness or rating, and filter by star rating.

**Required:**
- `tcin` (string) — for a product sold in variants, its `parent_tcin` gives the reviews of every variant. Example: `95005148`

**Optional:**
- `rating` (string, default: all) — values: all, 1, 2, 3, 4, 5
- `sort_by` (string, default: newest) — values: newest, helpful, highest_rating, lowest_rating
- `page` (integer, default: 1) — range: 1-50

**Pagination:** page_number (param: `page`, max 50)
**Page size:** fixed 20 (no page-size param)
**Response path:** `data` (reviews in `data.reviews[]`, plus `data.tcin`, `data.total_results`)
**Key fields:** review_id, title, text, rating, date, author, verified_purchase, incentivized, recommended, helpful_votes, not_helpful_votes, photos, seller_response

---

### GET /store-locator
Store Locator — Find the Target stores nearest to a US ZIP code: address, phone, distance, time zone, opening hours for the next 7 days and store page.

**Required:**
- `zipcode` (string) Example: `10001`

**Pagination:** none
**Response path:** `data` (stores in `data.stores[]`, plus `data.zipcode`)
**Key fields:** store_id, name, status, address, city, state, zipcode, phone, distance_miles, timezone, hours, url

---

### GET /store-details
Store Details — Get the details of a Target store by its store id: address, phone, location, time zone, opening hours for the next 7 days, services and store page.

**Required:**
- `store_id` (string) — the `store_id` of Store Locator. Example: `3412`

**Pagination:** none
**Response path:** `data`
**Key fields:** store_id, name, status, address, city, state, zipcode, phone, latitude, longitude, timezone, hours (day, date, open, close), features, url

---
