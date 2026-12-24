# Stock Analysis Project Architecture

## 📁 Project Structure Overview

This document explains the refactored project structure designed for maintainability and scalability.

```
src/
├── config/              # Configuration files and constants
│   ├── api.config.ts   # API configuration
│   └── env.ts          # Environment variables
├── constants/           # Global constants
│   ├── index.ts
│   ├── messages.ts
│   └── validation.ts
├── types/               # TypeScript type definitions
│   ├── index.ts
│   ├── models.ts       # Data models (Stock, Portfolio, etc.)
│   ├── api.ts          # API response types
│   └── ui.ts           # UI component types
├── services/            # Business logic & API calls
│   ├── api/
│   │   ├── client.ts   # Axios instance
│   │   ├── auth.api.ts
│   │   ├── stocks.api.ts
│   │   └── portfolio.api.ts
│   ├── storage/        # Local storage management
│   └── index.ts        # Barrel exports
├── store/               # Redux state management
│   ├── slices/
│   │   ├── auth.slice.ts
│   │   ├── stocks.slice.ts
│   │   └── portfolio.slice.ts
│   ├── hooks.ts        # Redux hooks
│   └── index.ts
├── hooks/               # Custom React hooks
│   ├── useAuth.ts
│   ├── useStockForm.ts
│   ├── useTableSort.ts
│   └── index.ts
├── utils/               # Utility functions
│   ├── errors.ts       # Error handling
│   ├── validation.ts   # Data validation
│   ├── formatters.ts   # Data formatting
│   └── index.ts
├── components/          # Reusable UI components
│   ├── common/
│   │   ├── Button.tsx
│   │   ├── Modal.tsx
│   │   ├── Loading.tsx
│   │   └── index.ts
│   ├── form/
│   │   ├── FormField.tsx
│   │   ├── Select.tsx
│   │   └── index.ts
│   ├── layout/
│   │   ├── Header.tsx
│   │   ├── Sidebar.tsx
│   │   └── index.ts
│   └── index.ts
├── features/            # Feature-specific components & logic
│   ├── auth/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   └── index.ts
│   ├── stocks/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   └── index.ts
│   └── portfolio/
├── pages/               # Page components (route destinations)
│   ├── Dashboard.tsx
│   ├── NotFound.tsx
│   └── index.ts
├── App.tsx              # Main app component
├── index.tsx            # Entry point
└── App.css
```

## 🏗️ Architecture Principles

### 1. **Separation of Concerns**

- **Services**: Handle all API calls and external integrations
- **Store**: Manage global state with Redux
- **Hooks**: Encapsulate component logic
- **Components**: Present UI and handle user interactions
- **Utils**: Provide pure functions for common operations

### 2. **Feature-Based Organization**

Each feature (`stocks`, `portfolio`, `auth`) is self-contained with:

- Components (UI elements specific to the feature)
- Hooks (feature-specific logic)
- Pages (route destinations)

### 3. **Type Safety**

- All external data is typed with interfaces in `types/`
- Redux hooks provide autocomplete and type checking
- API responses are validated against types

### 4. **Reusability**

- Common UI components in `components/common/`
- Form components in `components/form/`
- Custom hooks for shared logic
- Utility functions for repeated operations

### 5. **Error Handling**

- Centralized error handling in `utils/errors.ts`
- Consistent error messages
- User-friendly error displays

## 🔄 Data Flow

```
User Interaction
    ↓
Component Event Handler
    ↓
Redux Action / Hook
    ↓
Service Layer (API Call)
    ↓
Redux Store Update
    ↓
Component Re-render
```

## 🎯 Best Practices Implemented

### Redux Slices

- Use `createAsyncThunk` for async operations
- Keep state normalized
- Use `extraReducers` for async status handling

### Custom Hooks

- Prefix with `use` for React hook naming convention
- Return object destructuring pattern: `{ data, loading, error }`
- Handle cleanup and dependencies properly

### Components

- Functional components with hooks
- Props typed with interfaces
- Separated concerns (container vs presentational)

### Type Definitions

- Group related types in `types/models.ts`
- Export with barrel files for clean imports
- Use strict TypeScript settings

## 📚 Navigation Example

**To add a new stock:**

1. User clicks "Add Stock" → triggers `handleAddStock`
2. Component dispatches `createStock(stockData)` thunk
3. Service layer calls API via `stocksApi.create()`
4. Redux updates state with new stock
5. Component subscribes and displays updated list

## 🚀 Scaling Guidelines

### Adding a New Feature

1. Create `features/featureName/` folder
2. Add pages, components, and hooks
3. Create Redux slice in `store/slices/`
4. Add API service in `services/api/`
5. Add types in `types/`

### Adding Shared Functionality

1. Create in `utils/` if it's a pure function
2. Create in `hooks/` if it's React-specific
3. Create in `components/` if it's UI-related
4. Export from respective `index.ts` files

## 🔍 Debugging Tips

- Use Redux DevTools for state inspection
- Check browser console for API errors
- Verify types match with API responses
- Test components in isolation first
