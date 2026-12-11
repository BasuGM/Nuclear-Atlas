# NuclearAtlas QA report

## Visual redesign

Verified on December 11, 2026 on an Apple M1 Mac with Node.js 22.21.0. The redesign covers Home, Growth, Cost, Power Studio, Compare, and Data.

### Rendered comparison

Captured all six routes before and after at 375 × 812, 768 × 1024, 1280 × 720, and 1440 × 900. Inspected the first viewport and full-page captures for heading wrap, gutters, chart and legend alignment, section rhythm, panel boundaries, and footer spacing.

| Viewport | Previous export | Redesigned export |
|---|---|---|
| 375 × 812 | [Before](qa/screenshots/redesign/before-375.jpg) | [After](qa/screenshots/redesign/after-375.jpg) |
| 768 × 1024 | [Before](qa/screenshots/redesign/before-768.jpg) | [After](qa/screenshots/redesign/after-768.jpg) |
| 1280 × 720 | [Before](qa/screenshots/redesign/before-1280.jpg) | [After](qa/screenshots/redesign/after-1280.jpg) |
| 1440 × 900 | [Before](qa/screenshots/redesign/before-1440.jpg) | [After](qa/screenshots/redesign/after-1440.jpg) |

- At 1280 × 720, the Home headline moved from y=300 to y=115 and the complete live model occupied y=352–674. At 1440 × 900, the model occupied y=365–687. The flow diagram, readouts, and both sliders were visible at both sizes. The five other routes passed their existing laptop fold assertions. [Home screenshot](docs/images/hero.jpg)
- The two Home charts share one frame. The annual figures still open independently. Growth keeps the year, map and search visible together on laptops. Cost aligns the LCOE and sensitivity chart beside the assumptions. Studio aligns the measurements with the schematic, Compare retains patterned series and aligned inputs, and Data keeps both downloads prominent.
- Visual review caught a two-line mobile model header caused by competition with the status label. It also caught mid-word titles and split three-digit Data counts at 320px with 150% text. The model now gives its status a separate line at narrow widths. The headings reflow by available width, and the coverage table reserves room for labels and whole counts. [Data at 320px and 150% text](qa/screenshots/redesign/data-coverage-large-text.png)

### Accessibility and interaction

- Automated axe checks passed on all six routes and the expanded mobile menu. Computed contrast was 4.70:1 for CTA text, 5.24:1 on hover, and 3.17:1 for the search field outline. Keyboard checks covered the skip link, visible focus outlines, Escape, and closing the menu when focus tabs into the next page control.
- At 320 × 380 with 150% text, the open menu scrolled within its panel and kept the last link reachable. At 320px the Growth tooltip showed four labeled, patterned series including Saint Vincent and the Grenadines. Missing data, no search matches, and an empty selection were also exercised. [Short menu](qa/screenshots/redesign/short-viewport-menu.png) · [Four-country tooltip](qa/screenshots/redesign/growth-four-country-tooltip.png)
- Inspected Cost’s extreme inputs and validation, Studio’s maximum settings at 150% text, and the scrolled Compare table with a zero nuclear target. The table kept its first column pinned. The test suite checked reduced motion, chart refitting after resize and navigation, and local Inter rendering in the interface, SVG, chart tooltips, and canvas measurement. [Cost stress chart](qa/screenshots/redesign/cost-extreme.png) · [Studio at 150%](qa/screenshots/redesign/studio-large-text-maximum.png) · [Scrolled Compare table](qa/screenshots/redesign/compare-scrolled-zero-target.png)

### Regression and static exports

| Check | Result |
|---|---|
| `npm run lint` and `npm run typecheck` | Passed |
| `npm test` | 16 unit tests passed |
| Default production build and Playwright | All six routes exported. 71 browser tests passed in 35.6s. |
| `/Nuclear-Atlas/` production build and Playwright | All six routes exported. 71 browser tests passed in 36.1s. |

Both builds carry the same CSV, metadata JSON, and Inter files byte for byte as the source assets. The root export in `out/` is approximately 3.7 MiB. The Playwright runs cover Chromium, a six-route WebKit smoke test, and a browser journey with third-party requests blocked. Mobile and tablet verification used browser emulation. This verification covers local static builds.

## Typography correction

