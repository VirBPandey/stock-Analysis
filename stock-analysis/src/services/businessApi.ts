import { createApi, BaseQueryFn } from '@reduxjs/toolkit/query/react';
import type { AxiosRequestConfig, Method } from 'axios';
import { api } from './http';
import {
  PortfolioEntry,
  PortfolioTrigger,
  PortfolioType,
  ProfitLossReport,
  SoldShare,
  Stock,
} from '../types';

interface AxiosBaseQueryArgs {
  url: string;
  method?: Method;
  data?: unknown;
  params?: Record<string, string> | undefined;
}

interface BusinessApiError {
  status: number | 'NETWORK_ERROR';
  data: unknown;
}

export const getBusinessApiErrorMessage = (
  error: unknown,
  fallback: string
): string => {
  if (typeof error !== 'object' || error === null) return fallback;

  if ('data' in error) {
    const data = (error as { data?: unknown }).data;
    if (typeof data === 'string') return data;
    if (typeof data === 'object' && data !== null && 'message' in data) {
      const message = (data as { message?: unknown }).message;
      if (typeof message === 'string') return message;
    }
  }

  if ('message' in error) {
    const message = (error as { message?: unknown }).message;
    if (typeof message === 'string') return message;
  }

  if ('error' in error) {
    const message = (error as { error?: unknown }).error;
    if (typeof message === 'string') return message;
  }

  return fallback;
};

const axiosBaseQuery: BaseQueryFn<
  AxiosBaseQueryArgs,
  unknown,
  BusinessApiError
> = async ({ url, method = 'GET', data, params }) => {
  try {
    const config: AxiosRequestConfig = { url, method, data, params };
    const response = await api.request(config);
    return { data: response.data };
  } catch (error: unknown) {
    if (typeof error === 'object' && error !== null && 'response' in error) {
      const response = (error as { response?: { status?: number; data?: unknown } }).response;
      if (response) {
        return {
          error: {
            status: response.status ?? 500,
            data: response.data ?? error,
          },
        };
      }
    }

    return {
      error: {
        status: 'NETWORK_ERROR',
        data: error instanceof Error ? error.message : 'Network request failed',
      },
    };
  }
};

const portfolioRelatedTags = [
  'Portfolio',
  'NearTarget',
  'PortfolioTriggers',
] as const;

