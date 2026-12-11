# NuclearAtlas — The power within

> **Small atoms. Extraordinary energy.**
>
> Implementation brief for Codex · **Sol Extra High** · **Five-hour execution window**

## 1. Mission and execution contract

Build NuclearAtlas, a polished, interactive educational website about civilian nuclear electricity: historical growth, construction economics, plant-level energy conversion, and electricity generation comparisons. It is the nuclear companion to SolarAtlas and WindAtlas.

The experience should combine a visual scientific publication with a premium engineering workbench. Explain benefits, limitations, uncertainties, and trade-offs fairly; do not turn the site into advocacy for or against nuclear energy.

**Read the attached `linear-complete-design-reference.md` in full before starting. It is the primary design-system reference and supersedes all earlier visual directions.** Place the brief and reference in the workspace. If the reference is unavailable, report that rather than claiming compliance.

Previous agent-built websites had significant UI, layout, and responsiveness defects. **Quality takes precedence over feature count.** Treat actual rendered pages and working interactions as the acceptance criteria, not a successful compilation. Work autonomously within the five-hour window. Start from the existing workspace state; preserve any valid existing work and avoid destructive changes.

Ship exactly six P0 routes. Do not create optional routes, placeholder navigation, dummy controls, or unfinished features. If time is constrained, simplify the implementation of a feature while retaining its essential educational value. Protect the final 100 minutes for verification and fixes.

## 2. Scope

| Route | Experience | Priority |
|---|---|---|
| `/` | Editorial landing page and live Power Studio preview | P0 |
| `/growth/` | Global nuclear growth atlas | P0 |
| `/cost/` | Nuclear economics explorer and financing calculator | P0 |
| `/studio/` | Interactive plant-level energy balance | P0 |
| `/compare/` | Electricity generation and capacity-factor comparison | P0 |
| `/data/` | Datasets, methodology, assumptions, and downloads | P0 |

Future phases, not part of this build: reactor technology encyclopedia, plant directory, India-specific explorer, fuel lifecycle and waste, safety and environmental metrics, SMRs, fusion, and long-term energy scenarios. Do not expose links to these pages until they exist.

## 3. Technology and architecture

- Next.js App Router with strict TypeScript, React, Tailwind CSS, and a small set of customized shadcn-style primitives.
- Lucide icons; Apache ECharts modular imports for historical plots; D3 Geo and TopoJSON for the world map; original responsive SVG diagrams for the studios. No Three.js or heavy animation engine required.
- React local state for isolated experiments; Zustand only if shared explorer state warrants it. Zod for datasets, input validation, and shareable URL state.
- Vitest for pure model functions and data transformations; Playwright for browser tests and screenshots.
- Static export (`output: 'export'`, `trailingSlash: true`), with `out/` deployable on a local static server. No backend, database, paid APIs, runtime network calls, analytics, remote fonts, or external map tiles.
- Optimize for an 8 GB M1 MacBook Air. Lazy-load heavy charts and maps, keep client bundles small, dispose of chart instances and observers, and stop animations offscreen.
- Bundle a licensed Inter Variable font locally (including its license). Use the attachment's system fallback stack if the font cannot be acquired. A normal build must not fetch fonts or datasets.

Suggested organization:

```text
app/
  page.tsx
  growth/page.tsx
  cost/page.tsx
  studio/page.tsx
  compare/page.tsx
  data/page.tsx
  globals.css
components/
  layout/
  ui/
  charts/
  diagrams/
  growth/
  studio/
lib/
  data/
  models/energy.ts
  models/economics.ts
  models/comparison.ts
  validation/
data/
  processed/
  manifest.json
scripts/ingest.mjs
public/fonts/
public/data/
tests/unit/
tests/e2e/
README.md
QA_REPORT.md
```

Keep mathematical models independent of the UI. Use the same energy model for the home preview and full studio; do not duplicate calculation logic. Use a consistent model-result type, explicit units, and deterministic formatting throughout.

## 4. Mandatory design system — Linear inspired

The attached `linear-complete-design-reference.md` is the source of truth for colors, typography, spacing, elevation, components, and visual philosophy. Its values are an observational reference rather than an official Linear token export. Do not copy Linear branding or imply affiliation.

### Visual philosophy

