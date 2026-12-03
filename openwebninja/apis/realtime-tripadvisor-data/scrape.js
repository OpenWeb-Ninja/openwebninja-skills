#!/usr/bin/env node
'use strict';

const { getApiKey, loadMeta, apiCall, fetchAll, writeOutput } = require('../../lib/utils');
const path = require('path');

const API_ID = 'realtime-tripadvisor-data';

// Page sizes of the list endpoints (fixed by the API, no page-size param).
const PAGE_SIZE = {
    '/location-search': 10,
    '/hotels-search': 30,
    '/restaurants-search': 30,
    '/attractions-search': 30,
    '/location-photos': 50,
    '/location-reviews': 20,
};

function printHelp() {
    console.log(`
Usage: node scrape.js --query <name> [options]

Search Tripadvisor cities, hotels, restaurants and attractions; list a city's hotels, restaurants
or things to do; get a location's details, photos and traveler reviews.

Required (varies by endpoint):
  --query         Name of a city, hotel, restaurant or attraction (for /location-search)
  --geo-id        City or region id: location_id of a type=geo result, or the number after -g in a
                  Tripadvisor URL (for /hotels-search, /restaurants-search, /attractions-search)
  --location-id   Hotel, restaurant or attraction id: the number after -d in a Tripadvisor URL
                  (for /location-details, /location-photos, /location-reviews)

Optional:
  --endpoint             Endpoint: /location-search (default), /hotels-search, /restaurants-search,
                         /attractions-search, /location-details, /location-photos, /location-reviews
  --count                Max results to fetch (default: 30)
  --format               json | csv (default: json)
  --output               Output file path (auto-generated if omitted)
  --location-type        all (default), geo, hotel, restaurant, attraction, tour (for /location-search)
  --sort-by              Hotels: traveler_ranked (default), best_value, price_low, distance
                         Restaurants: featured (default), top_rated
                         Attractions: traveler_favorites (default), traveler_ranked
                         Reviews: newest (default), detailed
  --min-rating           Hotels 1-5, attractions 2-5
  --min-price            Hotels: min price per night with fees, USD
  --max-price            Hotels: max price per night with fees, USD
  --is-travelers-choice  true | false (default) (hotels, attractions)
  --cuisine-id           Restaurants: comma-separated cuisine ids, e.g. 4617 (Italian)
  --price-level          Restaurants: comma-separated cheap_eats, mid_range, fine_dining
  --category-id          Attractions: comma-separated category ids, e.g. 49 (Museums)
  --language             Reviews: language code or all (default: en)
  --rating               Reviews: comma-separated ratings 1-5
  --trip-type            Reviews: comma-separated family, couples, solo, business, friends
  --review-query         Reviews: only reviews mentioning this keyword
  --dry-run              Fetch first page only, print to console
  --max-calls            Safety cap on API calls (default: 50)
  --help                 Show this help

Pages are fixed: location search 10, hotels/restaurants/attractions 30, photos 50, reviews 20.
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

function need(args, flag, endpoint) {
    if (!args[flag]) {
        const cli = '--' + flag.replace(/[A-Z]/g, c => '-' + c.toLowerCase());
        console.error(`Error: ${cli} required for ${endpoint}`);
        process.exit(1);
    }
    return args[flag];
}

async function main() {
    const args = parseArgs(process.argv);
    if (args.help) { printHelp(); process.exit(0); }

    const endpoint = args.endpoint || '/location-search';
    const apiKey = getApiKey();
    const meta = loadMeta(API_ID);
    const host = meta.rapidapi_host || 'real-time-tripadvisor-data.p.rapidapi.com';
    const count = parseInt(args.count, 10) || 30;
    const format = args.format || 'json';
    const dryRun = !!args.dryRun;
    const maxCalls = parseInt(args.maxCalls, 10) || 50;

    const ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const outputPath = args.output || path.join('output', `tripadvisor_${ts}.${format}`);

    // ── Location Details (single call) ────────────────────────────────────────
    if (endpoint === '/location-details') {
        const locationId = need(args, 'locationId', endpoint);
        const data = await apiCall(host, endpoint, { location_id: locationId }, apiKey, 'GET', null, API_ID);
        const records = data.data ? [data.data] : [data];
        if (dryRun) { console.log(JSON.stringify(records, null, 2)); return; }
        writeOutput(records, outputPath, format, { api: API_ID, endpoint, locationId, totalCalls: 1 });
        return;
    }

    // ── List endpoints (page-number paginated, results are data[]) ────────────
    const params = {};
    switch (endpoint) {
        case '/location-search':
            params.query = need(args, 'query', endpoint);
            if (args.locationType) params.location_type = args.locationType;
            break;
        case '/hotels-search':
            params.geo_id = need(args, 'geoId', endpoint);
            if (args.minRating) params.min_rating = args.minRating;
            if (args.minPrice) params.min_price = args.minPrice;
            if (args.maxPrice) params.max_price = args.maxPrice;
            if (args.isTravelersChoice) params.is_travelers_choice = args.isTravelersChoice;
            break;
        case '/restaurants-search':
            params.geo_id = need(args, 'geoId', endpoint);
            if (args.cuisineId) params.cuisine_id = args.cuisineId;
            if (args.priceLevel) params.price_level = args.priceLevel;
            break;
        case '/attractions-search':
            params.geo_id = need(args, 'geoId', endpoint);
            if (args.categoryId) params.category_id = args.categoryId;
            if (args.minRating) params.min_rating = args.minRating;
            if (args.isTravelersChoice) params.is_travelers_choice = args.isTravelersChoice;
            break;
        case '/location-photos':
            params.location_id = need(args, 'locationId', endpoint);
            break;
        case '/location-reviews':
            params.location_id = need(args, 'locationId', endpoint);
            if (args.language) params.language = args.language;
            if (args.rating) params.rating = args.rating;
            if (args.tripType) params.trip_type = args.tripType;
            if (args.reviewQuery) params.query = args.reviewQuery;
            break;
        default:
            console.error(`Error: unknown endpoint ${endpoint}. Use --help for usage.`);
            process.exit(1);
    }
    if (args.sortBy && endpoint !== '/location-search' && endpoint !== '/location-photos') params.sort_by = args.sortBy;

    const { results, totalCallsMade } = await fetchAll({
        host, endpoint, params, apiKey, count,
        pagination: 'page_number', pageParam: 'page', pageSize: PAGE_SIZE[endpoint],
        resultsPath: 'data', dryRun, delay: 300, maxCalls, apiId: API_ID,
    });
    console.error(`${results.length} results in ${totalCallsMade} call(s).`);
    if (dryRun) { console.log(JSON.stringify(results.slice(0, 5), null, 2)); return; }
    writeOutput(results, outputPath, format, { api: API_ID, endpoint, ...params, totalCalls: totalCallsMade });
}

main().catch(e => { console.error(`Fatal: ${e.message}`); process.exit(1); });
