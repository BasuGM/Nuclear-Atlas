# NuclearAtlas

![Node.js 22](https://img.shields.io/badge/Node.js-22-43853D?logo=nodedotjs&logoColor=white)
![Next.js 16](https://img.shields.io/badge/Next.js-16-111827?logo=nextdotjs&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-087EA4?logo=react&logoColor=white)
![TypeScript 5](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-0F766E?logo=tailwindcss&logoColor=white)
![Apache ECharts 6](https://img.shields.io/badge/Apache_ECharts-6-A91B60?logo=apacheecharts&logoColor=white)
[![Next.js CI](https://github.com/BasuGM/Nuclear-Atlas/actions/workflows/nextjs.yml/badge.svg)](https://github.com/BasuGM/Nuclear-Atlas/actions/workflows/nextjs.yml)

NuclearAtlas is an interactive atlas of civilian nuclear electricity. Explore published data for 195 countries and economies, follow energy through a conceptual power plant, and see how financing and utilization change electricity cost. [Open the atlas](https://basugm.github.io/Nuclear-Atlas/)

![NuclearAtlas home page showing heat flowing into net electricity and rejected heat](docs/images/hero.jpg)

**Home** previews the plant energy balance and introduces the World generation, share, and installed capacity series.

## Quick start

Use Node.js 22 or later and npm.

```sh
npm ci
npm run dev -- --hostname 127.0.0.1
```

Open [the development site](http://127.0.0.1:3000). The first dependency installation and Playwright browser installation require network access unless the packages and browsers are already cached. The app serves its maps, data, fonts, and scripts locally. It uses no API keys or backend.

## Build and serve the static export

```sh
npm run build
npm run serve
```

Open [NuclearAtlas on port 4175](http://127.0.0.1:4175/). To change the port, set `NUCLEARATLAS_PORT`. The `out/` directory can also be served at the root of a standard static HTTP server that supports directory index files.

## Screens

![Growth Explorer with a world map and country generation trend lines](docs/images/growth.jpg)

**Growth** maps electricity generation, share, capacity, and generation per person from 2000 to 2024. Scrub the years and compare up to four countries with shareable selections.

![Cost calculator showing the levelized cost breakdown, construction sensitivity chart, and editable assumptions](docs/images/cost.jpg)

**Cost** calculates an illustrative cost per megawatt-hour in constant 2025 US dollars. Adjust capital, financing, utilization, operations, and fuel to see their effects.

![Power Studio showing a schematic with three cooling and heat-transfer circuits and an electricity output](docs/images/studio.jpg)

**Power Studio** follows heat, steam, cooling water, and electricity through a conceptual civilian power plant. The sliders separate rated power from annual generation.

![Comparison chart of annual generation from nuclear, solar, wind, and gas at a shared capacity](docs/images/compare.jpg)

**Compare** holds installed capacity equal across five technologies, then calculates how much capacity each would need to match nuclear’s annual generation.

![Data and methodology page showing the data release, download links, and coverage table](docs/images/data.jpg)

**Data** provides the CSV, source metadata, coverage, and model equations. The methods explain publisher estimates and the assumptions behind the interactive models.

## Stack

| Area | Tools |
|---|---|
| Application | Next.js App Router, React, Node.js |
| Language and styling | TypeScript, Tailwind CSS, Inter Variable |
| Charts and maps | Apache ECharts, D3-geo, SVG, Natural Earth |
| Data processing and validation | Papa Parse, fflate, Zod |
| Testing and delivery | ESLint, Vitest, Playwright, axe, GitHub Actions, GitHub Pages |

## Refresh the data

The build uses the compact files in `data/processed/` and the downloads in `public/data/`. A network connection is only needed to fetch new source files on demand.

```sh
npm run data:refresh
```

To regenerate from the pinned snapshots offline, place `ember-generation.csv`, `world-bank-population.zip`, and `natural-earth.geojson` in a single directory and run:

```sh
npm run data:refresh -- --from /absolute/path/to/snapshots
```

The original input URLs, filenames, checksums, licenses, and observation coverage are recorded in [data/manifest.json](data/manifest.json). The local mode accepts the exact pinned snapshots. Network refresh validates the current publisher schema and uses the same 2000–2024 observation window. To extend the window, first verify the newer release’s estimate flags, limitations, and source coverage. If refresh fails validation, the existing processed snapshot is still available.

Published generation, capacity, and share come from Ember. Per-person figures join annual Ember records to World Bank midyear population. The map uses Natural Earth boundaries. The data page distinguishes historical source values from estimates and illustrative model values.

## Verify

```sh
npx playwright install chromium webkit
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
```

Playwright starts a static server for the browser suite. It uses two workers. To reproduce the screenshot evidence, keep `npm run serve` running in another terminal, then run:

```sh
node scripts/capture.mjs --final
node scripts/capture.mjs --final --laptop
node scripts/capture-states.mjs
node scripts/check-native-zoom.mjs
```

The native zoom check uses a temporary Chromium extension scoped to the loopback URL. See [QA_REPORT.md](QA_REPORT.md) for the verification results and limitations. The implementation brief and visual reference are in [docs/](docs/).

## GitHub Actions and Pages

[Next.js CI](.github/workflows/nextjs.yml) runs lint, type checks, unit tests, and the Chromium and WebKit tests against both the origin-root and `/Nuclear-Atlas/` static exports. [Deploy to GitHub Pages](.github/workflows/pages.yml) builds using the configured Pages base path and publishes the static artifact from `main`.

To preview the project-site export locally, pass the same base path to both commands.

```sh
NEXT_PUBLIC_BASE_PATH=/Nuclear-Atlas npm run build
NEXT_PUBLIC_BASE_PATH=/Nuclear-Atlas npm run serve
```

Open [the project-site preview](http://127.0.0.1:4175/Nuclear-Atlas/). Omit `NEXT_PUBLIC_BASE_PATH` for the origin-root export.
