# 📋 Quick Reference Card

Keep this handy while developing!

## 🚀 File Organization

```
src/
├── config/         → Configuration (env.ts)
├── constants/      → Global constants
├── types/          → Type definitions
├── services/       → API calls
├── store/          → Redux state
├── utils/          → Utilities (errors, formatters)
├── hooks/          → Custom hooks
├── components/     → Reusable UI components
├── context/        → React Context
└── features/       → Feature modules
```

## 🔧 Common Tasks

### Add a Filter

```tsx
// 1. Update hook
const [myFilter, setMyFilter] = useState<string[]>([]);

// 2. Add to filter logic in useMemo
const matchesMyFilter = myFilter.length === 0 || ...;

// 3. Add UI control
<button onClick={() => setMyFilter([...myFilter, value])}>
```

### Create API Call

```tsx
// 1. Add to services/api.ts
myApi = {
  getAll: () => api.get<T>("/endpoint"),
  create: (data) => api.post<T>("/endpoint", data),
};

// 2. Create Redux thunk
export const fetchData = createAsyncThunk(
  "feature/fetchData",
  async (_, { rejectWithValue }) => {
    try {
      const response = await myApi.getAll();
      return response.data;
    } catch (error) {
      return rejectWithValue(parseApiError(error).toUserMessage());
    }
  },
);

// 3. Add to slice.extraReducers
builder.addCase(fetchData.fulfilled, (state, action) => {
  state.data = action.payload;
});
```

### Create Custom Hook

```tsx
// hooks/useMyHook.ts
export const useMyHook = (input: any) => {
  const [data, setData] = useState(null);

  const compute = useMemo(() => {
    return ... // expensive computation
  }, [input]);

  return { data, compute };
};

// Usage
const { data, compute } = useMyHook(input);
```

### Handle Errors

```tsx
try {
  await api.call();
} catch (error) {
  const appError = parseApiError(error);
  logError("Operation failed", appError, { context });
  showError(appError.toUserMessage());

  if (appError.isType(ErrorType.AUTHENTICATION)) {
    navigate("/login");
  }
}
```

### Format Data

```tsx
<td>{formatCurrency(value)}</td>
<td>{formatDate(date)}</td>
<td>{formatPercentage(percent)}</td>
<td>{formatRating(rating)}</td>
```

## 📦 Common Imports

```tsx
// Redux
import { useAppDispatch, useAppSelector } from "@/hooks/useRedux";
import { fetchStocks, deleteStock } from "@/store/stocksSlice";

// Custom Hooks
import { useStockFilters } from "@/hooks/useStockFilters";
import { useStockActions } from "@/hooks/useStockActions";

// Utils
import { parseApiError, logError, AppError, ErrorType } from "@/utils/errors";
import { formatCurrency, formatDate, formatRating } from "@/utils/formatters";

// Constants
import { ANALYST_RATINGS, VALIDATION } from "@/constants";

// Types
import { Stock, PortfolioEntry } from "@/types";

// Services
import { stocksApi } from "@/services/api";
```

## 🎯 Component Template

```tsx
import React, { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/hooks/useRedux";
import { fetchData } from "@/store/feature.slice";
import Loading from "@/components/common/Loading";

interface MyComponentProps {
  title: string;
}

const MyComponent: React.FC<MyComponentProps> = ({ title }) => {
  const dispatch = useAppDispatch();
  const { data, loading, error } = useAppSelector((state) => state.feature);

  useEffect(() => {
    dispatch(fetchData());
  }, [dispatch]);

  if (loading) return <Loading message="Loading..." />;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="my-component">
      <h1>{title}</h1>
      {/* Your JSX here */}
    </div>
  );
};

export default MyComponent;
```

## 🧪 Hook Template

```tsx
import { useState, useCallback, useMemo } from "react";

export const useMyHook = (input: any) => {
  const [state, setState] = useState(initialValue);

  const memoized = useMemo(() => {
    return expensiveComputation(input);
  }, [input]);

  const handler = useCallback((value) => {
    setState(value);
  }, []);

  return { state, memoized, handler };
};
```

## 🔴 Error Handling Checklist

- [ ] Use `parseApiError()` for API errors
- [ ] Call `logError()` with context
- [ ] Show user-friendly message with `appError.toUserMessage()`
- [ ] Handle specific error types if needed
- [ ] Clean up on unmount
- [ ] Test error scenarios

## ✅ Code Review Checklist

- [ ] File in correct location
- [ ] Follows naming convention
- [ ] Has TypeScript types
- [ ] Has JSDoc comments
- [ ] Error handling present
- [ ] No console.log left
- [ ] Uses established patterns
- [ ] Props are typed
- [ ] No unused imports
- [ ] Performance considered

## 🐛 Debugging Tips

```tsx
// Check Redux state
store.getState().stocks;

// Check API calls
// → DevTools Network tab

// Debug component
console.log("Filtered:", filteredStocks);

// Redux DevTools
// → Redux tab in DevTools

// Performance
// → Lighthouse tab in DevTools
```

## 📚 Documentation Reference

| Task            | Document               |
| --------------- | ---------------------- |
| Getting started | QUICK_START.md         |
| System design   | ARCHITECTURE.md        |
| File structure  | PROJECT_STRUCTURE.md   |
| Code patterns   | CODE_PATTERNS.md       |
| Best practices  | BEST_PRACTICES.md      |
| What changed    | REFACTORING_SUMMARY.md |
| How to use      | REFACTORING_GUIDE.md   |
| Finding docs    | README_DOCS_INDEX.md   |

## 🚀 Performance Tips

✅ Use `useMemo` for expensive computations
✅ Use `useCallback` for function props
✅ Use `React.memo` for pure components
✅ Keep dependency arrays tight
✅ Normalize Redux state
✅ Use selector memoization

❌ Don't create objects in render
❌ Don't pass new arrays as props
❌ Don't omit dependencies
❌ Don't store derived state
❌ Don't deep nesting of components

## 🎓 Learning Resources

```
For React Basics
→ react.dev/learn

For Redux
→ redux.js.org

For TypeScript
→ typescriptlang.org/docs

For Best Practices
→ BEST_PRACTICES.md
```

## 📞 Keyboard Shortcuts

| Shortcut       | Action          |
| -------------- | --------------- |
| `Ctrl+/`       | Comment line    |
| `Ctrl+D`       | Select word     |
| `Ctrl+Shift+F` | Find in files   |
| `Ctrl+Shift+P` | Command palette |
| `Alt+Up/Down`  | Move line       |
| `Ctrl+Alt+L`   | Format code     |

## 🔗 Common Links

- Local: `http://localhost:3000`
- Backend: `http://localhost:5120`
- Redux DevTools: DevTools → Redux tab
- Docs Index: `README_DOCS_INDEX.md`
- This Card: `QUICK_REFERENCE.md`

---

## 🎯 Before You Code

1. ✅ Read task requirements
2. ✅ Check existing patterns
3. ✅ Copy from CODE_PATTERNS.md if available
4. ✅ Follow TypeScript types
5. ✅ Add error handling
6. ✅ Add JSDoc comments
7. ✅ Test the code
8. ✅ Run linter

## 🚀 When Stuck

1. Check this quick reference
2. Check CODE_PATTERNS.md
3. Check BEST_PRACTICES.md
4. Search existing code
5. Read error message carefully
6. Check browser console
7. Use Redux DevTools
8. Ask AI or teammates

---

**Keep this card open while coding!** 📌

Last Updated: January 22, 2026
