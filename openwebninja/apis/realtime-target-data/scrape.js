#!/usr/bin/env node
'use strict';

const { getApiKey, loadMeta, apiCall, fetchAll, writeOutput } = require('../../lib/utils');
const path = require('path');

const API_ID = 'realtime-target-data';

function printHelp() {
    console.log(`
Usage: node scrape.js --query <search> [options]

Search Target products, browse categories, get product details and reviews, and find stores.

Required (varies by endpoint):
  --query         Search query (for /search)
  --category-id   Target category id, the part after N- in a category URL, e.g. 5xteg (for /products-by-category)
  --tcin          Target product id (TCIN) (for /product-details, /product-reviews)
  --zipcode       US ZIP code (for /store-locator)
  --store-id      Target store id (for /store-details)

Optional:
  --endpoint      Endpoint: /search (default), /products-by-category, /product-details, /product-reviews, /store-locator, /store-details
  --count         Max results to fetch (default: 48)
  --format        json | csv (default: json)
  --output        Output file path (auto-generated if omitted)
  --sort-by       Search sort: relevance, price_low, price_high, top_rated, best_seller, newest
                  Category sort: featured, price_low, price_high, top_rated, best_seller, newest
                  Review sort: newest (default), helpful, highest_rating, lowest_rating
  --min-price     Min price in USD (search/category)
  --max-price     Max price in USD (search/category)
  --rating        Review star filter: all (default), 1-5 (for /product-reviews)
  --dry-run       Fetch first page only, print to console
  --max-calls     Safety cap on API calls (default: 50)
  --help          Show this help

Pages are fixed: 24 products per search/category page, 20 reviews per review page (page 1-50).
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
    const host = meta.rapidapi_host || 'real-time-target-data.p.rapidapi.com';
    const count = parseInt(args.count, 10) || 48;
    const format = args.format || 'json';
    const dryRun = !!args.dryRun;
    const maxCalls = parseInt(args.maxCalls, 10) || 50;

    const ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const outputPath = args.output || path.join('output', `${API_ID}_${ts}.${format}`);

    // ── Single-call endpoints ─────────────────────────────────────────────────
    const single = {
        '/product-details': { flag: 'tcin', param: 'tcin', list: null },
        '/store-locator': { flag: 'zipcode', param: 'zipcode', list: 'stores' },
        '/store-details': { flag: 'storeId', param: 'store_id', list: null },
    };
    if (single[endpoint]) {
        const { flag, param, list } = single[endpoint];
        if (!args[flag]) {
            const cli = '--' + flag.replace(/[A-Z]/g, c => '-' + c.toLowerCase());
            console.error(`Error: ${cli} required for ${endpoint}`); process.exit(1);
        }
        const data = await apiCall(host, endpoint, { [param]: args[flag] }, apiKey, 'GET', null, API_ID);
        const d = data.data;
        const records = list ? ((d && Array.isArray(d[list])) ? d[list] : []) : (d ? [d] : [data]);
        if (dryRun) { console.log(JSON.stringify(records, null, 2)); return; }
        writeOutput(records, outputPath, format, { api: API_ID, endpoint, [param]: args[flag], totalCalls: 1 });
        return;
    }

    // ── Product Reviews (paginated, 20 per page) ──────────────────────────────
    if (endpoint === '/product-reviews') {
        if (!args.tcin) { console.error('Error: --tcin required for /product-reviews'); process.exit(1); }
        const params = { tcin: args.tcin };
        if (args.rating) params.rating = args.rating;
        if (args.sortBy) params.sort_by = args.sortBy;

        const { results, totalCallsMade } = await fetchAll({
            host, endpoint, params, apiKey, count,
            pagination: 'page_number', pageParam: 'page', pageSize: 20,
            resultsPath: 'data.reviews', dryRun, delay: 300, maxCalls, apiId: API_ID,
        });
        console.error(`${results.length} reviews in ${totalCallsMade} call(s).`);
        if (dryRun) { console.log(JSON.stringify(results.slice(0, 5), null, 2)); return; }
        writeOutput(results, outputPath, format, { api: API_ID, endpoint, tcin: args.tcin, totalCalls: totalCallsMade });
        return;
    }

    // ── Search / Products by Category (paginated, 24 per page) ────────────────
    let params;
    if (endpoint === '/products-by-category') {
        if (!args.categoryId) { console.error('Error: --category-id required for /products-by-category'); process.exit(1); }
        params = { category_id: args.categoryId };
    } else if (endpoint === '/search') {
        if (!args.query) { console.error('Error: --query required for /search. Use --help for usage.'); process.exit(1); }
        params = { query: args.query };
    } else {
        console.error(`Error: unknown endpoint ${endpoint}. Use --help for usage.`); process.exit(1);
    }
    if (args.sortBy) params.sort_by = args.sortBy;
    if (args.minPrice) params.min_price = args.minPrice;
    if (args.maxPrice) params.max_price = args.maxPrice;

    const { results, totalCallsMade } = await fetchAll({
        host, endpoint, params, apiKey, count,
        pagination: 'page_number', pageParam: 'page', pageSize: 24,
        resultsPath: 'data.products', dryRun, delay: 300, maxCalls, apiId: API_ID,
    });
    console.error(`${results.length} products in ${totalCallsMade} call(s).`);
    if (dryRun) { console.log(JSON.stringify(results.slice(0, 5), null, 2)); return; }
    writeOutput(results, outputPath, format, { api: API_ID, endpoint, ...(params.query ? { query: params.query } : { categoryId: params.category_id }), totalCalls: totalCallsMade });
}

main().catch(e => { console.error(`Fatal: ${e.message}`); process.exit(1); });