- Dark-first, premium, calm, technical, and highly restrained.
- Typography and spacing establish hierarchy; product UI and scientifically meaningful visualizations provide visual interest.
- Near-black surfaces with subtle elevation, thin borders, little or no shadow, precise alignment, and restrained violet accents.
- Original diagrams instead of stock photography or decorative sci-fi graphics. Avoid glassmorphism, excessive gradients, glowing borders, dashboard-card repetition, and unnecessary illustrations.
- Keep dark mode as the only required theme. Optional light mode is deferred.

### Color tokens

Centralize all roles as CSS custom properties mapped into Tailwind; no arbitrary component-level hex colors. Charts and SVGs must consume the same semantic palette.

| Role | Value |
|---|---|
| Deep marketing surface | `#010102` |
| Level 0 / main canvas | `#08090a` |
| Level 1 / panel | `#0f1011` |
| Level 2 / raised panel | `#141516` |
| Level 3 / elevated state | `#191a1b` |
| Secondary surface | `#1c1c1f` |
| Tertiary surface | `#232326` |
| Primary text | `#f7f8f8` |
| Secondary text | `#d0d6e0` |
| Muted text | `#8a8f98` |
| Disabled text | `#62666d` |
| Line | `#37393a` |
| Primary border | `#23252a` |
| Secondary border | `#34343a` |
| Translucent border | `#ffffff0d` |
| Accent | `#7170ff` |
| Primary CTA | `#5e6ad2` |
| Link / hover | `#828fff` |
| Positive | `#27a644` |
| Error | `#eb5757` |
| Orange | `#fc7840` |
| Blue | `#4ea7fc` |
| Teal | `#00b8cc` |

NuclearAtlas-specific assignments of the reference palette: nuclear electricity = violet; thermal input = orange; cooling circuit = blue; rejected heat = neutral gray; comparison series = teal, blue, orange, and neutral as appropriate. Reinforce differences using labels, marker shapes, patterns, or line dashes. Do not communicate data solely through color. Use an accessible contrast-tested sequential violet choropleth ramp; missing observations must look different from zero.

### Typography, spacing, and geometry

| Role | Specification |
|---|---|
| Font family | Inter Variable and attachment's fallback stack |
| Hero H1 | 44px / 44px, weight 590, tight tracking |
| H2 | 32px / 40px, weight 590 |
| Body | 15–16px, weight 400, line-height 1.5–1.6 |
| UI / controls | 13–14px, weight 400–510 |
| Caption | 12px, weight 400 |
| Weight scale | 400 / 510 / 590 / 680 |
| Spacing | 4, 8, 12, 16, 24, 32, 48, 64, 96px |
| Radius | 4px small, 6px default, 8px controls, 12–16px large panels |
| Primary CTA | Pill radius (9999px) |
| Elevation | Prefer surface levels and subtle borders over shadows |

Product-specific layout decisions (not claimed as measured Linear values): use a fluid max-width shell around 1280px, reading measure around 70 characters, 16px mobile and 24–32px desktop gutters, and a responsive 32–44px H1. Use tabular numerals for measurements and cost outputs. Keep muted captions readable; disabled colors are not for essential copy.

### Components and page layouts

Build these before individual pages: SiteHeader, MobileNav, PageShell, SectionHeader, VisualizationPanel, ChartContainer, ControlPanel, MetricReadout, SourceNote, DataTable, EmptyState, and ErrorState. Build accessible button, slider, select, input, tab, and tooltip primitives.

- Sticky header: original NuclearAtlas wordmark, links to implemented routes, one primary Studio CTA, and a mobile menu. No fake login/pricing links.
- Marketing pages: spacious editorial sections, live workbench previews, short text, and a clear next step. Avoid a monotonous grid of identical cards.
- Explorer pages: chart-first composition, compact filter toolbar, readable source and coverage metadata, and clearly grouped controls.
- Studio: desktop two-column visualization and parameter inspector. Below roughly 1024px, stack visualization, measurement summary, then controls. Do not shrink the workbench into an unreadable desktop miniature.
- Dark data tables and charts: thin gridlines, consistent legends, accessible focus, intentional label density, and localized overflow only where necessary.
- Motion: proposed 150–200ms UI transitions and 250–350ms chart transitions. Respect `prefers-reduced-motion`; never make animation necessary to understand a result.

## 5. Home — the nuclear energy story

Headline: **Small atoms. Extraordinary energy.** Supporting copy: Explore the science, economics and engineering behind nuclear electricity.

