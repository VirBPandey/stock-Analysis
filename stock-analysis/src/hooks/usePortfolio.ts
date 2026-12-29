import { useCallback, useMemo } from 'react';
import {
  PortfolioEntry,
  PortfolioType,
  Stock,
  StockPosition,
} from '../types';
import {
  getBusinessApiErrorMessage,
  useDeletePortfolioEntryMutation,
  useGetPortfolioQuery,
  useGetPortfolioTriggersQuery,
  useGetStocksQuery,
} from '../services/businessApi';
import { groupPortfolioByStock } from '../utils/portfolioUtils';
import { confirmAction, showError, CONFIRM_MESSAGES } from '../utils/uiUtils';

const EMPTY_PORTFOLIO: PortfolioEntry[] = [];
const EMPTY_STOCKS: Stock[] = [];

export const usePortfolio = (
  portfolioType: PortfolioType = 'long_term'
) => {
  const portfolioQuery = useGetPortfolioQuery(portfolioType);
  const stocksQuery = useGetStocksQuery();
  const triggersQuery = useGetPortfolioTriggersQuery(portfolioType, {
    skip: portfolioType !== 'short_term',
  });
  const [deletePortfolioEntry] = useDeletePortfolioEntryMutation();

  const portfolio = portfolioQuery.data ?? EMPTY_PORTFOLIO;
  const stocks = stocksQuery.data ?? EMPTY_STOCKS;
  const triggers = portfolioType === 'short_term'
    ? triggersQuery.data ?? []
    : [];
  const refetchPortfolio = portfolioQuery.refetch;
  const refetchStocks = stocksQuery.refetch;
  const refetchTriggers = triggersQuery.refetch;

  const stockPositions = useMemo<StockPosition[]>(() => {
    const enrichedPortfolio = portfolio.map((entry) => ({
      ...entry,
      stock: entry.stock || stocks.find((stock) => stock.id === entry.stockId),
    }));
    return groupPortfolioByStock(enrichedPortfolio);
  }, [portfolio, stocks]);

  const error = portfolioQuery.isError
    ? getBusinessApiErrorMessage(portfolioQuery.error, 'Failed to fetch portfolio data')
    : stocksQuery.isError
      ? getBusinessApiErrorMessage(stocksQuery.error, 'Failed to fetch stocks data')
      : portfolioType === 'short_term' && triggersQuery.isError
        ? getBusinessApiErrorMessage(triggersQuery.error, 'Failed to fetch portfolio triggers')
        : null;

  const loading =
    portfolioQuery.isLoading ||
    stocksQuery.isLoading ||
    (portfolioType === 'short_term' && triggersQuery.isLoading);

  const deleteTransaction = useCallback(async (id: number) => {
    const confirmed = await confirmAction(CONFIRM_MESSAGES.DELETE_TRANSACTION);
    if (!confirmed) return false;

    try {
      await deletePortfolioEntry(id).unwrap();
      return true;
    } catch (deleteError) {
      console.error('Error deleting transaction:', deleteError);
      showError(getBusinessApiErrorMessage(deleteError, 'Error deleting transaction'));
      return false;
    }
  }, [deletePortfolioEntry]);

  const refreshData = useCallback(async () => {
    await Promise.all([
      refetchPortfolio(),
      refetchStocks(),
      ...(portfolioType === 'short_term' ? [refetchTriggers()] : []),
    ]);
  }, [refetchPortfolio, refetchStocks, refetchTriggers, portfolioType]);

  return {
    portfolio,
    stockPositions,
    stocks,
    triggers,
    loading,
    error,
    fetchPortfolio: refetchPortfolio,
    fetchStocks: refetchStocks,
    deleteTransaction,
    refreshData,
  };
};

export default usePortfolio;
