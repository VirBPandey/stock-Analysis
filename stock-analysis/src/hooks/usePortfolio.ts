import { useState, useEffect, useCallback } from 'react';
import {
  PortfolioEntry,
  PortfolioTrigger,
  PortfolioType,
  Stock,
  StockPosition,
} from '../types';
import { portfolioApi } from '../services/portfolio';
import { stocksApi } from '../services/stocks';
import { groupPortfolioByStock } from '../utils/portfolioUtils';
import { confirmAction, showError, CONFIRM_MESSAGES } from '../utils/uiUtils';

export const usePortfolio = (
  portfolioType: PortfolioType = 'long_term'
) => {
  const [portfolio, setPortfolio] = useState<PortfolioEntry[]>([]);
  const [stockPositions, setStockPositions] = useState<StockPosition[]>([]);
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [triggers, setTriggers] = useState<PortfolioTrigger[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch portfolio data
  const fetchPortfolio = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await portfolioApi.getAll(portfolioType);
      console.log('Portfolio API response:', response);
      
      // Ensure we have an array
      const portfolioData = Array.isArray(response.data) ? response.data : 
                           Array.isArray(response) ? response : [];
      
      setPortfolio(portfolioData);
    } catch (error) {
      console.error('Error fetching portfolio:', error);
      setError('Failed to fetch portfolio data');
      setPortfolio([]); // Set empty array on error
    } finally {
      setLoading(false);
    }
  }, [portfolioType]);

  const fetchTriggers = useCallback(async () => {
    if (portfolioType !== 'short_term') {
      setTriggers([]);
      return;
    }

    try {
      const response = await portfolioApi.getTriggers(portfolioType);
      setTriggers(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Error fetching short-term triggers:', error);
      setTriggers([]);
    }
  }, [portfolioType]);

  // Fetch stocks data
  const fetchStocks = useCallback(async () => {
    try {
      console.log('Fetching stocks...');
      const response = await stocksApi.getAll();
      console.log('Stocks API response:', response);
      
      // Ensure we have an array
      const stocksData = Array.isArray(response.data) ? response.data : 
                        Array.isArray(response) ? response : [];
      
      setStocks(stocksData);
    } catch (error) {
      console.error('Error fetching stocks:', error);
      setError('Failed to fetch stocks data');
      setStocks([]); // Set empty array on error
    }
  }, []);

  // Delete transaction
  const deleteTransaction = useCallback(async (id: number) => {
    const confirmed = await confirmAction(CONFIRM_MESSAGES.DELETE_TRANSACTION);
    if (confirmed) {
      try {
        await portfolioApi.delete(id);
        await fetchPortfolio(); // Refresh data
        return true;
      } catch (error) {
        console.error('Error deleting transaction:', error);
        setError('Error deleting transaction');
        return false;
      }
    }
    return false;
  }, [fetchPortfolio]);

  // Refresh all data
  const refreshData = useCallback(async () => {
    await Promise.all([
      fetchPortfolio(),
      fetchStocks(),
      fetchTriggers(),
    ]);
  }, [fetchPortfolio, fetchStocks, fetchTriggers]);

  // Group portfolio entries into stock positions when portfolio changes
  // Also merge in stock data to populate stock names and details
  useEffect(() => {
    console.log('Portfolio state changed:', portfolio);
    console.log('Available stocks:', stocks);
    
    if (portfolio && Array.isArray(portfolio)) {
      // First, enrich portfolio entries with stock data
      const enrichedPortfolio = portfolio.map(entry => ({
        ...entry,
        stock: entry.stock || stocks.find(s => s.id === entry.stockId)
      }));
      
      const positions = groupPortfolioByStock(enrichedPortfolio);
      console.log('Grouped positions:', positions);
      setStockPositions(positions);
    } else {
      setStockPositions([]);
    }
  }, [portfolio, stocks]);

  // Initial data fetch
  useEffect(() => {
    console.log('Portfolio hook initialized, fetching data...');
    refreshData();
  }, [refreshData]);

  return {
    // State
    portfolio,
    stockPositions,
    stocks,
    triggers,
    loading,
    error,
    
    // Actions
    fetchPortfolio,
    fetchStocks,
    deleteTransaction,
    refreshData,
  };
};

export default usePortfolio;