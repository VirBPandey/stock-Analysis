import { configureStore } from '@reduxjs/toolkit';
import { waitFor } from '@testing-library/react';
import { api } from './http';
import { businessApi } from './businessApi';

jest.mock('axios', () => ({
  __esModule: true,
  default: {
    create: () => ({
      request: jest.fn(),
      interceptors: {
        request: {
          use: jest.fn(),
        },
      },
    }),
  },
}));

const mockRequest = api.request as jest.Mock;

const createTestStore = () => configureStore({
  reducer: {
    [businessApi.reducerPath]: businessApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(businessApi.middleware),
});

describe('businessApi cache behavior', () => {
  beforeEach(() => {
    mockRequest.mockReset();
  });

  it('refetches the stocks list after a stock is created', async () => {
    const stocks = [{
      id: 1,
      name: 'Existing stock',
      currentRatio: 1,
      debtEquityRatio: 1,
      priceBookRatio: 1,
      beta: 1,
      shareholdingPattern: '',
      targetPrice: 10,
      targetDate: '2026-12-31',
    }];
    mockRequest
      .mockResolvedValueOnce({ data: stocks })
      .mockResolvedValueOnce({ data: { ...stocks[0], id: 2, name: 'New stock' } })
      .mockResolvedValueOnce({ data: [...stocks, { ...stocks[0], id: 2, name: 'New stock' }] });
    const store = createTestStore();
    const stocksSubscription = store.dispatch(businessApi.endpoints.getStocks.initiate());

    await stocksSubscription.unwrap();
    await store.dispatch(businessApi.endpoints.createStock.initiate({
      name: 'New stock',
      currentRatio: 1,
      debtEquityRatio: 1,
      priceBookRatio: 1,
      beta: 1,
      shareholdingPattern: '',
      targetPrice: 10,
      targetDate: '2026-12-31',
    })).unwrap();

    await waitFor(() => expect(mockRequest).toHaveBeenCalledTimes(3));
    expect(mockRequest.mock.calls[1][0]).toMatchObject({
      url: '/stocks',
      method: 'POST',
      data: expect.objectContaining({ name: 'New stock' }),
    });

    stocksSubscription.unsubscribe();
    store.dispatch(businessApi.util.resetApiState());
  });

  it('keeps API failures as errors instead of successful empty results', async () => {
    mockRequest.mockRejectedValueOnce({
      response: { status: 503, data: { message: 'Service unavailable' } },
    });
    const store = createTestStore();

    await expect(
      store.dispatch(businessApi.endpoints.getNearTarget.initiate()).unwrap()
    ).rejects.toMatchObject({
      status: 503,
      data: { message: 'Service unavailable' },
    });
  });

  it('refreshes portfolio, near-target, and trigger queries after a transaction', async () => {
    mockRequest
      .mockResolvedValueOnce({ data: [] })
      .mockResolvedValueOnce({ data: [] })
      .mockResolvedValueOnce({ data: [] })
      .mockResolvedValueOnce({ data: { id: 1 } })
      .mockResolvedValueOnce({ data: [] })
      .mockResolvedValueOnce({ data: [] })
      .mockResolvedValueOnce({ data: [] });
    const store = createTestStore();
    const portfolioSubscription = store.dispatch(
      businessApi.endpoints.getPortfolio.initiate('short_term')
    );
    const nearTargetSubscription = store.dispatch(
      businessApi.endpoints.getNearTarget.initiate()
    );
    const triggerSubscription = store.dispatch(
      businessApi.endpoints.getPortfolioTriggers.initiate('short_term')
    );

    await Promise.all([
      portfolioSubscription.unwrap(),
      nearTargetSubscription.unwrap(),
      triggerSubscription.unwrap(),
    ]);
    await store.dispatch(businessApi.endpoints.createPortfolioEntry.initiate({
      stockId: 1,
      quantity: 1,
      price: 10,
      date: '2026-12-28',
      type: 'buy',
      portfolioType: 'short_term',
      expectedReturnPercentage: 5,
      targetPrice: 11,
      targetDate: '2026-12-31',
    })).unwrap();

    await waitFor(() => expect(mockRequest).toHaveBeenCalledTimes(7));
    expect(mockRequest.mock.calls[0][0]).toMatchObject({
      url: '/portfolio',
      params: { portfolioType: 'short_term' },
    });
    expect(mockRequest.mock.calls[1][0]).toMatchObject({ url: '/portfolio/near-target' });
    expect(mockRequest.mock.calls[2][0]).toMatchObject({
      url: '/portfolio/triggers',
      params: { portfolioType: 'short_term' },
    });

    portfolioSubscription.unsubscribe();
    nearTargetSubscription.unsubscribe();
    triggerSubscription.unsubscribe();
    store.dispatch(businessApi.util.resetApiState());
  });

  it('refreshes sold-share history and profit/loss after a sale is recorded', async () => {
    mockRequest
      .mockResolvedValueOnce({ data: [] })
      .mockResolvedValueOnce({
        data: { totalProfitLoss: 0, profitableTrades: 0, lossTrades: 0, totalTrades: 0 },
      })
      .mockResolvedValueOnce({ data: { id: 1, profitOrLoss: 2 } })
      .mockResolvedValueOnce({ data: [] })
      .mockResolvedValueOnce({
        data: { totalProfitLoss: 2, profitableTrades: 1, lossTrades: 0, totalTrades: 1 },
      });
    const store = createTestStore();
    const soldSharesSubscription = store.dispatch(
      businessApi.endpoints.getSoldShares.initiate()
    );
    const reportSubscription = store.dispatch(
      businessApi.endpoints.getProfitLossReport.initiate()
    );

    await Promise.all([
      soldSharesSubscription.unwrap(),
      reportSubscription.unwrap(),
    ]);
    await store.dispatch(businessApi.endpoints.createSoldShare.initiate({
      stockId: 1,
      quantity: 1,
      purchasePrice: 10,
      sellPrice: 12,
      purchaseDate: '2026-12-27',
      sellDate: '2026-12-28',
    })).unwrap();

    await waitFor(() => expect(mockRequest).toHaveBeenCalledTimes(5));
    expect(mockRequest.mock.calls[0][0]).toMatchObject({ url: '/soldshares' });
    expect(mockRequest.mock.calls[1][0]).toMatchObject({
      url: '/soldshares/profit-loss',
    });

    soldSharesSubscription.unsubscribe();
    reportSubscription.unsubscribe();
    store.dispatch(businessApi.util.resetApiState());
  });
});
