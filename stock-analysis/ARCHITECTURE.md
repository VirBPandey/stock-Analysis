# Stock Analysis Project Architecture

## Current `src/` Structure

The tree below reflects the checked-in frontend source files. It describes the current organization, not a prescribed template.

```text
src/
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

## Current Organization

- **Routing and layout:** Route definitions, the shared layout, and route protection are in `app/`.
- **Feature UI:** Authentication, portfolio, portfolio analysis, and stock analysis components are grouped in `features/`.
- **Shared UI:** Reusable components live in `components/`; shared form fields and loading UI are in `components/common/`.
- **State:** The Redux store is configured in `store/index.ts` and uses `stocksSlice.ts` and `portfolioSlice.ts`.
- **Services:** API, HTTP, authentication, portfolio, sold-share, and stock service modules are in `services/`.
- **Hooks:** Shared hooks are in `hooks/`; feature-specific hooks also live with their features.
- **Types and utilities:** Shared types are in `types/index.ts` (including model interfaces such as `Stock`); helpers are organized under `utils/`.
- **Authentication context:** `AuthContext.tsx` is part of `features/auth/`, not a top-level context directory.

The frontend uses React and TypeScript, Redux Toolkit for Redux state management, and Axios. The files are grouped by responsibility, with feature-specific UI alongside shared services, hooks, types, and utilities.

## Representative Data Flow

Depending on the interaction, UI components can use hooks and service modules to load or update data, with Redux state used for shared stock and portfolio state. This is a conceptual overview, not a requirement that every operation follow an identical path.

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

## Extension Guidance

When adding functionality, prefer the existing organization: place route concerns in `app/`, feature-specific UI and logic with the relevant feature, reusable UI in `components/`, shared API work in `services/`, and genuinely shared types or utilities in `types/` or `utils/`. Treat these as conventions to follow where appropriate; do not assume a missing directory or module already exists.

The current Redux slices are in `store/` as `stocksSlice.ts` and `portfolioSlice.ts`. If a future feature needs Redux state, follow the existing store setup rather than assuming a `store/slices/` directory.
