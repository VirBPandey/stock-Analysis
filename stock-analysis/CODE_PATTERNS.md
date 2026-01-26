# Code Patterns & Examples

This document provides ready-to-use code patterns for common scenarios in your Stock Analysis application.

## 📝 Table of Contents

1. [Custom Hooks](#custom-hooks)
2. [Redux Slices](#redux-slices)
3. [Components](#components)
4. [Error Handling](#error-handling)
5. [API Calls](#api-calls)
6. [Testing](#testing)

---

## Custom Hooks

### Pattern 1: Data Fetching Hook

Use this when you need to fetch data from an API.

```tsx
// hooks/useFetchStocks.ts
import { useState, useEffect } from "react";
import { Stock } from "@/types";
import { stocksApi } from "@/services/api";
import { parseApiError } from "@/utils/errors";

interface UseFetchResult {
  data: Stock[] | null;
  loading: boolean;
  error: string | null;
}

export const useFetchStocks = (): UseFetchResult => {
  const [data, setData] = useState<Stock[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await stocksApi.getAll();
        setData(response.data);
      } catch (err) {
        const appError = parseApiError(err);
        setError(appError.toUserMessage());
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return { data, loading, error };
};

// Usage:
const { data: stocks, loading, error } = useFetchStocks();
```

### Pattern 2: Form State Hook

Use this when managing form state.

```tsx
// hooks/useForm.ts
import { useState, useCallback } from "react";

interface UseFormResult<T> {
  values: T;
  errors: Record<string, string>;
  touched: Record<string, boolean>;
  setFieldValue: (field: keyof T, value: any) => void;
  setFieldError: (field: keyof T, error: string) => void;
  setFieldTouched: (field: keyof T, touched: boolean) => void;
  reset: () => void;
}

export const useForm = <T extends Record<string, any>>(
  initialValues: T,
): UseFormResult<T> => {
  const [values, setValues] = useState<T>(initialValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const setFieldValue = useCallback((field: keyof T, value: any) => {
    setValues((prev) => ({ ...prev, [field]: value }));
  }, []);

  const setFieldError = useCallback((field: keyof T, error: string) => {
    setErrors((prev) => ({ ...prev, [field]: error }));
  }, []);

  const setFieldTouched = useCallback((field: keyof T, touched: boolean) => {
    setTouched((prev) => ({ ...prev, [field]: touched }));
  }, []);

  const reset = useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
  }, [initialValues]);

  return {
    values,
    errors,
    touched,
    setFieldValue,
    setFieldError,
    setFieldTouched,
    reset,
  };
};

// Usage:
const { values, errors, setFieldValue } = useForm({ name: "", price: 0 });
```

### Pattern 3: Toggle Hook

Use this for boolean state like modals, dropdowns.

```tsx
// hooks/useToggle.ts
import { useState, useCallback } from "react";

export const useToggle = (initialValue: boolean = false) => {
  const [state, setState] = useState(initialValue);

  const toggle = useCallback(() => setState((prev) => !prev), []);
  const open = useCallback(() => setState(true), []);
  const close = useCallback(() => setState(false), []);

  return { state, toggle, open, close };
};

// Usage:
const { state: isOpen, toggle, open, close } = useToggle(false);
```

---

## Redux Slices

### Pattern: Complete Redux Slice

```tsx
// store/slices/portfolio.slice.ts
import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { PortfolioEntry } from "@/types";
import { portfolioApi } from "@/services/api";
import { parseApiError } from "@/utils/errors";

interface PortfolioState {
  entries: PortfolioEntry[];
  loading: boolean;
  error: string | null;
  selectedEntry: PortfolioEntry | null;
}

const initialState: PortfolioState = {
  entries: [],
  loading: false,
  error: null,
  selectedEntry: null,
};

// Async Thunks
export const fetchPortfolio = createAsyncThunk(
  "portfolio/fetchPortfolio",
  async (_, { rejectWithValue }) => {
    try {
      const response = await portfolioApi.getAll();
      return response.data;
    } catch (error) {
      return rejectWithValue(parseApiError(error).toUserMessage());
    }
  },
);

export const addPortfolioEntry = createAsyncThunk(
  "portfolio/addEntry",
  async (entry: Omit<PortfolioEntry, "id">, { rejectWithValue }) => {
    try {
      const response = await portfolioApi.create(entry);
      return response.data;
    } catch (error) {
      return rejectWithValue(parseApiError(error).toUserMessage());
    }
  },
);

// Slice
const portfolioSlice = createSlice({
  name: "portfolio",
  initialState,
  reducers: {
    selectEntry: (state, action: PayloadAction<PortfolioEntry | null>) => {
      state.selectedEntry = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPortfolio.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPortfolio.fulfilled, (state, action) => {
        state.loading = false;
        state.entries = action.payload;
      })
      .addCase(fetchPortfolio.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(addPortfolioEntry.pending, (state) => {
        state.loading = true;
      })
      .addCase(addPortfolioEntry.fulfilled, (state, action) => {
        state.loading = false;
        state.entries.push(action.payload);
      })
      .addCase(addPortfolioEntry.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { selectEntry, clearError } = portfolioSlice.actions;
export default portfolioSlice.reducer;
```

---

## Components

### Pattern 1: List Component with CRUD

```tsx
// features/stocks/StocksList.tsx
import React, { useEffect } from "react";
import { Stock } from "@/types";
import { useAppDispatch, useAppSelector } from "@/hooks/useRedux";
import { fetchStocks, deleteStock } from "@/store/stocksSlice";
import { useStockActions } from "@/hooks/useStockActions";
import Loading from "@/components/common/Loading";
import EmptyState from "@/components/EmptyState";
import StockTable from "./StockTable";
import StockFormModal from "./StockFormModal";

interface StocksListProps {
  onStockSelect?: (stock: Stock) => void;
}

const StocksList: React.FC<StocksListProps> = ({ onStockSelect }) => {
  const dispatch = useAppDispatch();
  const { stocks, loading, error } = useAppSelector((state) => state.stocks);
  const {
    isModalOpen,
    editingStock,
    handleAddStock,
    handleEditStock,
    handleCloseModal,
  } = useStockActions();

  // Fetch stocks on mount
  useEffect(() => {
    dispatch(fetchStocks());
  }, [dispatch]);

  if (loading) return <Loading message="Loading stocks..." />;
  if (error) return <div className="error">{error}</div>;

  return (
    <>
      <div className="stocks-list-header">
        <h2>My Stocks</h2>
        <button onClick={handleAddStock} className="btn-primary">
          ➕ Add Stock
        </button>
      </div>

      {stocks.length === 0 ? (
        <EmptyState
          title="No Stocks"
          message="Add your first stock to get started"
          onAction={handleAddStock}
        />
      ) : (
        <StockTable
          stocks={stocks}
          onRowClick={handleEditStock}
          onSelect={onStockSelect}
        />
      )}

      <StockFormModal
        isOpen={isModalOpen}
        editingStock={editingStock}
        onClose={handleCloseModal}
      />
    </>
  );
};

export default StocksList;
```

### Pattern 2: Form Component

```tsx
// components/form/StockForm.tsx
import React from "react";
import { Stock } from "@/types";
import { useForm } from "@/hooks/useForm";
import FormField from "./FormField";
import { validateRequired } from "@/utils/errors";

interface StockFormProps {
  initialData?: Stock;
  onSubmit: (data: Omit<Stock, "id">) => Promise<void>;
  isLoading?: boolean;
}

const StockForm: React.FC<StockFormProps> = ({
  initialData,
  onSubmit,
  isLoading = false,
}) => {
  const { values, errors, touched, setFieldValue, setFieldError } = useForm({
    name: initialData?.name || "",
    currentPrice: initialData?.currentPrice || 0,
    targetPrice: initialData?.targetPrice || 0,
    targetDate: initialData?.targetDate || "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate required fields
    const { isValid } = validateRequired(values, ["name", "targetPrice"]);
    if (!isValid) {
      setFieldError("name", "Please fill all required fields");
      return;
    }

    try {
      await onSubmit(values);
    } catch (error) {
      console.error("Form submission error:", error);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="stock-form">
      <FormField
        label="Stock Name *"
        error={touched.name ? errors.name : undefined}
        value={values.name}
        onChange={(e) => setFieldValue("name", e.target.value)}
      />

      <FormField
        label="Current Price"
        type="number"
        value={values.currentPrice}
        onChange={(e) =>
          setFieldValue("currentPrice", parseFloat(e.target.value))
        }
      />

      <FormField
        label="Target Price *"
        type="number"
        error={touched.targetPrice ? errors.targetPrice : undefined}
        value={values.targetPrice}
        onChange={(e) =>
          setFieldValue("targetPrice", parseFloat(e.target.value))
        }
      />

      <FormField
        label="Target Date"
        type="date"
        value={values.targetDate}
        onChange={(e) => setFieldValue("targetDate", e.target.value)}
      />

      <button type="submit" disabled={isLoading} className="btn-primary">
        {isLoading ? "Saving..." : "Save Stock"}
      </button>
    </form>
  );
};

export default StockForm;
```

---

## Error Handling

### Pattern: Try-Catch with Error Handling

```tsx
const handleStockOperation = async () => {
  try {
    // Perform operation
    const result = await api.post("/stocks", data);

    // Success feedback
    showSuccess("Stock added successfully!");
    return result.data;
  } catch (error) {
    // Parse and log error
    const appError = parseApiError(error);
    logError("Failed to add stock", appError, {
      feature: "stocks",
      action: "create",
    });

    // User-friendly error message
    showError(appError.toUserMessage());

    // Type-specific handling
    if (appError.isType(ErrorType.VALIDATION)) {
      // Handle validation error
      setFormErrors(appError.details);
    } else if (appError.isType(ErrorType.AUTHENTICATION)) {
      // Redirect to login
      navigate("/login");
    }

    throw appError;
  }
};
```

---

## API Calls

### Pattern: API Service

```tsx
// services/api/stocks.api.ts
import { api } from "./client";
import { Stock } from "@/types";

export const stocksApi = {
  /**
   * Get all stocks
   */
  getAll: () => api.get<Stock[]>("/stocks"),

  /**
   * Get stock by ID
   */
  getById: (id: number) => api.get<Stock>(`/stocks/${id}`),

  /**
   * Create new stock
   */
  create: (stock: Omit<Stock, "id">) => api.post<Stock>("/stocks", stock),

  /**
   * Update stock
   */
  update: (id: number, stock: Stock) => api.put<Stock>(`/stocks/${id}`, stock),

  /**
   * Delete stock
   */
  delete: (id: number) => api.delete<void>(`/stocks/${id}`),

  /**
   * Update target price
   */
  updateTarget: (id: number, targetPrice: number, targetDate: string) =>
    api.put(`/stocks/${id}/target`, { targetPrice, targetDate }),
};
```

---

## Testing

### Pattern: Testing a Custom Hook

```tsx
// __tests__/hooks/useStockFilters.test.ts
import { renderHook, act } from "@testing-library/react";
import { useStockFilters } from "@/hooks/useStockFilters";
import { Stock } from "@/types";

describe("useStockFilters", () => {
  const mockStocks: Stock[] = [
    { id: 1, name: "Apple", sectorName: "Tech", analystRating: "buy" },
    { id: 2, name: "Google", sectorName: "Tech", analystRating: "hold" },
    { id: 3, name: "Tesla", sectorName: "Auto", analystRating: "buy" },
  ];

  it("should filter by search term", () => {
    const { result } = renderHook(() => useStockFilters(mockStocks));

    act(() => {
      result.current.setSearchTerm("Apple");
    });

    expect(result.current.filteredStocks).toHaveLength(1);
    expect(result.current.filteredStocks[0].name).toBe("Apple");
  });

  it("should filter by sector", () => {
    const { result } = renderHook(() => useStockFilters(mockStocks));

    act(() => {
      result.current.setSelectedSectors(["Tech"]);
    });

    expect(result.current.filteredStocks).toHaveLength(2);
  });

  it("should sort stocks", () => {
    const { result } = renderHook(() => useStockFilters(mockStocks));

    expect(result.current.sortedStocks[0].name).toBe("Apple");

    act(() => {
      result.current.setSortAsc(false);
    });

    expect(result.current.sortedStocks[0].name).toBe("Tesla");
  });
});
```

### Pattern: Testing a Component

```tsx
// __tests__/features/stocks/StocksList.test.tsx
import { render, screen, fireEvent } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import StocksList from "@/features/stocks/StocksList";
import stocksReducer from "@/store/stocksSlice";

describe("StocksList", () => {
  const mockStore = configureStore({
    reducer: { stocks: stocksReducer },
  });

  it("should render loading state", () => {
    render(
      <Provider store={mockStore}>
        <StocksList />
      </Provider>,
    );

    expect(screen.getByText(/loading stocks/i)).toBeInTheDocument();
  });

  it("should render add button", () => {
    render(
      <Provider store={mockStore}>
        <StocksList />
      </Provider>,
    );

    const addButton = screen.getByRole("button", { name: /add stock/i });
    expect(addButton).toBeInTheDocument();
  });
});
```

---

## Quick Reference

### Common Patterns Checklist

- [ ] Use custom hooks for logic extraction
- [ ] Use Redux for global state
- [ ] Use Context for auth/theme
- [ ] Use useState for local component state
- [ ] Always handle loading and error states
- [ ] Use TypeScript for type safety
- [ ] Add JSDoc comments to functions
- [ ] Use meaningful variable names
- [ ] Keep components under 200 lines
- [ ] Extract logic from components
