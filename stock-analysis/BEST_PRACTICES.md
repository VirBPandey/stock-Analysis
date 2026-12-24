# React & Redux Best Practices Guide

This guide documents the best practices applied in the refactored Stock Analysis project.

## 🏗️ Architecture Patterns

### 1. **Container/Presentational Pattern**

**Presentational Components** (UI only)

```tsx
// components/Button.tsx
interface ButtonProps {
  label: string;
  onClick: () => void;
  disabled?: boolean;
}

const Button: React.FC<ButtonProps> = ({ label, onClick, disabled }) => (
  <button onClick={onClick} disabled={disabled}>
    {label}
  </button>
);
```

**Container Components** (Logic + State)

```tsx
// features/stocks/StockAnalysis.tsx
const StockAnalysis: React.FC = () => {
  const { filteredStocks } = useStockFilters(stocks);
  return <StockList stocks={filteredStocks} />;
};
```

**Why**: Easier to test, reuse, and reason about.

### 2. **Custom Hooks Pattern**

Extract logic into hooks for reusability:

```tsx
// ❌ Don't: Logic in component
const Component = () => {
  const [search, setSearch] = useState('');
  const [filtered, setFiltered] = useState([]);

  useEffect(() => {
    setFiltered(items.filter(i => i.name.includes(search)));
  }, [search]);

  return ...
};

// ✅ Do: Extract to hook
const useFilter = (items: Item[], searchTerm: string) => {
  return useMemo(
    () => items.filter(i => i.name.includes(searchTerm)),
    [items, searchTerm]
  );
};

const Component = () => {
  const filtered = useFilter(items, search);
  return ...
};
```

### 3. **Redux Slice Pattern**

```tsx
// store/slices/stocks.slice.ts

// ✅ Good: Well-organized slice
const stocksSlice = createSlice({
  name: 'stocks',
  initialState,
  reducers: {
    // Synchronous actions
    setSelectedStock: (state, action) => { ... },
    clearError: (state) => { ... },
  },
  extraReducers: (builder) => {
    // Async actions
    builder
      .addCase(fetchStocks.pending, (state) => { ... })
      .addCase(fetchStocks.fulfilled, (state, action) => { ... })
      .addCase(fetchStocks.rejected, (state, action) => { ... });
  },
});
```

### 4. **Error Handling Pattern**

```tsx
// ✅ Good: Typed error handling
const apiCall = async () => {
  try {
    const result = await api.get("/stocks");
    return result.data;
  } catch (error) {
    const appError = parseApiError(error);
    logError("Failed to fetch stocks", appError, { context });

    if (appError.type === ErrorType.AUTHENTICATION) {
      // Handle auth
    }

    throw appError;
  }
};
```

## 🎨 Code Organization Principles

### Single Responsibility Principle

Each file should have one clear purpose:

```
✅ Good structure
- useStockFilters.ts (only filtering logic)
- formatters.ts (only formatting)
- stocksSlice.ts (only Redux state)

❌ Bad structure
- StockUtils.ts (filtering + formatting + API calls)
```

### DRY (Don't Repeat Yourself)

```tsx
// ❌ Don't
const handleDelete = (id: number) => {
  const confirmed = await confirmAction("Delete stock?");
  if (confirmed) {
    try {
      await api.delete(`/stocks/${id}`);
    } catch (error) {
      showError("Error deleting");
    }
  }
};

// ✅ Do: Extract to reusable hook/function
const useDeleteHandler = (apiCall: (id: number) => Promise<void>) => {
  return useCallback(async (id: number) => {
    const confirmed = await confirmAction("Delete item?");
    if (confirmed) {
      try {
        await apiCall(id);
      } catch (error) {
        showError("Error deleting");
      }
    }
  }, []);
};
```

## 📝 Documentation Standards

### JSDoc Comments

```tsx
/**
 * Calculate total portfolio value
 *
 * @param stocks - Array of stock holdings
 * @param prices - Current prices per stock
 * @returns Total portfolio value in USD
 *
 * @example
 * const total = calculatePortfolioValue(stocks, prices);
 */
export const calculatePortfolioValue = (
  stocks: Stock[],
  prices: Record<number, number>,
): number => {
  return stocks.reduce(
    (sum, stock) => sum + stock.quantity * prices[stock.id],
    0,
  );
};
```

### Inline Comments for Complex Logic

```tsx
// ✅ Good
const filteredStocks = useMemo(() => {
  return stocks.filter((stock) => {
    // Check if search term matches (ignore if too short)
    const matchesSearch =
      searchTerm.length < MIN_SEARCH_LENGTH ||
      stock.name.toLowerCase().includes(searchTerm.toLowerCase());

    // Check if sector is selected or sector filter is empty
    const matchesSector =
      selectedSectors.length === 0 || selectedSectors.includes(stock.sector);

    return matchesSearch && matchesSector;
  });
}, [stocks, searchTerm, selectedSectors]);
```

## ✅ Type Safety

### Use Interfaces for Props

```tsx
// ✅ Good
interface StockTableProps {
  stocks: Stock[];
  sortAsc: boolean;
  onSort: (asc: boolean) => void;
}

const StockTable: React.FC<StockTableProps> = ({ stocks, sortAsc, onSort }) => {
  // ...
};

// ❌ Avoid: any types
const StockTable: React.FC<any> = (props: any) => {
  // ...
};
```

