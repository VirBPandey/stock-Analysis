# Project Structure Visual Guide

## 📂 Complete Directory Tree (Refactored)

```
stock-analysis/
├── public/
│   ├── index.html
│   └── manifest.json
│
├── src/
│   ├── config/                          # ⭐ NEW: Environment Configuration
│   │   └── env.ts                       # API URLs, timeouts, auth keys
│   │
│   ├── constants/                       # ⭐ IMPROVED: Better organized
│   │   └── index.ts                     # Constants grouped by feature
│   │
│   ├── types/                           # Type definitions
│   │   └── index.ts                     # All interfaces in one place
│   │
│   ├── services/                        # Business logic & external calls
│   │   └── api.ts                       # API client and endpoints
│   │
│   ├── store/                           # Redux state management
│   │   ├── index.ts                     # Store configuration
│   │   ├── portfolioSlice.ts
│   │   └── stocksSlice.ts               # ⭐ IMPROVED: Better documented
│   │
│   ├── utils/                           # Utility functions
│   │   ├── errors.ts                    # ⭐ NEW: Error handling
│   │   ├── formatters.ts                # ⭐ NEW: Data formatting
│   │   ├── portfolioHelpers.ts
│   │   ├── portfolioUtils.ts
│   │   ├── stockUtils.ts
│   │   └── uiUtils.ts
│   │
│   ├── hooks/                           # Custom React hooks
│   │   ├── index.ts                     # Barrel export
│   │   ├── useAuth.ts
│   │   ├── useModalManagement.ts
│   │   ├── useNearTargetCount.ts
│   │   ├── usePortfolio.ts
│   │   ├── usePortfolioUI.ts
│   │   ├── useRedux.ts
│   │   ├── useStockActions.ts           # ⭐ NEW: CRUD operations
│   │   ├── useStockFilters.ts           # ⭐ NEW: Filtering logic
│   │   └── useStockForm.ts
│   │
│   ├── components/                      # Reusable UI components
│   │   ├── index.ts
│   │   ├── EmptyState.tsx
│   │   ├── Login.tsx
│   │   ├── NearTargetShares.tsx
│   │   ├── ProtectedRoute.tsx
│   │   ├── SoldShares.tsx
│   │   ├── StockFormModal.tsx
│   │   ├── TargetPriceModal.tsx
│   │   ├── TransactionModal.tsx
│   │   │
│   │   └── common/                      # Common UI elements
│   │       ├── index.ts
│   │       ├── FormFields.tsx
│   │       ├── Loading.tsx
│   │       └── ... other shared components
│   │
│   ├── context/                         # React Context (auth, etc.)
│   │   └── AuthContext.tsx
│   │
│   ├── features/                        # Feature modules
│   │   │
│   │   ├── stock-analysis/              # Stock Analysis Feature
│   │   │   ├── index.ts
│   │   │   ├── StockAnalysis.tsx        # Main component
│   │   │   ├── StockAnalysis.refactored.tsx  # ⭐ NEW: Example refactor
│   │   │   ├── StockAnalysisHeader.tsx
│   │   │   ├── StockFilters.tsx
│   │   │   ├── StockTable.tsx
│   │   │   ├── StockTableRow.tsx
│   │   │   ├── RatingFilter.tsx
│   │   │   ├── SectorFilter.tsx
│   │   │   ├── useClickOutside.ts
│   │   │   └── ... other related files
│   │   │
│   │   ├── portfolio/                   # Portfolio Feature
│   │   │   ├── index.ts
│   │   │   ├── Portfolio.tsx
│   │   │   ├── PortfolioHeader.tsx
│   │   │   ├── ... portfolio specific files
│   │   │   └── ErrorState.tsx
│   │   │
│   │   └── portfolio-analysis/          # Portfolio Analysis Feature
│   │       ├── index.ts
│   │       ├── PortfolioAnalysis.tsx
│   │       ├── PortfolioFilters.tsx
│   │       ├── usePortfolioMetrics.ts
│   │       └── ... other related files
│   │
│   ├── App.tsx                          # Main App component
│   ├── App.css
│   ├── index.tsx                        # Entry point
│   └── index.css
│
├── build/                               # Production build
│   └── ... build output files
│
├── ARCHITECTURE.md                      # ⭐ NEW: Architecture guide
├── REFACTORING_GUIDE.md                 # ⭐ NEW: How to use new patterns
├── BEST_PRACTICES.md                    # ⭐ NEW: React/Redux best practices
├── QUICK_START.md                       # ⭐ NEW: Getting started
├── REFACTORING_SUMMARY.md               # ⭐ NEW: What changed
│
├── package.json
├── tsconfig.json
└── .gitignore
```

## 🎯 Feature Structure Pattern

Each feature follows this pattern:

```
features/
└── feature-name/
    ├── index.ts                 # Barrel export
    ├── Feature.tsx              # Main/container component
    ├── FeatureHeader.tsx        # Header component
    ├── FeatureList.tsx          # List component
    ├── FeatureFilters.tsx       # Filter component
    ├── FeatureRow.tsx           # Row/item component
    ├── useFeatureActions.ts     # Custom hook for actions
    ├── useFeatureFilters.ts     # Custom hook for filters
    └── ... other related components
```