Verified on December 11, 2026 on the local Apple M1 export. The correction applies the supplied `linear-fonts-design-tokens.md` to all six routes. It centralizes the Inter family, responsive type scale, tracking, line heights, exact variable weights, and tabular numerals in the site stylesheet. Tailwind and form controls use the same tokens.

### Fonts and browser verification

- The export carries the official Inter Variable 4.1 upright and italic WOFF2 files and the upstream SIL Open Font License. Every route emits one upright preload. The Data route loads the italic face on demand. The test blocked external requests and both faces returned HTTP 200 from loopback. [Upstream release](https://github.com/rsms/inter/releases/tag/v4.1) · [Bundled license](public/fonts/OFL-Inter.txt)
- Chromium DevTools reported custom Inter glyphs in the headings, navigation, buttons, numeric results, chart ticks, live trend tooltip, and Studio labels. Data’s italic formula text used the Inter italic face. A rendered text probe produced five distinct widths at weights 300, 400, 510, 590, and 680. Digits 0–9 had equal widths in the tabular probe. Computed styles confirmed automatic optical sizing and `cv01` and `ss03`.
- ECharts displays SVG text and uses canvas to measure it. The delayed-font Playwright test confirmed the first numeric canvas measurements used the loaded Inter face. It checked rendered ticks and an HTML tooltip after resizing. The existing suite also checked chart resize and route navigation. SVG and HTML apply the feature and numeral settings. The canvas API supplies the font family, size, and weight for measurement.
- Fresh Chromium contexts at 375 × 812 and 1280 × 720 exercised each route twice, once at normal local speed and once with 350ms of added font delay. Summed layout-shift entries without recent input reached at most 0.00008 during normal loads and 0.00030 during delayed loads. Both 375px sets measured zero. Compare’s 375px heading initially caused a 0.01703 shift during a delayed load. The narrower gap beside its reset button removed that shift.
- Berkeley Mono and Tiempos Headline were unavailable as licensed project assets. Formula code used the documented system monospace stack, which resolved to Menlo in Chromium on this Mac. The serif fallback stack is available for serif roles. Current content uses Inter and the formula monospace stack.

### Before-and-after inspection

The paired full-page views cover all six routes at 375 × 812, 768 × 1024, and 1440 × 900. First-fold captures cover 1280 × 720 and 1440 × 900. Inspection checked text hierarchy, line breaks, value alignment, and chart and diagram labels. The wider navigation, restrained tracking, and clearer panel heading scale avoid the tight type in the earlier export. All primary visualization and measurement selectors passed the existing laptop fold assertions.

| Route | Mobile 375 | Tablet 768 | Desktop 1440 | Laptop fold 1280 |
|---|---|---|---|---|
| Home | [Before](qa/screenshots/typography/before/home-375.png) · [After](qa/screenshots/typography/after/home-375.png) | [Before](qa/screenshots/typography/before/home-768.png) · [After](qa/screenshots/typography/after/home-768.png) | [Before](qa/screenshots/typography/before/home-1440.png) · [After](qa/screenshots/typography/after/home-1440.png) | [Before](qa/screenshots/typography/before/home-1280-fold.png) · [After](qa/screenshots/typography/after/home-1280-fold.png) |
| Growth | [Before](qa/screenshots/typography/before/growth-375.png) · [After](qa/screenshots/typography/after/growth-375.png) | [Before](qa/screenshots/typography/before/growth-768.png) · [After](qa/screenshots/typography/after/growth-768.png) | [Before](qa/screenshots/typography/before/growth-1440.png) · [After](qa/screenshots/typography/after/growth-1440.png) | [Before](qa/screenshots/typography/before/growth-1280-fold.png) · [After](qa/screenshots/typography/after/growth-1280-fold.png) |
| Cost | [Before](qa/screenshots/typography/before/cost-375.png) · [After](qa/screenshots/typography/after/cost-375.png) | [Before](qa/screenshots/typography/before/cost-768.png) · [After](qa/screenshots/typography/after/cost-768.png) | [Before](qa/screenshots/typography/before/cost-1440.png) · [After](qa/screenshots/typography/after/cost-1440.png) | [Before](qa/screenshots/typography/before/cost-1280-fold.png) · [After](qa/screenshots/typography/after/cost-1280-fold.png) |
| Power Studio | [Before](qa/screenshots/typography/before/studio-375.png) · [After](qa/screenshots/typography/after/studio-375.png) | [Before](qa/screenshots/typography/before/studio-768.png) · [After](qa/screenshots/typography/after/studio-768.png) | [Before](qa/screenshots/typography/before/studio-1440.png) · [After](qa/screenshots/typography/after/studio-1440.png) | [Before](qa/screenshots/typography/before/studio-1280-fold.png) · [After](qa/screenshots/typography/after/studio-1280-fold.png) |
| Compare | [Before](qa/screenshots/typography/before/compare-375.png) · [After](qa/screenshots/typography/after/compare-375.png) | [Before](qa/screenshots/typography/before/compare-768.png) · [After](qa/screenshots/typography/after/compare-768.png) | [Before](qa/screenshots/typography/before/compare-1440.png) · [After](qa/screenshots/typography/after/compare-1440.png) | [Before](qa/screenshots/typography/before/compare-1280-fold.png) · [After](qa/screenshots/typography/after/compare-1280-fold.png) |
| Data | [Before](qa/screenshots/typography/before/data-375.png) · [After](qa/screenshots/typography/after/data-375.png) | [Before](qa/screenshots/typography/before/data-768.png) · [After](qa/screenshots/typography/after/data-768.png) | [Before](qa/screenshots/typography/before/data-1440.png) · [After](qa/screenshots/typography/after/data-1440.png) | [Before](qa/screenshots/typography/before/data-1280-fold.png) · [After](qa/screenshots/typography/after/data-1280-fold.png) |

- The desktop CTA wrapped around 780px. A text-relative navigation breakpoint gives it a full line and keeps the menu usable when text is enlarged. At mobile widths the footer link spacing keeps the five destinations in one row when space allows. [Expanded menu](qa/screenshots/typography/states/mobile-menu-keyboard-focus.png)
- At 150% root text size, two compact Studio labels approached the diagram edge or a neighboring plate. The new anchors keep both readable. Slider focus rings sit inside the slider’s hit area and clear the labels. [Studio at 150% text size](qa/screenshots/typography/states/studio-text-150.png) · [Maximum Studio inputs](qa/screenshots/typography/states/studio-upper-bounds.png)
- Long country labels, the fourth tooltip row, large cost results and chart ticks, and narrow coverage years remain readable. [Four-country tooltip at 320px](qa/screenshots/typography/states/growth-chart-hover-320.png) · [Growth at 150% text size](qa/screenshots/typography/states/growth-chart-text-150.png) · [Cost stress chart](qa/screenshots/typography/states/cost-extreme-sensitivity-320.png) · [Data coverage at 320px](qa/screenshots/typography/states/data-coverage-320.png)

### Typography regression results

`npm run lint`, `npm run typecheck`, and `npm run build` passed. All 16 unit tests and 71 Playwright tests passed against the local static export, including the six-route WebKit smoke pass and three typography-specific tests. All six routes also passed native Chromium zoom checks at 125% and 150%. The updated static export is approximately 3.7 MiB. Browser inspection used desktop Chromium, Playwright WebKit, and emulation for smaller viewports. [Native zoom example](qa/screenshots/typography/zoom/compare-150.png)

### GitHub Pages integration

The `/Nuclear-Atlas/` project-path build passed the same 71 Playwright tests against the local static server. The test coverage includes offline navigation, webfont glyph rendering, the CSV and JSON downloads, and every route at the eight viewport sizes. The two workflows use the verified static build commands and share a Node.js 22 baseline. [CI workflow](.github/workflows/nextjs.yml) · [Pages workflow](.github/workflows/pages.yml)

The live Pages deployment returned HTTP 200 for all six routes, loaded Inter, and served a CSV and metadata JSON that matched the committed files byte for byte. Linux Chromium reported two distinct rounded widths in the initial test’s exact DOM equality check. HarfBuzz confirmed that the ten digits have identical advances of 1,320 font units with `tnum`, `cv01`, and `ss03`. The browser test checks the actual computed numeral feature and compares repeated tabular figures with a one-CSS-pixel tolerance and a proportional control. [Live export](https://basugm.github.io/Nuclear-Atlas/) · [First CI run](https://github.com/BasuGM/Nuclear-Atlas/actions/runs/48779636231)

## Original release verification

Verified on December 11, 2026 on an Apple M1 Mac with 8 GiB of memory, macOS arm64, and Node.js 22.21.0. The implementation session used Sol Extra High. Scope froze after the six P0 routes were implemented. Subsequent work addressed layout, accessibility, test coverage, and export verification.

### Build and automated checks

| Check | Result |
|---|---|
| `npm run lint` | Passed |
| `npm run typecheck` | Passed |
| `npm test` | 16 unit tests passed across three files |
| `npm run build` | Passed. Next.js emitted all six static content routes in `out/`, approximately 3.1 MiB. |
| `npm run test:e2e` | 68 passed against the served static export. The suite included Chromium testing and a WebKit smoke test for all routes at 375 pixels. |
| `npm run data:refresh -- --from ../Solar-Atlas/data/raw` | Validated 4,799 rows, 195 countries and economies, and 162 map joins. Checksums for all processed and downloadable artifacts matched before and after regeneration. |
| Native Chromium browser zoom | All six routes passed at 125% and 150%. The script verified the browser’s applied zoom, effective viewport width, device pixel ratio, and full-width screenshot capture. |

The Playwright matrix exercised all six routes at 320×568, 375×812, 430×932, 768×1024, 1024×768, 1280×720, 1440×900, and 1920×1080. All 48 route and viewport cases checked local asset loading, browser errors, document width, and a route-specific interaction. Additional assertions verified the main charts, measurements, and controls were inside the initial laptop viewport at 1280×720 and 1440×900.

- The offline browser journey followed Home → Growth → Power Studio → Data, changed model inputs, and downloaded the CSV. Requests outside loopback were blocked. No third-party requests were attempted.
- Chart checks covered resizing through layout breakpoints with an active tooltip, then navigating away and back using browser history. Growth checked stable URL state, year playback, capped and removable selections, sorting, long labels, and missing data.
- Keyboard, simulated touch, Escape, focus order, and active navigation were checked in the mobile menu. Axe reported zero violations in the tested WCAG 2.1 A and AA rules for all six routes and the expanded menu.
- All routes were also checked with 150% root text sizing and reduced motion at 375, 768, and 1280 pixels. Compare’s wide table scrolls inside its panel with the technology names pinned. The Data coverage table fits at 320 pixels.
- Mathematical checks included energy conservation, the Home and Studio default agreement, zero and full utilization, cost component reconciliation before rounding, zero-rate and zero-year financing, high-cost stress cases, and impossible or nonunique generation matches.

### Rendered screenshot inspection

I inspected the rendered development views of each route at 375, 768, and 1280 pixels. I then inspected the full-page export views at mobile, tablet, and desktop widths, the six 1280×720 initial views, and the interaction states below. Inspection covered alignment, spacing, navigation, chart labels, table readability, focus indicators, tooltips, and output changes.

| Route | Mobile 375 | Tablet 768 | Desktop 1440 | Initial view 1280×720 |
|---|---|---|---|---|
| Home | [Mobile](qa/screenshots/final/home-375.png) | [Tablet](qa/screenshots/final/home-768.png) | [Desktop](qa/screenshots/final/home-1440.png) | [Laptop](qa/screenshots/final/home-1280-fold.png) |
| Growth | [Mobile](qa/screenshots/final/growth-375.png) | [Tablet](qa/screenshots/final/growth-768.png) | [Desktop](qa/screenshots/final/growth-1440.png) | [Laptop](qa/screenshots/final/growth-1280-fold.png) |
| Cost | [Mobile](qa/screenshots/final/cost-375.png) | [Tablet](qa/screenshots/final/cost-768.png) | [Desktop](qa/screenshots/final/cost-1440.png) | [Laptop](qa/screenshots/final/cost-1280-fold.png) |
| Power Studio | [Mobile](qa/screenshots/final/studio-375.png) | [Tablet](qa/screenshots/final/studio-768.png) | [Desktop](qa/screenshots/final/studio-1440.png) | [Laptop](qa/screenshots/final/studio-1280-fold.png) |
| Compare | [Mobile](qa/screenshots/final/compare-375.png) | [Tablet](qa/screenshots/final/compare-768.png) | [Desktop](qa/screenshots/final/compare-1440.png) | [Laptop](qa/screenshots/final/compare-1280-fold.png) |
| Data | [Mobile](qa/screenshots/final/data-375.png) | [Tablet](qa/screenshots/final/data-768.png) | [Desktop](qa/screenshots/final/data-1440.png) | [Laptop](qa/screenshots/final/data-1280-fold.png) |

- Mobile navigation and focus. [Expanded mobile menu](qa/screenshots/states/mobile-menu-keyboard-focus.png)
- Map tooltip, four selections with long names, missing and zero observations, and empty results. [Map tooltip](qa/screenshots/states/growth-map-hover-and-missing-data.png) · [Long names at 320px](qa/screenshots/states/growth-four-long-countries-320.png) · [Empty states](qa/screenshots/states/growth-empty-and-no-matches.png)
- Trend tooltip at desktop and 320px, including its last numeric row. [Desktop tooltip](qa/screenshots/states/growth-chart-hover.png) · [Narrow tooltip](qa/screenshots/states/growth-chart-hover-320.png)
- Cost result over USD 42 million per MWh in a deliberately extreme illustrative scenario, the linked large-number axis, and unavailable LCOE at zero generation. [Extreme LCOE](qa/screenshots/states/cost-extreme-value-320.png) · [Extreme chart](qa/screenshots/states/cost-extreme-sensitivity-320.png) · [Zero generation](qa/screenshots/states/cost-zero-energy.png)
- Studio’s maximum rated inputs and selected condenser explanation, with visible focus. [Upper bounds](qa/screenshots/states/studio-upper-bounds.png) · [Selected component](qa/screenshots/states/studio-selected-component.png)
- Impossible capacity match, comparison table scrolling, and complete 320px Data coverage. [Unavailable result](qa/screenshots/states/compare-impossible-match-320.png) · [Scrolled comparison table](qa/screenshots/states/compare-impossible-match-320-scrolled.png) · [Narrow coverage table](qa/screenshots/states/data-coverage-320.png)
- Native browser zoom captures. [125% example](qa/screenshots/zoom/growth-125.png) · [150% example](qa/screenshots/zoom/studio-150.png)

### Defects corrected

- Growth’s selected measurements initially fell below the 1280×720 fold. The map toolbar and controls were reorganized so the default measurements, search field, and complete map legend fit.
- Increasing text size squeezed the Growth year into a column narrower than the digits. Giving the year its intrinsic width removed the document-level overflow. The per-person selector label and long unit layout were also shortened or reflowed at 320 pixels.
- A long four-series tooltip clipped its last value on the narrow chart. The new renderer wraps text and keeps the complete tooltip in the plot. Resizing dismisses the tooltip so its previous position cannot widen the document.
- Cost input rows became misaligned when labels wrapped. Shared grid rows aligned the input baselines. Sensitivity now uses a readable axis on the small-mobile stress case.
- The small Studio drawing had labels too close to pipes and the grid output callout. The compact drawing, circuit routing, and labels were adjusted. Five readouts align at tablet width.
- Horizontal scrolling hid Compare’s most relevant result and could obscure row identities. The match column now appears first after the technology, and the technology column stays pinned. Data’s narrower table reflows its units and fits without scrolling.
- Native zoom originally produced captures cropped to CSS dimensions. Capturing the browser compositor’s full viewport and checking the PNG width fixed the evidence.

### Data and verification limits

- The release uses a consistent 2000–2024 window. Ember’s World generation and share for 2024 are publisher estimates. Coverage varies across metrics and years. The input snapshot lacks row-level flags to distinguish 2025 estimated annual values. [Ember methodology](https://files.ember-energy.org/public-downloads/ember_electricity_data_methodology.pdf)
- Published zeros, missing values, and non-mapped areas remain distinct. The Natural Earth 1:110m map generalizes borders and omits some small geographies. Country search remains available for the full set of data geographies. Some places, including Taiwan, lack matching population values for the derived measure. [Source manifest](data/manifest.json)
- Cost uses a source-backed component explanation and an illustrative constant-2025-dollar model. This release has no comparable historical project-cost series. Fleet counts and plant-level maps were deferred with the optional work. [IEA and NEA study](https://www.oecd-nea.org/jcms/pl_51110/projected-costs-of-generating-electricity-2020-edition)
- Direct publisher refresh from the sandbox was limited by network access. Regeneration from the pinned source files and offline production use were verified.
- Browser coverage used desktop Chromium, emulated touch, and a WebKit smoke pass. Physical mobile devices, Firefox, and screen-reader speech were outside the verification run. Automated accessibility findings describe the tested rules.