Use a functioning Power Studio preview as the hero asset, not an inert mockup. Two linked controls (thermal power and efficiency) update a simple SVG energy balance and numeric outputs using the shared model. CTAs lead to Growth and Power Studio.

Below the hero:

- Three or four verified headline indicators: global generation, installed electrical capacity, electricity share, and number of operating reactors only if a compatible licensed fleet dataset is available. Show the actual observation year, unit, scope, and source. Do not mix dates silently or hardcode current figures.
- Separate historical capacity and generation charts; explain the distinction between MW/GW and MWh/TWh.
- Short editorial timeline of commercial nuclear adoption, differing country trajectories, and changing reactor fleets. Verify dated claims against public sources; do not imply that nuclear capacity has grown continuously everywhere.
- Feature sections preview the global map, economics calculator, energy-balance studio, and comparison chart. All links work.
- Finish with a concise explanation of nuclear energy's trade-offs and a link to methodology.

## 6. Growth — interactive global nuclear atlas

The core data explorer should allow users to understand how nuclear power has changed geographically and historically.

### Required interactions

- Responsive country choropleth with year slider, play/pause, current year readout, reset, legend, and missing-data state.
- Metric selection: annual nuclear generation (TWh), nuclear share of electricity (%), installed electrical capacity (GW) when licensed historical data is available, and generation per person (kWh/person) if supported by the verified dataset.
- Search and select up to four countries, with click-to-select on the map, removable selection chips, historical trend chart, and sortable table.
- Accessible country selection independent of the map; touch-friendly interactions that do not depend on hover.
- Validate URL parameters for metric, year, and country codes. Keep invalid parameters from crashing the page. Sync only intentional state, not every animation frame.
- Display latest available years per metric and coverage gaps. Do not extrapolate or convert missing observations into zero.

### Data handling

Use stable ISO country codes and a verified Natural Earth / world-atlas map join. Keep published regional and world aggregates separate from individual countries. Prefer the published world series to an ad hoc country sum; document any necessary aggregation and its coverage. Do not equate reactor net electrical capacity with gross nameplate capacity if the source distinguishes them.

Fleet counts, construction statuses, average reactor age, and plant markers are optional only if they fit within existing route scope and have verified redistributable data; otherwise defer them explicitly. The historical generation and electricity-share explorer must work without reactor-level data.

## 7. Cost — the economics of nuclear power

Nuclear construction costs and electricity costs are not interchangeable. Explain overnight capital cost (USD/kW), construction financing, fixed and variable operating costs, fuel cost, capacity factor, lifetime, and levelized cost of electricity (USD/MWh).

### Evidence-based cost explorer

Use comparable published cost estimates or documented project data if a licensed machine-readable dataset can be verified. Distinguish observed actual project costs from forecasts and hypothetical cases. Include currency year, real/nominal basis, geography, project type, commissioning assumptions, and source. Never draw a fabricated historical nuclear LCOE series or a universal declining learning curve. Nuclear construction costs vary significantly between projects and contexts.

If a comparable historical series is unavailable, replace that portion with a clearly labeled source-backed case comparison or an educational cost-component explanation. Keep the calculator fully functional; document the limitation on `/data/` and in `QA_REPORT.md`.

### Interactive LCOE calculator

Controls: electrical capacity, overnight CAPEX per kW, construction duration, discount rate, operating lifetime, annual capacity factor, fixed O&M per kW-year, variable O&M per MWh, and fuel cost per MWh. Use editable numeric inputs plus sliders where helpful, sensible bounds, keyboard support, presets, and reset. Presets are illustrative unless explicitly backed by a cited dataset.

Suggested educational defaults: 1,000 MWe, 6,000 USD/kW, 7% real discount rate, 60-year operating lifetime, 90% capacity factor, 100 USD/kW-year fixed O&M, 5 USD/MWh variable O&M, 10 USD/MWh fuel, and a six-year construction period. These are assumptions, not market averages or a forecast. Use a consistent real-dollar basis throughout.

Pure model:

```text
Annual energy per kW (MWh) = 8.76 × capacityFactor
CRF(r,n) = r / (1 - (1+r)^(-n)), or 1/n when r = 0
```

To demonstrate construction financing transparently, assume equal overnight capital expenditures at the midpoint of each construction year, capitalized to commissioning at the chosen real rate. For integer construction duration `N >= 1`:

```text
Financed CAPEX = (overnight CAPEX / N) × sum((1+r)^(N-i-0.5), i=0..N-1)
```