### Use Const Assertions

```tsx
// ✅ Good: Types are inferred and immutable
export const RATINGS = {
  BUY: "buy",
  HOLD: "hold",
  SELL: "sell",
} as const;

type Rating = (typeof RATINGS)[keyof typeof RATINGS]; // 'buy' | 'hold' | 'sell'

// ❌ Avoid: Types are too broad
export const RATINGS = {
  BUY: "buy",
  HOLD: "hold",
  SELL: "sell",
}; // Type is Record<string, string>
```

## ⚡ Performance Optimization

### Use useMemo for Expensive Computations

```tsx
// ✅ Good: Memoized
const sortedStocks = useMemo(() => {
  return [...stocks].sort((a, b) => a.name.localeCompare(b.name));
}, [stocks]);

// ❌ Bad: Computed on every render
const sortedStocks = [...stocks].sort((a, b) => a.name.localeCompare(b.name));
```

### Use useCallback for Function Props

```tsx
// ✅ Good: Stable function reference
const handleDelete = useCallback((id: number) => {
  dispatch(deleteStock(id));
}, [dispatch]);

<StockTable onDelete={handleDelete} />

// ❌ Bad: New function on every render
<StockTable onDelete={(id) => dispatch(deleteStock(id))} />
```

### Memoize Components

```tsx
// ✅ Good: Only re-renders if props change
const StockRow = React.memo<StockRowProps>(({ stock, onDelete }) => (
  <tr>
    <td>{stock.name}</td>
    <td>{stock.price}</td>
    <td><button onClick={() => onDelete(stock.id)}>Delete</button></td>
  </tr>
));

// ❌ Bad: Re-renders on every parent render
const StockRow: React.FC<StockRowProps> = ({ stock, onDelete }) => (
  // ...
);
```

## 🧪 Testing Patterns

### Testing Hooks

```tsx
import { renderHook, act } from "@testing-library/react";
import { useStockFilters } from "@/hooks/useStockFilters";

describe("useStockFilters", () => {
  it("should filter stocks by search term", () => {
    const stocks = [
      { id: 1, name: "Apple" },
      { id: 2, name: "Google" },
    ];

    const { result } = renderHook(() => useStockFilters(stocks));

    act(() => {
      result.current.setSearchTerm("Apple");
    });

    expect(result.current.filteredStocks).toHaveLength(1);
  });
});
```

### Testing Redux Slices

```tsx
import { configureStore } from "@reduxjs/toolkit";
import stocksReducer, { setSelectedStock } from "@/store/slices/stocks.slice";

describe("stocksSlice", () => {
  it("should set selected stock", () => {
    const store = configureStore({ reducer: { stocks: stocksReducer } });
    const stock = { id: 1, name: "Apple" };

    store.dispatch(setSelectedStock(stock));

    expect(store.getState().stocks.selectedStock).toEqual(stock);
  });
});
```

## 🚨 Common Mistakes to Avoid

### 1. Prop Drilling

```tsx
// ❌ Bad: Passing props through many levels
<Parent
  stock={stock}
  onDelete={onDelete}
  onEdit={onEdit}
  onSelect={onSelect}
>
  <Child stock={stock} onDelete={onDelete} onEdit={onEdit} onSelect={onSelect}>
    <GrandChild stock={stock} onDelete={onDelete} />
  </Child>
</Parent>

// ✅ Good: Use Context or Redux for deeply nested data
<StockContext.Provider value={{ stock, onDelete, onEdit }}>
  <Child />
</StockContext.Provider>
```

### 2. Missing Dependencies

```tsx
// ❌ Bad: Missing dependencies
useEffect(() => {
  dispatch(fetchStocks());
}, []); // Warning: Missing dispatch

// ✅ Good
useEffect(() => {
  dispatch(fetchStocks());
}, [dispatch]);
```

### 3. Not Handling Async State

```tsx
// ❌ Bad: No loading/error states
const Component = () => {
  const data = useSelector(state => state.stocks);
  return <div>{data.stocks.map(...)}</div>; // Crashes if undefined
};

// ✅ Good
const Component = () => {
  const { stocks, loading, error } = useSelector(state => state.stocks);

  if (loading) return <Loading />;
  if (error) return <Error message={error} />;

  return <div>{stocks.map(...)}</div>;
};
```

### 4. Direct State Mutation

```tsx
// ❌ Bad: Mutating state directly
const reducer = (state, action) => {
  state.stocks.push(action.payload); // ❌ Immer handles this, but don't do it in other contexts
  return state;
};

// ✅ Good: Create new state
const reducer = (state, action) => {
  return {
    ...state,
    stocks: [...state.stocks, action.payload],
  };
};
```

## 📚 Additional Resources

- [React Hooks Documentation](https://react.dev/reference/react)
- [Redux Toolkit Documentation](https://redux-toolkit.js.org/)
- [TypeScript React Cheatsheet](https://react-typescript-cheatsheet.netlify.app/)
- [React Performance Tips](https://react.dev/reference/react/memo)
