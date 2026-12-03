# Tripadvisor Data — Recipes

## 1. Find a city's geo id

```bash
node --env-file=.env apis/realtime-tripadvisor-data/scrape.js \
  --query "lisbon" --location-type geo --dry-run
```

Prints the matching cities and regions; the `location_id` of the right one is the `geo_id` that /hotels-search, /restaurants-search and /attractions-search take.

## 2. Hotels of a city in a price range, as CSV

```bash
node --env-file=.env apis/realtime-tripadvisor-data/scrape.js \
  --endpoint /hotels-search --geo-id 60763 --min-price 100 --max-price 300 --count 60 --format csv
```

Exports up to 60 New York City hotels priced $100-$300 per night with fees, in traveler ranking order, with rating, ranking, price, address, coordinates and amenities. With a price filter a page can hold fewer than 30 hotels.

## 3. Top-rated Italian restaurants of a city

```bash
node --env-file=.env apis/realtime-tripadvisor-data/scrape.js \
  --endpoint /restaurants-search --geo-id 187147 --cuisine-id 4617 --sort-by top_rated \
  --count 60 --format csv
```

Fetches up to 60 Italian restaurants in Paris (2 pages of 30), top-rated first, with rating, ranking, price level, cuisines, phone, delivery and reservation flags.

## 4. Museums of a city that won Travelers' Choice

```bash
node --env-file=.env apis/realtime-tripadvisor-data/scrape.js \
  --endpoint /attractions-search --geo-id 187147 --category-id 49 --is-travelers-choice true \
  --count 30 --format json
```

Lists Paris museums with a Travelers' Choice award, with rating, categories and minimum ticket price.

## 5. A location's details, then its business travelers' reviews

```bash
node --env-file=.env apis/realtime-tripadvisor-data/scrape.js \
  --endpoint /location-details --location-id 478965 --format json

node --env-file=.env apis/realtime-tripadvisor-data/scrape.js \
  --endpoint /location-reviews --location-id 478965 --trip-type business --count 40 --format csv
```

Gets the full profile (ranking, contact, hours, price range, cuisines), then up to 40 of the newest reviews by business travelers with owner responses.

## 6. Every photo of an attraction

```bash
node --env-file=.env apis/realtime-tripadvisor-data/scrape.js \
  --endpoint /location-photos --location-id 188151 --count 100 --format csv
```

Fetches up to 100 full-size Eiffel Tower photos (50 per page, page 1 starts with the main photo) with caption, size and who added each one.

## 7. Multi-API chain: Tripadvisor + Yelp reputation of the same restaurant

```bash
# Tripadvisor reviews of Gallaghers Steakhouse (New York)
node --env-file=.env apis/realtime-tripadvisor-data/scrape.js \
  --endpoint /location-reviews --location-id 478965 --count 40 \
  --output output/gallaghers_tripadvisor.json

# The same restaurant on Yelp
node --env-file=.env apis/yelp-business-data/scrape.js \
  --endpoint /business-reviews --business-id "gallaghers-steakhouse-new-york" --count 40 \
  --output output/gallaghers_yelp.json
```

Pulls the restaurant's reviews from both platforms to compare traveler and local sentiment.
