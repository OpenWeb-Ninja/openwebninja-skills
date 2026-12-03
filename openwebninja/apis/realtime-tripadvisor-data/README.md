# realtime-tripadvisor-data

> Full OpenAPI spec: https://openwebninja.s3.us-east-1.amazonaws.com/portal/openapi/realtime_tripadvisor_data.yaml

**Host:** `real-time-tripadvisor-data.p.rapidapi.com`
**Notes:** Two kinds of id. A city or region has a `geo_id` (the `location_id` of a `type: geo` result of /location-search, or the number after `-g` in a Tripadvisor URL), taken by the three city searches. A hotel, restaurant or attraction has a `location_id` (the number after `-d` in a Tripadvisor URL), taken by /location-details, /location-photos and /location-reviews. Every list endpoint returns the results array itself (`data[]`). Sponsored listings are left out.

## Endpoints

### GET /location-search
Location Search — Search Tripadvisor cities, hotels, restaurants and attractions by name, 10 per page. A city returns the geo id the city searches take; any other result the location id of Location Details and Location Reviews.

**Required:**
- `query` (string) Example: `statue of liberty`

**Optional:**
- `location_type` (string, default: all) — values: all, geo, hotel, restaurant, attraction, tour
- `page` (integer, default: 1) — range: 1-101

**Pagination:** page_number (param: `page`, max 101)
**Page size:** fixed 10
**Response path:** `data` (results array, `data[]`)
**Key fields:** location_id, name, type, rating, review_count, parent_name, description, photo, url

---

### GET /hotels-search
Hotels Search — List the hotels of a city or region, 30 per page, with ratings, ranking, prices and amenities. Prices are per night with fees, for Tripadvisor's default stay. With a price filter only hotels priced in the range come back, so a page can hold fewer than 30.

**Required:**
- `geo_id` (string) Example: `60763` (New York City), `187147` (Paris)

**Optional:**
- `min_rating` (string) — values: 1, 2, 3, 4, 5
- `min_price` (string) — USD per night with fees. Example: `100`
- `max_price` (string) — USD per night with fees. Example: `150`
- `is_travelers_choice` (string, default: false) — values: false, true
- `sort_by` (string, default: traveler_ranked) — values: traveler_ranked, best_value, price_low, distance (`distance` lists the hotels nearest the city center first)
- `page` (integer, default: 1)

**Pagination:** page_number (param: `page`)
**Page size:** fixed 30
**Response path:** `data` (hotels array, `data[]`)
**Key fields:** location_id, name, rating, review_count, ranking, ranking_position, price, price_from_usd, accommodation_type, address, city, neighborhood, latitude, longitude, phone_number, amenities, description, photo, url

---

### GET /restaurants-search
Restaurants Search — List the restaurants of a city or region, 30 per page, with ratings, ranking, cuisines and price level.

**Required:**
- `geo_id` (string) Example: `60763`

**Optional:**
- `cuisine_id` (string) — comma-separated Tripadvisor cuisine ids. Examples: `4617` (Italian), `5086` (French), `5473` (Japanese)
- `price_level` (string) — comma-separated, values: cheap_eats, mid_range, fine_dining
- `sort_by` (string, default: featured) — values: featured, top_rated
- `page` (integer, default: 1) — range: 1-333

**Pagination:** page_number (param: `page`, max 333)
**Page size:** fixed 30
**Response path:** `data` (restaurants array, `data[]`)
**Key fields:** location_id, name, rating, review_count, ranking, price_level, cuisines, establishment_types, open_status, address, postal_code, country, latitude, longitude, phone_number, menu_url, has_delivery, has_reservation, travelers_choice_award, photo, url, position

---

### GET /attractions-search
Attractions Search — List the things to do in a city or region, 30 per page, with ratings, categories, ticket prices and Travelers' Choice awards.

**Required:**
- `geo_id` (string) Example: `187147`

**Optional:**
- `category_id` (string) — comma-separated Tripadvisor category ids. Examples: `49` (Museums), `47` (Sights & Landmarks), `57` (Nature & Parks)
- `min_rating` (string) — values: 2, 3, 4, 5
- `is_travelers_choice` (string, default: false) — values: false, true
- `sort_by` (string, default: traveler_favorites) — values: traveler_favorites, traveler_ranked
- `page` (integer, default: 1)

**Pagination:** page_number (param: `page`)
**Page size:** fixed 30
**Response path:** `data` (attractions array, `data[]`)
**Key fields:** location_id, name, rating, review_count, categories, description, min_ticket_price, open_status, travelers_choice_award, photo, url, position

---

### GET /location-details
Location Details — Get the full details of a Tripadvisor hotel, restaurant or attraction by its location id.

**Required:**
- `location_id` (string) Example: `478965` (Gallaghers Steakhouse), `10679074` (LUMA Hotel Times Square), `188151` (Eiffel Tower)

**Pagination:** none
**Response path:** `data`
**Key fields:** location_id, name, type, rating, review_count, ranking, description, address, city, neighborhoods, latitude, longitude, phone_number, website, email, price_level, price_min, price_max, cuisines, amenities, hours (sun … sat), open_status, is_closed, min_ticket_price, ticket_product_count, photo_count, photos, url

---

### GET /location-photos
Location Photos — Get the photos of a Tripadvisor hotel, restaurant or attraction, 50 per page, at full size, with caption and who added each one. The first page starts with the main photo.

**Required:**
- `location_id` (string) Example: `188151`

**Optional:**
- `page` (integer, default: 1)

**Pagination:** page_number (param: `page`)
**Page size:** fixed 50 (page 1 also starts with the main photo)
**Response path:** `data` (photos array, `data[]`)
**Key fields:** photo_id, url, width, height, caption, media_type, source, author_name, location_id

---

### GET /location-reviews
Location Reviews — Get the traveler reviews of a Tripadvisor hotel, restaurant or attraction, 20 per page, newest first, with owner responses.

**Required:**
- `location_id` (string) Example: `478965`

**Optional:**
- `language` (string, default: en) — a language code, or `all` for every language. Examples: `fr`, `es`, `all`
- `rating` (string) — comma-separated, values: 1, 2, 3, 4, 5
- `trip_type` (string) — comma-separated, values: family, couples, solo, business, friends
- `query` (string) — only reviews mentioning this keyword. Example: `breakfast`
- `sort_by` (string, default: newest) — values: newest, detailed
- `page` (integer, default: 1)

**Pagination:** page_number (param: `page`)
**Page size:** fixed 20
**Response path:** `data` (reviews array, `data[]`)
**Key fields:** review_id, review_title, review_text, review_rating, published_date, review_datetime_utc, review_language, original_language, travel_date, trip_type, helpful_votes, photo_count, review_url, author_id, author_name, author_username, author_url, author_avatar, author_location, author_contributions, owner_response_text, owner_response_date, owner_response_author, location_id

---
