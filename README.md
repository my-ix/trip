# Trip Malaysia · trip.null.my

A free-first Malaysia holiday planner: choose dates, states and favourite stops, then generate a day-by-day itinerary. The browser scheduler works without AI, accounts, paid APIs or a server. Optional AI only adds advice; it does not build or replace the schedule.

## Website

GitHub Pages: publish `main` from `/ (root)`. Custom domain: `trip.null.my`. Cloudflare DNS: `CNAME trip → my-ix.github.io`, DNS only. Keep `CNAME` and `.nojekyll` in the root. Static files: `index.html`, `style.css`, `app.mjs`, `planner.mjs`, `data.mjs`, `favicon.svg`.

## AI service — Workers Free only

Worker source: `worker/index.mjs`. Configuration: `wrangler.jsonc`. Bind Workers AI as `AI`. Uses the free-eligible `@cf/meta/llama-3.1-8b-instruct-fp8-fast` model, with a small output cap. Do not upgrade Workers, enable paid models, buy credits or add a paid fallback. On the Free plan, exceeding the free allowance fails instead of charging. Limits and free model eligibility can change; review Cloudflare's official pricing before future changes.

Frontend API URL is the `AI_URL` constant in `app.mjs`. A Worker failure, missing binding, timeout, rate limit or exhausted AI allowance leaves the generated basic itinerary usable. `/health` reports whether the binding exists. Requests accept only selected directory places and bounded preferences; output is displayed as text. No credentials belong in this repository or client code.

There is a lightweight per-isolate burst limit and shared response cache; this is not a globally guaranteed anti-abuse limit. Free platform quotas are the hard spending boundary. AI requests include dates, selected state and place names, pace and transport mode, but not arrival/departure text. IP addresses may be processed by hosting providers for normal network/security operations. Optional browser storage is opt-in and can be cleared with Start fresh.

## Development and verification

No build or packages required. Serve the root as static files. Run `node tests.mjs` for schedule coverage, date validation, cross-region transfers, capacity and AI error handling.

The Worker can be deployed from this repository with Wrangler (`npx wrangler deploy`) after authorising your Cloudflare account, or by copying a bundled version into Cloudflare's dashboard and adding the AI binding. Never commit authentication files or tokens. GitHub changes publish the static website automatically; the Worker currently needs a separate deployment when its source changes.

## Editorial data and limitations

Starter collection across 13 states and 3 federal territories. Some collections focus on one city/island, not the whole state. `data.mjs` holds descriptions, approximate coordinates, visit durations, suggested stay areas and source links. Reference: [Tourism Malaysia travel guides](https://ebrochures.malaysia.travel/en/malaysia-travel-guide/), [official exploration directory](https://www.malaysia.travel/explore), [Batu Caves guide](https://www.malaysia.travel/explore/batu-caves). Initial directory assembled 3 December 2026; it has not been verified for current operations.

There is no live web search, booking, price feed, opening-hours feed, weather feed or road-routing API. Stops, durations, meal/rest breaks and driving estimates are suggestions. The planner reserves whole transfer days between mainland/island/Borneo regions or distant states. Excess selections are shown as unscheduled. Arrival/departure times must be allowed for manually. Lodging is an area suggestion and map search, not a reviewed property recommendation. Confirm transport, accessibility, opening hours, permissions, dietary needs and availability before travel.

Print / Save PDF uses the browser print dialogue. Download exports a plain-text itinerary. Neither option needs a paid service.

## Future improvements

Add verified place-specific sources and more destinations, accurate public transport/ferry journeys, airport timing, language support and accessibility filters. Any live search integration needs a separately verified free service and a usable fallback.

References: [Workers AI pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/), [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages).

## Place addresses and maps

Every directory place shows a clickable address or named area in the cards and itinerary. `locations.mjs` stores sourced addresses where available; remaining entries show the named place and locality, clearly labelled Location / area. These are not surveyed entrance pins. Google Maps search links use the place name plus address, require no API key or billing, and appear in text downloads. New directory places automatically receive a locality link; add a sourced address in `locations.mjs` to improve it.