For an instantaneous-build comparison (`N=0`) use overnight CAPEX directly. At zero rate financed CAPEX equals overnight CAPEX. Explain that this is a simplified spending and financing scenario, not a project-specific accounting model; omit or explicitly label taxes, inflation, subsidies, financing structure, decommissioning and waste-management assumptions.

```text
Capital component = financed CAPEX × CRF / (8.76 × capacityFactor)
Fixed O&M component = fixedOM / (8.76 × capacityFactor)
LCOE = capital component + fixed O&M component + variableOM + fuelCost
```

Show annual energy, total overnight and financed capital, annualized cost, LCOE, and a stacked cost breakdown. Provide a linked sensitivity chart for discount rate or construction duration. Illustrate a longer construction period with all other assumptions held constant; do not imply that the model captures every source of delay cost. Guard against zero energy, invalid inputs, nonfinite values, and ambiguous percentages.

## 8. Power Studio — how a plant converts heat into electricity

Flagship interactive experience. This is an educational plant-level energy-balance model, not a real reactor operations simulator. Do not include operational reactor controls, detailed core/fuel specifications, or plant control and safety procedures.

### Conceptual technical diagram

Build an original, accessible SVG illustrating the high-level energy chain: heat source → steam/heat transfer → turbine → generator → electricity, with a separate rejected-heat and cooling path. Use a simplified civilian PWR-inspired diagram and label it conceptual, not to scale. Distinguish the closed primary heat-transfer loop, secondary steam/water loop, and external cooling loop if illustrated. Do not depict them as one interconnected fluid circuit.

Clickable components reveal short educational explanations. Provide keyboard-accessible equivalents and textual descriptions. Use restrained flow animation where appropriate and pause it when hidden or reduced motion is enabled.

### Controls and calculations

| Control | Suggested range | Default |
|---|---:|---:|
| Thermal input | 300–5,000 MWth | 3,000 |
| Net thermal efficiency | 25–45% | 33% |
| Annual capacity factor | 0–100% | 90% |

These are illustrative ranges; arbitrary combinations are not engineering designs or feasible reactor specifications. Treat efficiency as net electric output divided by rated thermal input, and capacity factor as annual electric generation relative to rated net electric output over a standard 8,760-hour illustrative year. Do not model capacity factor as instantaneous efficiency or directly infer the pattern of outages.

```text
Rated electrical output (MWe) = rated thermal input (MWth) × netEfficiency
Rated rejected heat (MWth) = rated thermal input - rated electrical output
Annual generation (TWh) = rated electrical output × 8760 × capacityFactor / 1,000,000
Equivalent full-load hours = 8760 × capacityFactor
```

Display real-time energy-flow Sankey or proportional bands; numerical readouts for thermal input, net electrical capacity, rejected heat at rated output, equivalent full-load hours, and annual net generation. Use precise unit labels. Offer illustrative compact, medium, and large plant presets and reset. The energy-flow diagram represents rated operation; annual outputs are labeled separately. Do not imply cooling tower losses are the only form of rejected heat.

Default sanity check: 3,000 MWth at 33% gives 990 MWe and 2,010 MWth rejected heat. At 90% capacity factor, annual generation is 7.80516 TWh (display 7.81 TWh). The home preview must agree with these values.

## 9. Compare — not all gigawatts are equal

Compare annual generation across nuclear, solar PV, onshore wind, offshore wind, and combined-cycle natural gas using equal installed electrical capacity. Focus on explaining capacity factor rather than claiming that one metric measures overall reliability.

- Shared capacity slider (0.5–10 GW), editable technology capacity factors (0–100%), reset, and clearly labeled illustrative presets.
- Suggested initial factors: nuclear 90%, solar 22%, onshore wind 35%, offshore wind 45%, combined-cycle gas 60%. These are assumptions, not globally representative averages or guarantees.
- Dynamic horizontal generation bars sharing one axis; table with capacity, factor, annual TWh, equivalent full-load hours, and capacity required to match a reference generation target.
- Handle zero capacity factor and zero reference generation without displaying Infinity or NaN. Show an explicit unavailable result for impossible matching cases.
- Add a short explanation distinguishing capacity factor, availability, dispatchability, and system-level reliability. Avoid claiming that annual energy equivalence establishes grid reliability or substitutability.

```text
Annual generation (TWh) = capacityGW × 8.76 × capacityFactor
Required capacity (GW) = targetTWh / (8.76 × capacityFactor), when factor > 0
```

