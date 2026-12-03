# realtime-target-data Recipes

## 1. Search Target products and export to CSV

```bash
node --env-file=.env apis/realtime-target-data/scrape.js \
  --query "coffee maker" --count 48 --sort-by best_seller --format csv
```

Exports up to 48 best-selling coffee makers (2 pages of 24) with price, list price, discount, rating and TCIN to a CSV file.

## 2. Get product details for a TCIN

```bash
node --env-file=.env apis/realtime-target-data/scrape.js \
  --endpoint /product-details --tcin 1012764581 --format json
```

Fetches the full product: prices, rating breakdown, specifications, images, variants, shipping and pickup availability, and the most recent reviews.

## 3. Fetch the lowest-rated reviews of a product

```bash
node --env-file=.env apis/realtime-target-data/scrape.js \
  --endpoint /product-reviews --tcin 95005148 --sort-by lowest_rating --count 60 --format csv
```

Retrieves up to 60 reviews (3 pages of 20), worst first, with verified-purchase flags, helpful votes and any brand reply. For a product sold in variants, pass its `parent_tcin` to get the reviews of every variant.

## 4. Browse a category with a price filter

```bash
node --env-file=.env apis/realtime-target-data/scrape.js \
  --endpoint /products-by-category --category-id 5xteg --min-price 20 --max-price 100 \
  --sort-by top_rated --count 48 --format json
```

Fetches up to 48 top-rated headphones (category `5xteg`, the part after `N-` in the target.com category URL) priced $20-$100.

## 5. Find the Target stores near a ZIP code, then one store's details

```bash
node --env-file=.env apis/realtime-target-data/scrape.js \
  --endpoint /store-locator --zipcode 10001 --format csv

node --env-file=.env apis/realtime-target-data/scrape.js \
  --endpoint /store-details --store-id 3412 --format json
```

Lists the nearest stores with address, phone, distance and opening hours for the next 7 days, then gets one store's location, hours and services.

## 6. Compare Target and Walmart prices for the same product

```bash
node --env-file=.env apis/realtime-target-data/scrape.js \
  --query "keurig k-mini" --count 5 --dry-run

node --env-file=.env apis/realtime-walmart-data/scrape.js \
  --query "keurig k-mini" --count 5 --dry-run
```

Searches Target and Walmart for the same product to compare prices and discounts side by side.
