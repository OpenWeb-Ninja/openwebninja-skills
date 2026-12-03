# realtime-bestbuy-data Recipes

## 1. Search Best Buy products in a price range and export to CSV

```bash
node --env-file=.env apis/realtime-bestbuy-data/scrape.js \
  --query "laptop" --min-price 300 --max-price 500 --sort-by best_discount --count 54 --format csv
```

Exports up to 54 laptops priced $300-$500 (3 pages of 18), biggest discount first, with price, regular price, rating, model and UPC.

## 2. Get product details for a SKU

```bash
node --env-file=.env apis/realtime-bestbuy-data/scrape.js \
  --endpoint /product-details --product-id 6668412 --format json
```

Fetches the full product: price, regular price and savings, features, every specification, images, variants and availability.

## 3. Fetch the 1-star reviews of a product

```bash
node --env-file=.env apis/realtime-bestbuy-data/scrape.js \
  --endpoint /product-reviews --product-id 6668412 --rating 1 --sort-by newest --count 40 --format csv
```

Retrieves up to 40 of the newest 1-star reviews (2 pages of 20) with verified-purchase and recommendation flags and helpful votes, for complaint mining.

## 4. Products similar to a SKU

```bash
node --env-file=.env apis/realtime-bestbuy-data/scrape.js \
  --endpoint /similar-products --product-id 6668412 --format csv
```

Returns the products Best Buy recommends as similar on the product page, with prices, ratings, model numbers and UPCs, for competitor sets.

## 5. What is trending on Best Buy right now

```bash
node --env-file=.env apis/realtime-bestbuy-data/scrape.js \
  --endpoint /trending-products --format csv --output output/bestbuy_trending.csv
```

One call returning the products trending on Best Buy now, with prices and ratings. Rerun daily to track movement.

## 6. Compare Best Buy and Target prices for the same product

```bash
node --env-file=.env apis/realtime-bestbuy-data/scrape.js \
  --query "airpods pro" --count 5 --dry-run

node --env-file=.env apis/realtime-target-data/scrape.js \
  --query "airpods pro" --count 5 --dry-run
```

Searches Best Buy and Target for the same product to compare prices side by side. To match listings exactly, compare Best Buy's `upc` with the `upc` of Target's `/product-details`.