Optional within this page only if core QA is already green and no additional route is needed: a clearly illustrative daily generation profile with editable assumptions. Do not sacrifice the protected QA budget for it.

## 10. Data ingestion and methodology

Use public data downloaded during an explicit ingestion/refresh step, never at browser runtime. Do not assume that any particular URL, column name, latest year, or license has already been verified by this brief. Check actual schemas, metadata, units, terms, and coverage before using them.

Candidate sources:

| Source | Intended use |
|---|---|
| [Our World in Data — Nuclear Energy](https://ourworldindata.org/nuclear-energy) and [energy data repository](https://github.com/owid/energy-data) | Historical generation, electricity share, population, and any verified capacity series |
| [Ember data](https://ember-energy.org/data/) | Generation and electricity mix where suitable |
| [IAEA PRIS](https://pris-stats.iaea.org/) | Reactor fleet, operating history, and net electrical capacity, only where redistribution is permitted |
| [World Nuclear Association](https://world-nuclear.org/) | Context and cross-checks, subject to licensing |
| [OECD Nuclear Energy Agency](https://www.oecd-nea.org/) | Published cost studies and projected generating-cost estimates |
| [World Nuclear Industry Status Report](https://www.worldnuclearreport.org/) | Fleet and construction context, subject to licensing |
| [Natural Earth](https://www.naturalearthdata.com/) / world-atlas | Offline map geometry and country identifiers |

Primary approach: choose a verified, licensed OWID/Ember generation and share dataset early. Extract only the columns needed; verify units rather than copying guessed schema names. Capacity and cost series may require separate sources; omit unsupported metrics instead of substituting mislabeled data. Do not bypass access controls, scrape restricted databases, or redistribute material without permission. Link to source-only references if necessary.

Ingestion script must validate required headers, unique country/year/metric keys, numeric domains, missing values, country aliases, and coverage; fail explicitly on schema changes. Record source and upstream attribution, URL, retrieval date, version or checksum, license, observation coverage, currency basis where applicable, transformations, and missing-data policy in `data/manifest.json`. Do not silently reconcile incompatible sources. Commit validated compact JSON and permitted processed CSV files so subsequent builds work offline. Put downloadable CSVs in the static public data directory. Keep raw bulk files out of client bundles.

`/data/` should distinguish observations, derived metrics, published estimates, and illustrative model assumptions. Show source links, units, date ranges, methodology/formulas, definitions, limitations, and functional downloads for datasets permitted to be redistributed. Missing data must be clearly represented everywhere, not replaced with invented figures. All UI headline statistics come from the validated data, not hardcoded numbers in this brief.

## 11. Mandatory responsiveness and quality gates

The previous agent-built websites contained UI and responsiveness bugs. Prevent recurrence with continuous browser verification and an explicit finish gate.

- Design reusable shells first. Use intrinsic sizing, `min-width: 0`, `minmax(0, 1fr)`, responsive container sizing, and SVG viewBox. Do not use page-level `overflow-x: clip` or `overflow: hidden` to conceal layout issues. Fix the overflowing element. Intentional decorative clipping and contained table scrolling are allowed.
- Charts and maps must respond to container changes using ResizeObserver or an equivalent reliable mechanism; clean up observers and chart instances on unmount. Prevent zero-height initialization and stale dimensions after navigation.
- At mobile widths, controls must stack without truncating the visualization. Menus, tooltips, dialogs, legends, labels, and readouts must stay usable. Use at least 44px touch targets for meaningful controls, visible focus, keyboard navigation, accessible names, semantic headings and labels, and WCAG AA contrast for text and controls.
- Handle long country names, missing data, four selections, invalid URL parameters, large cost numbers, zero values, min/max sliders, and extreme model combinations. No dead controls, broken links, hydration warnings, console errors, unexpected asset failures, or layout shifts.
- Test actual browser resizing and breakpoint boundaries; include 125% and 150% zoom where tooling supports it. Also test increased text size and reduced motion. Report unsupported verification honestly.
- After each route, run relevant unit tests and inspect actual browser renders at 375px, 768px, and 1280px widths. Fix identified defects before proceeding. Do not postpone all QA until the end.

### Final viewport matrix (CSS pixels)

| Device class | Viewport |
|---|---|
| Small mobile | 320 × 568 |
| Standard mobile | 375 × 812 |
| Large mobile | 430 × 932 |
| Tablet portrait | 768 × 1024 |
| Tablet landscape | 1024 × 768 |
| Compact laptop | 1280 × 720 |
| MacBook Air class | 1440 × 900 |
| Desktop | 1920 × 1080 |

Run automated overflow and interaction checks on all six routes across the matrix. Capture full-page screenshots for each route at mobile, tablet, and desktop widths and **actually inspect the rendered screenshots** using available browser/image tools. Generating screenshots is not visual inspection. Inspect layout alignment, visual rhythm, chart labels, mobile navigation, focus indicators, tooltips and state changes. Re-run relevant tests and inspect affected screenshots after fixes. If screenshot inspection is impossible, state that in QA_REPORT.md and do not claim visual sign-off.

## 12. Tests and definition of done

### Unit tests

- Energy balance conservation, default sanity check, zero and full capacity factor, unit conversion, efficiency input bounds, and invalid input handling.
- CRF zero-rate branch, construction duration zero, financed CAPEX at zero rate, positive-rate construction-duration sensitivity, cost breakdown summation, zero energy and invalid inputs.
- Comparison annual energy and required-capacity formulas; equal-factor cases; zero generation and zero factor.
- Data parsing, duplicate keys, missing values, country joins, per-capita derivations if present, URL state validation, and world/region exclusions.

### Browser tests

- All six routes, direct navigation, active nav state, mobile menu, keyboard access, and no placeholder links.
- Home preview controls and agreement with Studio; Growth year playback, metric selection, country search/select/remove/reset, chart/table updates and URL restoration.
- Cost inputs, presets, sensitivity chart, reset and edge-case validation; Studio diagram interactions and live readouts; Compare sliders and impossible matching results.
- Data downloads, responsive tables, chart resize, console/page errors, missing assets, and unexpected horizontal overflow. Run tests against a served static export, not just the dev server.

### Completion checklist

- TypeScript, lint, unit and browser tests actually run and pass (or report exact failures).
- Production `next build` creates `out/`; serve it on a local static server and verify direct links and at least one end-to-end journey with external network requests blocked.
- All required interactions function with truthful data and explicit model assumptions.
- No known critical or major UI, responsiveness, or functional defects. No hidden overflow patches used to disguise bugs.
- README includes install, explicit data refresh, dev, test, build, and static serve commands.
- `QA_REPORT.md` records routes, viewports, commands/results, screenshot paths and actual inspection status, defects fixed, data limitations, deferred features, and remaining issues. Never claim a test or visual check was completed if it was not.

## 13. Five-hour Sol Extra High execution plan

| Elapsed time | Minutes | Deliverable |
|---|---:|---|
| 00:00–00:25 | 25 | Inspect workspace and attachment, scaffold, design tokens, reusable shells, test harness |
| 00:25–01:05 | 40 | Verify and ingest datasets, home and data pages, initial browser checks |
| 01:05–01:45 | 40 | Growth explorer, map and historical charts |
| 01:45–02:20 | 35 | Cost explorer, LCOE calculator and sensitivity visualization |
| 02:20–03:20 | 60 | Shared energy model, Power Studio, comparison page and integrated checks |
| 03:20–04:30 | 70 | Feature freeze; inspect screenshots, responsive states, accessibility, bug fixing |
| 04:30–05:00 | 30 | Regression tests, offline static export verification, README and QA report |
| **Total** | **300** | **200 minutes implementation + 100 minutes protected QA** |

Allocations are planning targets, not an instruction to wait or consume the entire budget. Stop adding features by approximately 03:20. If source acquisition is blocked, use the documented fallback approach; do not spend the entire session searching for one dataset. If scope overruns, simplify diagrams or optional data metrics and retain the test budget. Do not start P1 work even if time remains. Use remaining capacity to fix defects, improve visual quality, and verify the export; stop when the P0 acceptance criteria are met.

## 14. Final instruction to Codex

Proceed autonomously using Sol Extra High for this five-hour window. Read the attached Linear design reference completely, apply it consistently, prioritize the six P0 routes, and deliver a trustworthy, polished offline website. Keep all nuclear simulations at the conceptual civilian plant-energy and economics level. Avoid fabricated data and operational reactor simulation. Inspect the rendered website throughout implementation. A green build is necessary, but is not evidence that the UI is correct. A smaller, reliable website is preferable to a larger website with bugs.
