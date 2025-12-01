# Interactive Conversion Line Chart

Dark-themed dashboard for exploring A/B test conversion rates. The view consumes the provided `data.json`, calculates conversion percentages, and renders interactive lines with hover insights, zoom controls, theming, and export support.

## Stack

- React 19 + TypeScript + Vite
- Recharts for the chart primitives
- CSS Modules for scoped styling
- `html-to-image` for PNG export utilities

## Key Features

- Multi-select variation picker that guarantees at least one active line
- Day/Week switch with automatic Y-axis scaling by visible data
- Line style selector (line, smooth, or filled area)
- Zoom in/out controls with reset, plus keyboard/mouse hover vertical guideline
- Custom tooltip that highlights the best performer and formats values as percentages
- Light/Dark theme toggle (dark is default to match the mockup)
- PNG export of the current chart viewport
- Responsive layout across 671–1300 px viewports

## Getting Started

```bash
cd chart-app
npm install
npm run dev
```

Open `http://localhost:5173` to view the dashboard. The data is bundled with the app, so no additional services are needed.

## Scripts

- `npm run dev` – start the Vite dev server
- `npm run build` – type-check and build the production bundle
- `npm run preview` – preview the production build locally
- `npm run deploy` – build and publish the `dist` folder to GitHub Pages (runs `npm run build` automatically)

## Notes

- Before deploying, run `npm run build` once locally to ensure the bundle compiles without errors.
- To publish on GitHub Pages: configure the repository to serve from the `gh-pages` branch, run `npm run deploy`, and let the `gh-pages` CLI push the latest `dist` output.
