# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install        # Install dependencies (required before any other commands)
npm start          # Dev server at http://localhost:3000
npm test           # Run tests in watch mode
npm test -- --watchAll=false  # Run tests once (CI mode)
npm run build      # Production build → /build
```

## Architecture

**forge3d** is a single-page React 19 marketing/e-commerce site for a 3D printing and CAD design service. It was bootstrapped with Create React App.

### Everything lives in `src/App.js`

The entire application is one large component file (~1,190 lines). There is no routing library — sections are scrolled to via anchor links. All state is local `useState` with no global state manager.

Key data arrays defined at module level act as the content layer:
- `NAV_LINKS`, `SERVICES`, `SHOP_FILES`, `SHOP_PRODUCTS`, `PORTFOLIO`, `TESTIMONIALS`, `FAQ`

Key sub-components defined inside the same file:
- `WireframeCanvas` — animated canvas (requestAnimationFrame loop) with rotating cubes, gears, and particles
- `ServiceCard`, `ShopCard`, `PortfolioGrid/PortfolioItem`, `FAQItem`, `SectionHeader`, `CartIcon`, `StarRating`

### Styling

All styles are inline (`style={{ ... }}`) or via `<style>` tags injected in the JSX. There are no CSS modules, no CSS files, and no CSS-in-JS libraries. Responsive breakpoints are handled with inline media query strings or conditional style logic based on window width tracked in state.

### No backend

The site has no API calls. Forms (quote request, contact, newsletter) are UI-only — submissions update local state and show confirmation messages. The cart is local state only (no persistence).

### Tests

One test file exists (`src/App.test.js`) with a placeholder test that checks for a "learn react" link — this test currently fails against the real app and should be replaced with meaningful tests before shipping.
