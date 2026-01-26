/**
 * useStockFilters Hook
 * 
 * Manages all filtering logic for the stock analysis view
 * Encapsulates state management for search, sectors, and ratings filters
 */

import { useState, useMemo } from 'react';
import { Stock } from '../types';
import { VALIDATION } from '../constants';
import { groupByKey } from '../utils/stockUtils';

interface UseStockFiltersReturn {
  // State
  searchTerm: string;
  selectedSectors: string[];
  selectedRatings: string[];
  sortAsc: boolean;

  // Setters
  setSearchTerm: (term: string) => void;
  setSelectedSectors: (sectors: string[]) => void;
  setSelectedRatings: (ratings: string[]) => void;
  setSortAsc: (asc: boolean) => void;

  // Computed values
  filteredStocks: Stock[];
  sortedStocks: Stock[];
  availableSectorNames: string[];
  sectorNameGroups: Record<string, Stock[]>;
}

/**
 * Hook for managing stock filters
 * 
 * @param stocks - All available stocks
 * @returns Filter state and computed results
 * 
 * @example
 * const { filteredStocks, searchTerm, setSearchTerm } = useStockFilters(stocks);
 */
export const useStockFilters = (stocks: Stock[]): UseStockFiltersReturn => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSectors, setSelectedSectors] = useState<string[]>([]);
  const [selectedRatings, setSelectedRatings] = useState<string[]>([]);
  const [sortAsc, setSortAsc] = useState(true);

  // Memoized sector groups
  const sectorNameGroups = useMemo(
    () => groupByKey(stocks, (stock) => stock.sectorName || 'Other'),
    [stocks]
  );

  // Memoized available sectors
  const availableSectorNames = useMemo(
    () => Object.keys(sectorNameGroups).sort(),
    [sectorNameGroups]
  );

  // Memoized filtered stocks
  const filteredStocks = useMemo(() => {
    debugger;
    return stocks.filter(stock => {
      // Search filter
      const matchesSearch = 
        searchTerm.length < VALIDATION.SEARCH.MIN_LENGTH ||
        stock.name.toLowerCase().includes(searchTerm.toLowerCase());

      // Sector filter
      const matchesSector = 
        selectedSectors.length === 0 ||
        selectedSectors.includes(stock.sectorName || 'Other');

      // Rating filter
      const matchesRating = 
        selectedRatings.length === 0 ||
        selectedRatings.includes(stock.analystRating || 'hold');

      return matchesSearch && matchesSector && matchesRating;
    });
  }, [stocks, searchTerm, selectedSectors, selectedRatings]);

  // Memoized sorted stocks
  const sortedStocks = useMemo(() => {
    return [...filteredStocks].sort((a, b) =>
      sortAsc
        ? a.name.localeCompare(b.name)
        : b.name.localeCompare(a.name)
    );
  }, [filteredStocks, sortAsc]);

  return {
    searchTerm,
    selectedSectors,
    selectedRatings,
    sortAsc,
    setSearchTerm,
    setSelectedSectors,
    setSelectedRatings,
    setSortAsc,
    filteredStocks,
    sortedStocks,
    availableSectorNames,
    sectorNameGroups,
  };
};
