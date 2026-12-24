/**
 * Redux Slice for Stocks Management
 * 
 * Handles state for:
 * - Fetching stocks list
 * - Creating new stocks
 * - Updating existing stocks
 * - Deleting stocks
 * - Managing UI state (loading, errors)
 */

import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Stock } from '../types';
import { stocksApi } from '../services/stocks';
import { parseApiError } from '../utils/errors';

/**
 * Redux state shape for stocks feature
 */
interface StocksState {
  stocks: Stock[];
  loading: boolean;
  error: string | null;
  selectedStock: Stock | null;
}

const initialState: StocksState = {
  stocks: [],
  loading: false,
  error: null,
  selectedStock: null,
};

// ============= Async Thunks =============
// These handle API calls and return payloads or errors

/**
 * Fetch all stocks from API
 */
export const fetchStocks = createAsyncThunk(
  'stocks/fetchStocks',
  async (_, { rejectWithValue }) => {
    try {
      const response = await stocksApi.getAll();
      return response.data;
    } catch (error: any) {
      const appError = parseApiError(error);
      return rejectWithValue(appError.toUserMessage());
    }
  }
);

/**
 * Create a new stock
 * @param stockData - Stock data without id
 */
export const createStock = createAsyncThunk(
  'stocks/createStock',
  async (stockData: Omit<Stock, 'id'>, { rejectWithValue }) => {
    try {
      const response = await stocksApi.create(stockData);
      return response.data;
    } catch (error: any) {
      const appError = parseApiError(error);
      return rejectWithValue(appError.toUserMessage());
    }
  }
);

/**
 * Update an existing stock
 * @param id - Stock ID
 * @param data - Updated stock data
 */
export const updateStock = createAsyncThunk(
  'stocks/updateStock',
  async ({ id, data }: { id: number; data: Stock }, { rejectWithValue }) => {
    try {
      const response = await stocksApi.update(id, data);
      return response.data;
    } catch (error: any) {
      const appError = parseApiError(error);
      return rejectWithValue(appError.toUserMessage());
    }
  }
);

/**
 * Delete a stock
 * @param id - Stock ID to delete
 */
export const deleteStock = createAsyncThunk(
  'stocks/deleteStock',
  async (id: number, { rejectWithValue }) => {
    try {
      await stocksApi.delete(id);
      return id;
    } catch (error: any) {
      const appError = parseApiError(error);
      return rejectWithValue(appError.toUserMessage());
    }
  }
);

const stocksSlice = createSlice({
  name: 'stocks',
  initialState,
  reducers: {
    /**
     * Set the currently selected stock
     */
    setSelectedStock: (state, action: PayloadAction<Stock | null>) => {
      state.selectedStock = action.payload;
    },

    /**
     * Clear error message
     */
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // ============= Fetch Stocks =============
    builder
      .addCase(fetchStocks.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchStocks.fulfilled, (state, action) => {
        state.loading = false;
        state.stocks = action.payload;
      })
      .addCase(fetchStocks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // ============= Create Stock =============
    builder
      .addCase(createStock.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createStock.fulfilled, (state, action) => {
        state.loading = false;
        state.stocks.push(action.payload);
      })
      .addCase(createStock.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // ============= Update Stock =============
    builder
      .addCase(updateStock.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateStock.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.stocks.findIndex(stock => stock.id === action.payload.id);
        if (index !== -1) {
          state.stocks[index] = action.payload;
        }
      })
      .addCase(updateStock.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // ============= Delete Stock =============
    builder
      .addCase(deleteStock.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteStock.fulfilled, (state, action) => {
        state.loading = false;
        state.stocks = state.stocks.filter(stock => stock.id !== action.payload);
      })
      .addCase(deleteStock.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { setSelectedStock, clearError } = stocksSlice.actions;
export default stocksSlice.reducer;