export const businessApi = createApi({
  reducerPath: 'businessApi',
  baseQuery: axiosBaseQuery,
  tagTypes: [
    'Stocks',
    'Portfolio',
    'NearTarget',
    'PortfolioTriggers',
    'SoldShares',
    'ProfitLoss',
  ],
  endpoints: (builder) => ({
    getStocks: builder.query<Stock[], void>({
      query: () => ({ url: '/stocks' }),
      providesTags: (stocks) => [
        { type: 'Stocks', id: 'LIST' },
        ...(stocks ?? []).map(({ id }) => ({ type: 'Stocks' as const, id })),
      ],
    }),
    getStock: builder.query<Stock, number>({
      query: (id) => ({ url: `/stocks/${id}` }),
      providesTags: (_stock, _error, id) => [{ type: 'Stocks', id }],
    }),
    createStock: builder.mutation<Stock, Omit<Stock, 'id'>>({
      query: (data) => ({ url: '/stocks', method: 'POST', data }),
      invalidatesTags: [{ type: 'Stocks', id: 'LIST' }],
    }),
    updateStock: builder.mutation<Stock, { id: number; data: Stock }>({
      query: ({ id, data }) => ({ url: `/stocks/${id}`, method: 'PUT', data }),
      invalidatesTags: (_stock, _error, { id }) => [
        { type: 'Stocks', id },
        { type: 'Stocks', id: 'LIST' },
        ...portfolioRelatedTags,
      ],
    }),
    updateCurrentPrice: builder.mutation<void, { id: number; currentPrice: number }>({
      query: ({ id, currentPrice }) => ({
        url: `/stocks/${id}/current-price`,
        method: 'PATCH',
        data: { currentPrice },
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Stocks', id },
        { type: 'Stocks', id: 'LIST' },
        ...portfolioRelatedTags,
      ],
    }),
    deleteStock: builder.mutation<void, number>({
      query: (id) => ({ url: `/stocks/${id}`, method: 'DELETE' }),
      invalidatesTags: (_result, _error, id) => [
        { type: 'Stocks', id },
        { type: 'Stocks', id: 'LIST' },
        ...portfolioRelatedTags,
      ],
    }),
    getPortfolio: builder.query<PortfolioEntry[], PortfolioType | void>({
      query: (portfolioType) => ({
        url: '/portfolio',
        params: portfolioType ? { portfolioType } : undefined,
      }),
      providesTags: [{ type: 'Portfolio', id: 'LIST' }],
    }),
    getPortfolioEntry: builder.query<PortfolioEntry, number>({
      query: (id) => ({ url: `/portfolio/${id}` }),
      providesTags: (_entry, _error, id) => [{ type: 'Portfolio', id }],
    }),
    getNearTarget: builder.query<PortfolioEntry[], void>({
      query: () => ({ url: '/portfolio/near-target' }),
      providesTags: [{ type: 'NearTarget', id: 'LIST' }],
    }),
    getPortfolioTriggers: builder.query<PortfolioTrigger[], PortfolioType>({
      query: (portfolioType) => ({
        url: '/portfolio/triggers',
        params: { portfolioType },
      }),
      providesTags: [{ type: 'PortfolioTriggers', id: 'LIST' }],
    }),
    createPortfolioEntry: builder.mutation<PortfolioEntry, Omit<PortfolioEntry, 'id'>>({
      query: (data) => ({ url: '/portfolio', method: 'POST', data }),
      invalidatesTags: portfolioRelatedTags,
    }),
    updatePortfolioEntry: builder.mutation<PortfolioEntry, { id: number; data: PortfolioEntry }>({
      query: ({ id, data }) => ({ url: `/portfolio/${id}`, method: 'PUT', data }),
      invalidatesTags: (_entry, _error, { id }) => [
        { type: 'Portfolio', id },
        ...portfolioRelatedTags,
      ],
    }),
    updateStockTarget: builder.mutation<
      unknown,
      { stockId: number; targetPrice: number; targetDate: string; portfolioType: PortfolioType }
    >({
      query: ({ stockId, targetPrice, targetDate, portfolioType }) => ({
        url: `/portfolio/stock/${stockId}/target`,
        method: 'PUT',
        data: { targetPrice, targetDate, portfolioType },
      }),
      invalidatesTags: portfolioRelatedTags,
    }),
    deletePortfolioEntry: builder.mutation<void, number>({
      query: (id) => ({ url: `/portfolio/${id}`, method: 'DELETE' }),
      invalidatesTags: (_result, _error, id) => [
        { type: 'Portfolio', id },
        ...portfolioRelatedTags,
      ],
    }),
    getSoldShares: builder.query<SoldShare[], void>({
      query: () => ({ url: '/soldshares' }),
      providesTags: [{ type: 'SoldShares', id: 'LIST' }],
    }),
    getSoldShare: builder.query<SoldShare, number>({
      query: (id) => ({ url: `/soldshares/${id}` }),
      providesTags: (_share, _error, id) => [{ type: 'SoldShares', id }],
    }),
    getProfitLossReport: builder.query<ProfitLossReport, void>({
      query: () => ({ url: '/soldshares/profit-loss' }),
      providesTags: [{ type: 'ProfitLoss', id: 'REPORT' }],
    }),
    createSoldShare: builder.mutation<
      SoldShare,
      Omit<SoldShare, 'id' | 'profitOrLoss'>
    >({
      query: (data) => ({ url: '/soldshares', method: 'POST', data }),
      invalidatesTags: [
        { type: 'SoldShares', id: 'LIST' },
        { type: 'ProfitLoss', id: 'REPORT' },
      ],
    }),
    updateSoldShare: builder.mutation<SoldShare, { id: number; data: SoldShare }>({
      query: ({ id, data }) => ({ url: `/soldshares/${id}`, method: 'PUT', data }),
      invalidatesTags: (_share, _error, { id }) => [
        { type: 'SoldShares', id },
        { type: 'SoldShares', id: 'LIST' },
        { type: 'ProfitLoss', id: 'REPORT' },
      ],
    }),
    deleteSoldShare: builder.mutation<void, number>({
      query: (id) => ({ url: `/soldshares/${id}`, method: 'DELETE' }),
      invalidatesTags: (_result, _error, id) => [
        { type: 'SoldShares', id },
        { type: 'SoldShares', id: 'LIST' },
        { type: 'ProfitLoss', id: 'REPORT' },
      ],
    }),
  }),
});

export const {
  useGetStocksQuery,
  useGetStockQuery,
  useCreateStockMutation,
  useUpdateStockMutation,
  useUpdateCurrentPriceMutation,
  useDeleteStockMutation,
  useGetPortfolioQuery,
  useGetPortfolioEntryQuery,
  useGetNearTargetQuery,
  useGetPortfolioTriggersQuery,
  useCreatePortfolioEntryMutation,
  useUpdatePortfolioEntryMutation,
  useUpdateStockTargetMutation,
  useDeletePortfolioEntryMutation,
  useGetSoldSharesQuery,
  useGetSoldShareQuery,
  useGetProfitLossReportQuery,
  useCreateSoldShareMutation,
  useUpdateSoldShareMutation,
  useDeleteSoldShareMutation,
} = businessApi;
