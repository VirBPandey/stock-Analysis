/**
 * useStockActions Hook
 * 
 * Manages all stock-related Redux actions and modal state
 * Centralizes logic for add, edit, delete operations
 */

import { useCallback, useState } from 'react';
import { Stock } from '../types';
import { useAppDispatch } from './useRedux';
import { fetchStocks, deleteStock } from '../store/stocksSlice';
import { confirmAction, showError, CONFIRM_MESSAGES } from '../utils/uiUtils';

interface UseStockActionsReturn {
  // Modal state
  isModalOpen: boolean;
  editingStock: Stock | null;
  priceStock: Stock | null;

  // Handlers
  handleAddStock: () => void;
  handleEditStock: (stock: Stock) => void;
  handleCloseModal: () => void;
  handleStockSaved: () => void;
  handleOpenPriceModal: (stock: Stock) => void;
  handleClosePriceModal: () => void;
  handlePriceSaved: () => void;
  handleDelete: (id: number) => Promise<void>;
}

/**
 * Hook for managing stock CRUD operations
 * 
 * @returns Stock action handlers and modal state
 * 
 * @example
 * const { handleAddStock, handleDelete, isModalOpen } = useStockActions();
 */
export const useStockActions = (): UseStockActionsReturn => {
  const dispatch = useAppDispatch();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStock, setEditingStock] = useState<Stock | null>(null);
  const [priceStock, setPriceStock] = useState<Stock | null>(null);

  /**
   * Open modal for adding new stock
   */
  const handleAddStock = useCallback(() => {
    setEditingStock(null);
    setIsModalOpen(true);
  }, []);

  /**
   * Open modal for editing existing stock
   */
  const handleEditStock = useCallback((stock: Stock) => {
    setEditingStock(stock);
    setIsModalOpen(true);
  }, []);

  /**
   * Close modal and reset state
   */
  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
    setEditingStock(null);
  }, []);

  /**
   * Refresh stocks list after save
   */
  const handleStockSaved = useCallback(() => {
    dispatch(fetchStocks());
    handleCloseModal();
  }, [dispatch]);

  const handleOpenPriceModal = useCallback((stock: Stock) => {
    setPriceStock(stock);
  }, []);

  const handleClosePriceModal = useCallback(() => {
    setPriceStock(null);
  }, []);

  const handlePriceSaved = useCallback(() => {
    dispatch(fetchStocks());
    handleClosePriceModal();
  }, [dispatch, handleClosePriceModal]);

  /**
   * Delete stock with confirmation
   */
  const handleDelete = useCallback(
    async (id: number) => {
      const confirmed = await confirmAction(CONFIRM_MESSAGES.DELETE_STOCK);
      if (confirmed) {
        try {
          await dispatch(deleteStock(id)).unwrap();
        } catch (error) {
          console.error('Error deleting stock:', error);
          showError('Error deleting stock');
        }
      }
    },
    [dispatch]
  );

  return {
    isModalOpen,
    editingStock,
    priceStock,
    handleAddStock,
    handleEditStock,
    handleCloseModal,
    handleStockSaved,
    handleOpenPriceModal,
    handleClosePriceModal,
    handlePriceSaved,
    handleDelete,
  };
};
