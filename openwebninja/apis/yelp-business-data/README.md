# yelp-business-data

> ⚠️ **Known Limitations:** Name matching across platforms is unreliable for complex business names.

> Full OpenAPI spec: https://openwebninja.s3.us-east-1.amazonaws.com/portal/openapi/yelp_business_data.yaml

**Host:** `red-flower-business-data.p.rapidapi.com`
**Notes:** /business-search is offset-paginated via `start` (number of results to skip). /business-reviews is page-based (`page`, up to 10 reviews per page; `num_pages` fetches several pages in one call), reviews in `data.reviews[]`.

## Endpoints

### GET /business-search
Business Search — Search for Yelp businesses by query / keyword and location. Returns Yelp's search results 10 businesses per page, in Yelp's order; use the start parameter to page through them (0, 10, 20, ...). Results can be sorted (sort_by) and filtered by price range (price_range) and category (categories).

**Required:**
- `query` (string)
- `location` (string) Example: `San Francisco, CA, USA`

**Optional:**
- `sort_by` (string, default: RECOMMENDED) — values: RECOMMENDED, HIGHEST_RATED, REVIEW_COUNT. HIGHEST_RATED sorts by rating. **Currently not supported:** REVIEW_COUNT is accepted but ignored; Yelp answers its default (recommended) order for it.
- `start` (integer, default: 0) Example: `0`
- `price_range` (string) — comma delimited list of $, $$, $$$, $$$$.
- `categories` (string) — comma delimited list of Yelp category aliases (the alias field of a business category). Example: `sushi`
- `yelp_domain` (string, default: yelp.com) — values: yelp.com, yelp.com.au, yelp.co.nz, ms.yelp.my, yelp.cz, yelp.dk, yelp.de, yelp.at, de.yelp.ch, en.yelp.be, yelp.ca, en.yelp.com.hk, en.yelp.my, en.yelp.com.ph, yelp.ie, yelp.com.sg, en.yelp.ch, yelp.co.uk, yelp.com.ar, yelp.cl, yelp.es, yelp.com.mx, fil.yelp.com.ph, yelp.fr, fr.yelp.ca, fr.yelp.ch, fr.yelp.be, yelp.no, yelp.pl, yelp.pot, yelp.com.br, fi.yelp.fi, sv.yelp.fi, yelp.se, yelp.com.tr, yelp.co.jp, zh.yelp.com.hk, yelp.com.tw

**Pagination:** offset (param: `start`)

---

### GET /business-details
Business Details — Fetch a single or multiple business details from Yelp.

**Required:**
- `business_id` (string)

**Optional:**
- `yelp_domain` (string, default: yelp.com) — values: yelp.com, yelp.com.au, yelp.co.nz, ms.yelp.my, yelp.cz, yelp.dk, yelp.de, yelp.at, de.yelp.ch, en.yelp.be, yelp.ca, en.yelp.com.hk, en.yelp.my, en.yelp.com.ph, yelp.ie, yelp.com.sg, en.yelp.ch, yelp.co.uk, yelp.com.ar, yelp.cl, yelp.es, yelp.com.mx, fil.yelp.com.ph, yelp.fr, fr.yelp.ca, fr.yelp.ch, fr.yelp.be, yelp.no, yelp.pl, yelp.pot, yelp.com.br, fi.yelp.fi, sv.yelp.fi, yelp.se, yelp.com.tr, yelp.co.jp, zh.yelp.com.hk, yelp.com.tw

**Pagination:** none
**Response path:** `data`
**Key fields:** id, alias, name, address, country, phone, website, menu_url, business_page_link, yelp_menu, price_range, rating, review_count, photo, owner_name, owner_photo_url, owner_biography, categories, operation_hours, popular_dishes, neighborhoods

---

### GET /business-reviews
Business Reviews — Fetch a single or multiple business review pages from Yelp (each page includes up to 10 reviews).

**Required:**
- `business_id` (string)

**Optional:**
- `page` (integer, default: 1) Example: `1`
- `page_size` (integer, default: 10) Example: `10`
- `num_pages` (integer, default: 1) Example: `1`
- `sort` (string, default: BEST_MATCH) — values: BEST_MATCH, NEWEST, OLDEST, HIGHEST_RATED, LOWEST_RATED, ELITES
- `query` (string) — Return reviews matching a text query
- `language` (string, default: en) Example: `en`

**Pagination:** page_number (param: `page`, up to 10 reviews per page)
**Response path:** `data` (reviews in `data.reviews[]`, plus `data.total`, `data.review_languages`)
**Key fields:** business_id, business_name, review_id, review_rating, review_text, review_datetime_utc, review_language, review_photos, review_feedback_counts (useful, funny, cool), review_reaction_counts (helpful, thanks, love_this, oh_no), author_id, author_name, author_location, business_owner_replies

---
