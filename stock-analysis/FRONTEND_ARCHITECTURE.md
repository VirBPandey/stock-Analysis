# Frontend Architecture

## Purpose

The frontend is a React 18 and TypeScript single-page application for stock
analysis, portfolio management, and mock Entra authentication. It uses React
Router for navigation, Redux Toolkit for shared stock state, and Axios for API
communication.

## Main Structure

```text
src/
|-- app/                  Application routing and layout
|-- features/             User-facing feature modules
|   |-- auth/             Authentication context, login, and auth types
|   |-- portfolio/        Portfolio feature
|   |-- portfolio-analysis/
|   `-- stock-analysis/
|-- components/           Shared or legacy reusable UI components
|-- hooks/                Reusable state and business-logic hooks
|-- services/             HTTP client and domain API clients
|-- store/                Redux store and slices
|-- config/               Environment-dependent configuration
|-- types/                Shared domain models
`-- utils/                Formatting, validation, and UI helpers
```

## Startup and Rendering Flow

1. `src/index.tsx` mounts the React application.
2. Redux `Provider` supplies the application store.
3. `src/App.tsx` wraps the application in `AuthProvider`.
4. `src/app/AppRoutes.tsx` creates the browser router.
5. `src/app/AppLayout.tsx` renders the common header, navigation, and route
   outlet.
6. `src/app/ProtectedRoute.tsx` decides whether the requested route is
   accessible.

The application uses route-level guards instead of conditionally adding route
definitions. This keeps every route visible in one place and makes authorization
behavior easier to review.

## Authentication Flow

```text
Login
  -> useAuth().login()
  -> mockEntra.signIn()
  -> authApi.mockEntraLogin()
  -> HTTP client
  -> POST /api/auth/mock-entra/token
  -> authStorage.saveSession()
  -> AuthContext user state
  -> route navigation
```

The authentication module is located in `src/features/auth`:

- `AuthContext.tsx` owns the current user and authentication initialization.
- `Login.tsx` collects credentials and handles login errors.
- `types.ts` defines authentication domain types.
- `src/services/mockEntra.ts` adapts the mock Entra token response.
- `src/services/authStorage.ts` owns local storage access.

On startup, `AuthContext` reads the token and user from storage. While storage is
being checked, route guards show a loading state. Invalid or incomplete storage
is cleared so the application cannot appear authenticated without a complete
session.

## Authorization Flow

`ProtectedRoute` is an outlet-based route guard:

- If authentication is still initializing, it renders a loading state.
- If the user is not authenticated, it redirects to `/login`.
- If a route requires `admin`, a non-admin user is redirected to `/stocks`.
- Otherwise, it renders the requested route through `<Outlet />`.

The frontend guard improves navigation, but backend authorization remains the
security boundary. The backend validates the JWT and roles on protected API
endpoints.

## API and Service Flow

```text
Feature component or hook
  -> domain service (stocks, portfolio, soldShares, auth)
  -> src/services/http.ts
  -> backend API
```

The service layer is split by domain:

- `services/http.ts` creates the shared Axios client and attaches the bearer
  token.
- `services/auth.ts` contains authentication API calls.
- `services/stocks.ts` contains stock API calls.
- `services/portfolio.ts` contains portfolio API calls.
- `services/soldShares.ts` contains sold-share API calls.
- `services/api.ts` remains as a compatibility re-export for older imports.

The API base URL and timeout come from `src/config/env.ts`. The browser reads
`REACT_APP_API_BASE_URL` when provided and otherwise uses
`http://localhost:5120/api`.

The Axios request interceptor reads the access token through `authStorage` and
adds `Authorization: Bearer <token>` to API requests. The mock token endpoint
does not need an existing bearer token.

## State Management

The application uses two state approaches:

- Redux Toolkit owns shared stock state and the portfolio slice in
  `src/store`.
- Feature hooks own UI-local or feature-specific state.

For example:

- `useStockFilters` owns search, sector, rating, and sort state.
- `useStockActions` owns stock modal and CRUD action state.
- `usePortfolio` loads portfolio and stock data, enriches portfolio entries,
  and groups transactions into stock positions.
- `usePortfolioUI` owns portfolio expansion and target-modal state.

Keep server data in a service or Redux state. Keep temporary interaction state
in a custom hook or component.

## Feature Boundaries

Feature modules should contain their own route-facing component, feature-local
hooks, feature-local UI, and feature-specific types.

Shared UI belongs in `src/components/common`. Domain models belong in
`src/types`. Cross-feature helper behavior belongs in `src/utils`.

Current feature modules:

- `features/auth`: login and authentication session
- `features/stock-analysis`: stock list, filtering, table, and CRUD UI
- `features/portfolio`: transaction and position management
- `features/portfolio-analysis`: portfolio stock analysis

## Adding a New Feature

1. Create a folder under `src/features/<feature-name>`.
2. Add a feature entry point such as `index.ts`.
3. Add feature-local components and hooks.
4. Add domain API calls to `src/services`.
5. Add route definitions to `src/app/AppRoutes.tsx`.
6. Add navigation links to `src/app/AppLayout.tsx`.
7. Add shared domain types to `src/types` when multiple features use them.

## Naming and Dependency Rules

- Components use PascalCase.
- Hooks start with `use`.
- Domain API modules use singular feature names such as `stocks.ts`.
- Features should not import from another feature's private files.
- Components should import domain services rather than using Axios directly.
- Application routing belongs in `src/app`, not in individual feature modules.
- Authentication storage access belongs in `authStorage`, not in components.

## Build and Validation

From `stock-analysis`:

```powershell
npm run build
```

The build performs TypeScript checking and creates the production bundle.

For focused test execution:

```powershell
npm test -- --watchAll=false
```

When changing authentication or routing, verify:

1. An unauthenticated user is redirected to `/login`.
2. A user role cannot open admin routes.
3. A valid mock Entra token is stored and sent to protected APIs.
4. Logout clears the session and redirects or hides protected navigation.
