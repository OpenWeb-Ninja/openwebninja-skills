#!/usr/bin/env node
'use strict';

const { getApiKey, loadMeta, apiCall, fetchAll, writeOutput } = require('../../lib/utils');
const path = require('path');

const API_ID = 'realtime-bestbuy-data';

function printHelp() {
    console.log(`
Usage: node scrape.js --query <search> [options]

Search Best Buy products, get product details, reviews, similar products and trending products.

Required (varies by endpoint):
  --query         Search query (for /search)
  --product-id    Best Buy SKU (for /product-details, /product-reviews, /similar-products)

Optional:
  --endpoint      Endpoint: /search (default), /product-details, /product-reviews, /similar-products, /trending-products
  --count         Max results to fetch (default: 54)
  --format        json | csv (default: json)
  --output        Output file path (auto-generated if omitted)
  --sort-by       Search sort: best_match (default), best_seller, best_discount, price_low, price_high, top_rated, newest
                  Review sort: relevance (default), helpful, newest, oldest, highest_rating, lowest_rating
  --min-price     Min price in USD (for /search)
  --max-price     Max price in USD (for /search)
  --rating        Review star filter: all (default), 1-5 (for /product-reviews)
  --dry-run       Fetch first page only, print to console
  --max-calls     Safety cap on API calls (default: 50)
  --help          Show this help

Pages are fixed: 18 products per search page (page 1-100), 20 reviews per review page.
`);
}

function parseArgs(argv) {
    const args = {};
    for (let i = 2; i < argv.length; i++) {
        const arg = argv[i];
        if (arg === '--help') { args.help = true; continue; }
        if (arg === '--dry-run') { args.dryRun = true; continue; }
        if (arg.startsWith('--') && i + 1 < argv.length) {
            const key = arg.slice(2).replace(/-([a-z])/g, (_, c) => c.toUpperCase());
            args[key] = argv[++i];
        }
    }
    return args;
}

async function main() {
    const args = parseArgs(process.argv);
    if (args.help) { printHelp(); process.exit(0); }

    const endpoint = args.endpoint || '/search';
    const apiKey = getApiKey();
    const meta = loadMeta(API_ID);
    const host = meta.rapidapi_host || 'real-time-best-buy-data.p.rapidapi.com';
    const count = parseInt(args.count, 10) || 54;
    const format = args.format || 'json';
    const dryRun = !!args.dryRun;
    const maxCalls = parseInt(args.maxCalls, 10) || 50;

    const ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const outputPath = args.output || path.join('output', `${API_ID}_${ts}.${format}`);

    // ── Single-call endpoints ─────────────────────────────────────────────────
    if (['/product-details', '/similar-products', '/trending-products'].includes(endpoint)) {
        const params = {};
        if (endpoint !== '/trending-products') {
            if (!args.productId) { console.error(`Error: --product-id required for ${endpoint}`); process.exit(1); }
            params.product_id = args.productId;
        }
        const data = await apiCall(host, endpoint, params, apiKey, 'GET', null, API_ID);
        const d = data.data;
        const records = Array.isArray(d) ? d : (d ? [d] : [data]);
        if (dryRun) { console.log(JSON.stringify(records, null, 2)); return; }
        writeOutput(records, outputPath, format, { api: API_ID, endpoint, ...params, totalCalls: 1 });
        return;
    }

    // ── Product Reviews (paginated, 20 per page, reviews are data[]) ──────────
    if (endpoint === '/product-reviews') {
        if (!args.productId) { console.error('Error: --product-id required for /product-reviews'); process.exit(1); }
        const params = { product_id: args.productId };
        if (args.rating) params.rating = args.rating;
        if (args.sortBy) params.sort_by = args.sortBy;

        const { results, totalCallsMade } = await fetchAll({
            host, endpoint, params, apiKey, count,
            pagination: 'page_number', pageParam: 'page', pageSize: 20,
            resultsPath: 'data', dryRun, delay: 300, maxCalls, apiId: API_ID,
        });
        console.error(`${results.length} reviews in ${totalCallsMade} call(s).`);
        if (dryRun) { console.log(JSON.stringify(results.slice(0, 5), null, 2)); return; }
        writeOutput(results, outputPath, format, { api: API_ID, endpoint, productId: args.productId, totalCalls: totalCallsMade });
        return;
    }

    // ── Search (default, paginated, 18 per page) ──────────────────────────────
    if (endpoint !== '/search') { console.error(`Error: unknown endpoint ${endpoint}. Use --help for usage.`); process.exit(1); }
    if (!args.query) { console.error('Error: --query required for /search. Use --help for usage.'); process.exit(1); }
    const params = { query: args.query };
    if (args.sortBy) params.sort_by = args.sortBy;
    if (args.minPrice) params.min_price = args.minPrice;
    if (args.maxPrice) params.max_price = args.maxPrice;

    const { results, totalCallsMade } = await fetchAll({
        host, endpoint, params, apiKey, count,
        pagination: 'page_number', pageParam: 'page', pageSize: 18,
        resultsPath: 'data.products', dryRun, delay: 300, maxCalls, apiId: API_ID,
    });
    console.error(`${results.length} products in ${totalCallsMade} call(s).`);
    if (dryRun) { console.log(JSON.stringify(results.slice(0, 5), null, 2)); return; }
    writeOutput(results, outputPath, format, { api: API_ID, endpoint, query: args.query, totalCalls: totalCallsMade });
}

main().catch(e => { console.error(`Fatal: ${e.message}`); process.exit(1); });
