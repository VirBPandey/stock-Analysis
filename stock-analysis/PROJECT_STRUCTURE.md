# Project Structure Visual Guide

## Current Frontend Source Tree

This tree lists the checked-in contents of `src/`. Other project-root entries are intentionally omitted rather than inferred.

```text
stock-analysis/
└── src/
    ├── app/
    │   ├── AppLayout.tsx
    │   ├── AppRoutes.tsx
    │   └── ProtectedRoute.tsx
    ├── components/
    │   ├── common/
    │   │   ├── FormFields.tsx
    │   │   ├── Loading.tsx
    │   │   └── index.ts
    │   ├── CurrentPriceModal.tsx
    │   ├── EmptyState.tsx
    │   ├── NearTargetShares.tsx
    │   ├── SoldShares.tsx
    │   ├── StockFormModal.tsx
    │   ├── TargetPriceModal.tsx
    │   └── TransactionModal.tsx
    ├── config/
    │   └── env.ts
    ├── constants/
    │   └── index.ts
    ├── features/
    │   ├── auth/
    │   │   ├── AuthContext.tsx
    │   │   ├── Login.tsx
    │   │   ├── index.ts
    │   │   └── types.ts
    │   ├── portfolio/
    │   │   ├── ErrorState.tsx
    │   │   ├── Portfolio.tsx
    │   │   ├── PortfolioHeader.tsx
    │   │   ├── PortfolioSectorFilter.tsx
    │   │   ├── PositionCard.tsx
    │   │   ├── PositionsList.tsx
    │   │   ├── TransactionTable.tsx
    │   │   └── index.ts
    │   ├── portfolio-analysis/
    │   │   ├── PortfolioAnalysis.tsx
    │   │   ├── PortfolioFilters.tsx
    │   │   ├── PortfolioHeader.tsx
    │   │   ├── PortfolioStockRow.tsx
    │   │   ├── PortfolioStockTable.tsx
    │   │   ├── index.ts
    │   │   └── usePortfolioMetrics.ts
    │   └── stock-analysis/
    │       ├── RatingFilter.tsx
    │       ├── SectorFilter.tsx
    │       ├── StockAnalysis.tsx
    │       ├── StockAnalysisHeader.tsx
    │       ├── StockFilters.tsx
    │       ├── StockTable.tsx
    │       ├── StockTableRow.tsx
    │       ├── index.ts
    │       └── useClickOutside.ts
    ├── hooks/
    │   ├── useModalManagement.ts
    │   ├── useNearTargetCount.ts
    │   ├── usePortfolio.ts
    │   ├── usePortfolioUI.ts
    │   ├── useRedux.ts
    │   ├── useStockActions.ts
    │   ├── useStockFilters.ts
    │   └── useStockForm.ts
    ├── services/
    │   ├── api.ts
    │   ├── auth.ts
    │   ├── authStorage.ts
    │   ├── http.ts
    │   ├── index.ts
    │   ├── mockEntra.ts
    │   ├── portfolio.ts
    │   ├── soldShares.ts
    │   └── stocks.ts
    ├── store/
    │   ├── index.ts
    │   ├── portfolioSlice.ts
    │   └── stocksSlice.ts
    ├── types/
    │   └── index.ts
    ├── utils/
    │   ├── errors.ts
    │   ├── formatters.ts
    │   ├── portfolioHelpers.ts
    │   ├── portfolioUtils.ts
    │   ├── stockUtils.ts
    │   └── uiUtils.ts
    ├── App.css
    ├── App.test.tsx
    ├── App.tsx
    ├── index.css
    ├── index.tsx
    ├── logo.svg
    ├── reportWebVitals.ts
    └── setupTests.ts
```

## How the Current Code Is Grouped

- `app/` contains the layout, route definitions, and protected-route component.
- `features/` groups authentication, portfolio, portfolio analysis, and stock analysis code.
- `components/` contains shared UI components; common form fields and loading UI are in `components/common/`.
- `services/` contains the API, HTTP, authentication, portfolio, sold-share, and stock service modules.
- `store/` contains the Redux store and the `stocksSlice.ts` and `portfolioSlice.ts` slices.
- `hooks/` contains shared hooks. Feature-specific hooks can also be found inside feature directories.
- `types/index.ts` contains shared type definitions, including model interfaces such as `Stock`.
- `features/auth/AuthContext.tsx` contains the authentication context.

## Import Guidance

No `@/` path alias is configured in the current TypeScript setup. Follow the relative-import style used by the surrounding code, or deliberately configure and validate an alias before adopting one. For example, from a file in `src/features/stock-analysis/`, a relative import to a shared utility would use a path like:

```tsx
import * as errors from "../../utils/errors";
```

## Representative Data Flow

The precise path varies by feature, but an interaction may pass through a component and hook or service before application state and UI are updated:

```text
User interaction
    ↓
Component or feature
    ↓
Hook and/or service
    ↓
External API or local application state
    ↓
Updated state and rendered UI
```

## Conventions and Extension Guidance

Use the conventions already established by the relevant feature and neighboring files. Current examples include PascalCase component filenames, `use`-prefixed hook filenames, and camelCase utility filenames. Redux slices currently use the names `stocksSlice.ts` and `portfolioSlice.ts` directly under `store/`; do not assume there is a `store/slices/` subdirectory.

For new work, place code with its current responsibility: route concerns in `app/`, feature-specific UI and logic with that feature, reusable UI in `components/`, shared API work in `services/`, and broadly shared types or utilities in `types/` or `utils/`. These are extension guidelines, not claims that additional example files or directories already exist.

## Learning Path Through Existing Files

1. Start with `src/App.tsx` and `src/app/AppRoutes.tsx` to see app composition and routing.
2. Read `src/features/stock-analysis/StockAnalysis.tsx` and its nearby table/filter components.
3. Explore `src/hooks/useStockFilters.ts` and the relevant feature hooks.
4. Review `src/store/index.ts`, `src/store/stocksSlice.ts`, and `src/store/portfolioSlice.ts` for Redux setup.
5. Follow the relevant module under `src/services/` and shared helpers under `src/utils/`.
6. For authentication, examine `src/features/auth/AuthContext.tsx` and the related service modules.

## Code Quality Checklist

Before committing code:

- [ ] Place the file with the existing responsibility and feature boundaries.
- [ ] Follow nearby naming and formatting conventions.
- [ ] Type component props and function boundaries appropriately.
- [ ] Handle expected errors and loading states.
- [ ] Remove unused imports and temporary debugging output.
- [ ] Keep imports consistent with the current project setup.
