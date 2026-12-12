# Quick Start Guide - Refactored Stock Analysis

## 🚀 Getting Started

### Prerequisites

- Node.js 14+
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm start

# Backend should be running on http://localhost:5120
```

## 📂 Key Files to Know

### Configuration

- `src/config/env.ts` - Environment setup
- `src/constants/index.ts` - Global constants

### Core Utilities

- `src/utils/errors.ts` - Error handling
- `src/utils/formatters.ts` - Data formatting
- `src/utils/uiUtils.ts` - UI helpers

### Custom Hooks

- `src/hooks/useStockFilters.ts` - Filtering logic
- `src/hooks/useStockActions.ts` - CRUD operations
- `src/hooks/useRedux.ts` - Redux integration

### State Management

- `src/store/index.ts` - Store configuration
- `src/store/stocksSlice.ts` - Stocks Redux slice
- `src/services/api.ts` - API client

### Components

- `src/features/stock-analysis/` - Stock list feature
- `src/features/portfolio/` - Portfolio feature
- `src/components/` - Reusable UI components

## 🎯 Common Tasks

### Add a Filter to Stock List

1. Update `useStockFilters.ts`:

```tsx
const [priceRange, setPriceRange] = useState<[number, number]>([0, 10000]);

// Add to filter logic
const matchesPrice =
  stock.currentPrice! >= priceRange[0] && stock.currentPrice! <= priceRange[1];
```

2. Update component:

```tsx
const { priceRange, setPriceRange } = useStockFilters(stocks);
// Add filter UI
```

### Create a New Stock Action

1. Add async thunk in `store/stocksSlice.ts`:

```tsx
export const updateStockTarget = createAsyncThunk(
  "stocks/updateStockTarget",
  async ({ id, targetPrice, targetDate }, { rejectWithValue }) => {
    try {
      const response = await stocksApi.updateStockTarget(
        id,
        targetPrice,
        targetDate,
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(parseApiError(error).toUserMessage());
    }
  },
);
```

2. Add extra reducer:

```tsx
builder
  .addCase(updateStockTarget.pending, (state) => { ... })
  .addCase(updateStockTarget.fulfilled, (state, action) => { ... })
  .addCase(updateStockTarget.rejected, (state, action) => { ... });
```

### Add a New Utility Function

1. Create in appropriate file:

```tsx
// src/utils/validators.ts
export const validateStockName = (name: string): boolean => {
  return name.length > 0 && name.length <= 100;
};
```

2. Export from barrel file (if exists):

```tsx
// src/utils/index.ts
export { validateStockName } from "./validators";
```

3. Use in component:

```tsx
import { validateStockName } from "@/utils";
```

## 🧠 Understanding the Data Flow

### Adding a Stock

```
User clicks "Add Stock"
    ↓
handleAddStock()
    ↓
setIsModalOpen(true)
    ↓
<StockFormModal /> opens
    ↓
User fills form and submits
    ↓
createStock(formData) thunk dispatched
    ↓
API call: POST /stocks
    ↓
Redux state updated with new stock
    ↓
Component re-renders showing new stock
```

### Filtering Stocks

```
User types in search
    ↓
setSearchTerm(value)
    ↓
useStockFilters recalculates
    ↓
useMemo runs because searchTerm changed
    ↓
filteredStocks updated
    ↓
Component re-renders with filtered list
```

## 🐛 Debugging Tips

### 1. Check Redux State

```tsx
// In browser console
store.getState(); // View entire state
store.getState().stocks; // View stocks slice
```

### 2. Debug API Calls

```tsx
// In browser DevTools Network tab
// Look for POST/PUT/DELETE/GET requests to http://localhost:5120/api/...
```

### 3. Check Hook Values

```tsx
const { filteredStocks, searchTerm } = useStockFilters(stocks);
console.log("Filtered:", filteredStocks, "Search:", searchTerm);
```

### 4. Error Logging

```tsx
// Errors are logged with context
// Check browser console for [AppError] messages
```

## 📚 Documentation Map

| Topic                 | File                                                                   |
| --------------------- | ---------------------------------------------------------------------- |
| Architecture Overview | [ARCHITECTURE.md](./ARCHITECTURE.md)                                   |
| Refactoring Changes   | [REFACTORING_GUIDE.md](./REFACTORING_GUIDE.md)                         |
| Best Practices        | [BEST_PRACTICES.md](./BEST_PRACTICES.md)                               |
| React Patterns        | [BEST_PRACTICES.md](./BEST_PRACTICES.md#-code-organization-principles) |
| Error Handling        | [src/utils/errors.ts](./src/utils/errors.ts)                           |
| Data Formatting       | [src/utils/formatters.ts](./src/utils/formatters.ts)                   |

## ✨ Key Concepts

### Custom Hooks

Hooks encapsulate component logic for reuse:

```tsx
const { filteredStocks } = useStockFilters(stocks);
const { handleAddStock, isModalOpen } = useStockActions();
```

### Redux Slices

Centralized state management with async thunks:

```tsx
dispatch(fetchStocks()); // Async action
dispatch(setSelectedStock(stock)); // Sync action
```

### Error Handling

Consistent error management:

```tsx
const appError = parseApiError(error);
showUserError(appError.toUserMessage());
```

### Data Formatting

Consistent display format:

```tsx
formatCurrency(1234.56); // "$1,234.56"
formatDate("2024-01-15"); // "Jan 15, 2024"
formatRating("strong_buy"); // "Strong Buy"
```

## 🆘 Troubleshooting

### "Cannot find module" error

Check file paths in imports. Use `@/` prefix:

```tsx
import { useStockFilters } from "@/hooks/useStockFilters"; // ✅
import { useStockFilters } from "../../../hooks/useStockFilters"; // ❌
```

### Component not updating

Check if:

1. Redux dispatch is called
2. State dependencies in hooks are correct
3. Component re-renders are not prevented by React.memo

### API calls failing

1. Verify backend is running on http://localhost:5120
2. Check Network tab in DevTools
3. Check console for error details
4. Verify authentication token is present

### Hooks not working

1. Hooks must be called in React components
2. Hook names must start with `use`
3. Cannot call hooks conditionally
4. Cannot call hooks in loops

## 🎓 Learning Resources

### React Fundamentals

- Hooks: useState, useEffect, useMemo, useCallback
- Context API for state management
- Component composition

### Redux with Toolkit

- Slices for organizing state
- createAsyncThunk for API calls
- Redux DevTools for debugging

### TypeScript

- Interface vs Type
- Union types
- Generics
- Utility types (Omit, Pick, Record, etc.)

### Testing

- Jest for unit tests
- React Testing Library for component tests
- Mocking API calls

## 📞 Need Help?

1. Read relevant documentation file
2. Check JSDoc comments in code
3. Look at similar existing code
4. Check browser console for errors
5. Use Redux DevTools to inspect state

## ✅ Checklist Before Starting Development

- [ ] Backend server running
- [ ] npm dependencies installed
- [ ] No errors in console
- [ ] Redux DevTools showing state
- [ ] Can navigate between pages
- [ ] Can view stocks list