**Benefits**:

- Easy to find related code
- Clear ownership of each feature
- Easier to move/refactor feature
- Better for teams working on different features

## 📦 Import Organization

### Old Way (Don't Do This)

```tsx
import { something } from "../../../utils/errors";
import { something } from "../../../../hooks/useRedux";
```

### New Way (Path Aliases)

```tsx
import { parseApiError } from "@/utils/errors";
import { useAppDispatch } from "@/hooks/useRedux";
```

**Setup in tsconfig.json**:

```json
{
  "compilerOptions": {
    "baseUrl": "src",
    "paths": {
      "@/*": ["*"]
    }
  }
}
```

## 🔄 Data Flow Visualization

```
┌─────────────────────────────────────────┐
│         User Interaction                 │
│    (Click button, type search, etc)     │
└──────────────┬──────────────────────────┘
               │
               ▼
┌──────────────────────────────────────┐
│     Component Event Handler          │
│  (onClick, onChange, etc)            │
└──────────────┬───────────────────────┘
               │
               ▼
┌──────────────────────────────────────┐
│    Custom Hook or Redux Action       │
│  (useStockFilters, dispatch, etc)    │
└──────────────┬───────────────────────┘
               │
               ▼
┌──────────────────────────────────────┐
│       Service Layer (API)             │
│  (stocksApi.create, axios, etc)      │
└──────────────┬───────────────────────┘
               │
               ▼
┌──────────────────────────────────────┐
│    Error Handling & Parsing          │
│  (parseApiError, logError, etc)      │
└──────────────┬───────────────────────┘
               │
               ▼
┌──────────────────────────────────────┐
│     Redux Store Update               │
│  (State changed)                     │
└──────────────┬───────────────────────┘
               │
               ▼
┌──────────────────────────────────────┐
│    Component Re-render               │
│  (useSelector detects change)        │
└──────────────┬───────────────────────┘
               │
               ▼
┌──────────────────────────────────────┐
│    UI Updated on Screen              │
│  (User sees new data)                │
└──────────────────────────────────────┘
```

## 🎨 File Naming Conventions

| File Type        | Pattern                    | Example              |
| ---------------- | -------------------------- | -------------------- |
| React Component  | `PascalCase.tsx`           | `StockTable.tsx`     |
| Custom Hook      | `usePascalCase.ts`         | `useStockFilters.ts` |
| Utility Function | `camelCase.ts`             | `formatters.ts`      |
| Redux Slice      | `featureName.slice.ts`     | `stocks.slice.ts`    |
| Type Definition  | `camelCase.ts`             | `api.types.ts`       |
| CSS Stylesheet   | `PascalCase.css`           | `StockTable.css`     |
| Context          | `PascalName.tsx`           | `AuthContext.tsx`    |
| Constants        | `UPPER_CASE` in `index.ts` | `SEARCH_MIN_LENGTH`  |

## 🔗 Module Dependency Map

```
Components
    ↑
    ├── use Hooks
    │       ↑
    │       ├── use Redux Store
    │       │       ↑
    │       │       ├── use Thunks
    │       │       │       ↑
    │       │       │       └── use Services (API)
    │       │       │
    │       │       └── use State Slices
    │       │
    │       └── use Utilities
    │               ├── Formatters
    │               ├── Validators
    │               └── Error Handlers
    │
    └── use Other Components
```

## 📋 Where to Put New Code

| What                | Where                                      |
| ------------------- | ------------------------------------------ |
| New screen/page     | `features/feature-name/`                   |
| New button/input    | `components/form/` or `components/common/` |
| Shared logic        | `hooks/useYourLogic.ts`                    |
| Data transformation | `utils/transformers.ts`                    |
| API endpoints       | `services/api.ts`                          |
| Global state        | `store/featureSlice.ts`                    |
| Constants           | `constants/index.ts`                       |
| Type definitions    | `types/index.ts`                           |
| Error handling      | `utils/errors.ts`                          |
| Data formatting     | `utils/formatters.ts`                      |

## 🎓 Learning Path Through Code

### Beginner Path

1. Read `QUICK_START.md`
2. Look at `src/components/common/` (simple components)
3. Read `src/features/stock-analysis/StockAnalysisHeader.tsx` (basic component)
4. Study `src/utils/formatters.ts` (pure functions)

### Intermediate Path

1. Study `src/hooks/useStockFilters.ts` (custom hook)
2. Read `src/store/stocksSlice.ts` (Redux slice)
3. Examine `src/features/stock-analysis/StockAnalysis.refactored.tsx` (component composition)
4. Learn `src/utils/errors.ts` (error handling)

### Advanced Path

1. Study `src/context/AuthContext.tsx` (Context API)
2. Examine `src/services/api.ts` (API client setup)
3. Review `src/store/index.ts` (store configuration)
4. Implement new features using learned patterns

## ✅ Code Quality Checklist

Before committing code:

- [ ] File is in correct location
- [ ] File follows naming convention
- [ ] Component has TypeScript types
- [ ] Functions have JSDoc comments
- [ ] Error handling is present
- [ ] No console.log left in code
- [ ] Uses consistent formatting
- [ ] Follows established patterns
- [ ] Props are typed with interfaces
- [ ] No unused imports
