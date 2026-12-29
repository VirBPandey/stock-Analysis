import React, { useState } from 'react';
import { PortfolioType } from '../../types';
import {
  getBusinessApiErrorMessage,
  useDeleteStockMutation,
} from '../../services/businessApi';
import usePortfolio from '../../hooks/usePortfolio';
import { useStockModal } from '../../hooks/useModalManagement';
import { useStockSectorGroups } from '../../utils/portfolioHelpers';
import { confirmAction, showError, CONFIRM_MESSAGES } from '../../utils/uiUtils';
import StockFormModal from '../../components/StockFormModal';
import EmptyState from '../../components/EmptyState';
import PortfolioHeader from './PortfolioHeader';
import PortfolioFilters from './PortfolioFilters';
import PortfolioStockTable from './PortfolioStockTable';
import { useMultipleClickOutside } from '../stock-analysis';
import ErrorState from '../portfolio/ErrorState';
import Loading from '../../components/common/Loading';
import {
  usePortfolioMetrics,
  usePortfolioStocks,
  useFilteredPortfolioStocks
} from './usePortfolioMetrics';

const PortfolioAnalysis: React.FC = () => {
  // State management
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSectors, setSelectedSectors] = useState<string[]>([]);
  const [showMultiSelectDropdown, setShowMultiSelectDropdown] = useState(false);
  const [sortAsc, setSortAsc] = useState(true);
  const [portfolioType, setPortfolioType] =
    useState<PortfolioType>('long_term');
  
  // Modal management
  const { isModalOpen, editingStock, openModal, closeModal } = useStockModal();
  const [deleteStock] = useDeleteStockMutation();

  // Get portfolio data
  const { stockPositions, stocks, loading, error, refreshData } =
    usePortfolio(portfolioType);

  // Derived data using custom hooks
  const portfolioStocks = usePortfolioStocks(stocks, stockPositions);
  const filteredStocks = useFilteredPortfolioStocks(
    portfolioStocks,
    searchTerm,
    selectedSectors
  );
  const metrics = usePortfolioMetrics(stockPositions);

  // Group stocks by sector
  const { sectorGroups: sectorNameGroups, availableSectors: availableSectorNames } = 
    useStockSectorGroups(portfolioStocks);

  // Handle click outside for dropdowns
  useMultipleClickOutside([
    {
      selector: '.multi-select-container',
      callback: () => setShowMultiSelectDropdown(false),
      isActive: showMultiSelectDropdown
    }
  ]);

  // Event handlers
  const handleStockSaved = () => {
    closeModal();
  };

  const handleDelete = async (id: number) => {
    const confirmed = await confirmAction(CONFIRM_MESSAGES.DELETE_STOCK_WITH_PORTFOLIO);
    if (confirmed) {
      try {
        await deleteStock(id).unwrap();
      } catch (error) {
        console.error('Error deleting stock:', error);
        showError(getBusinessApiErrorMessage(error, 'Error deleting stock'));
      }
    }
  };

  if (loading) {
    return <Loading message="Loading portfolio analysis..." />;
  }
  if (error) {
    return <ErrorState message={error} onRetry={refreshData} />;
  }

  return (
    <div className="portfolio-analysis">
      <div className="portfolio-type-tabs">
        <button
          className={portfolioType === 'long_term' ? 'active' : ''}
          onClick={() => setPortfolioType('long_term')}
        >
          Long-term analysis
        </button>
        <button
          className={portfolioType === 'short_term' ? 'active' : ''}
          onClick={() => setPortfolioType('short_term')}
        >
          Short-term analysis
        </button>
      </div>
      <div className="analysis-header-compact">
        <PortfolioHeader
          filteredCount={filteredStocks.length}
          totalCount={portfolioStocks.length}
          sectorsCount={availableSectorNames.length}
          totalPL={metrics.totalPL}
          totalPLPercentage={metrics.totalPLPercentage}
        />
        
        <PortfolioFilters
          searchTerm={searchTerm}
          selectedSectors={selectedSectors}
          availableSectors={availableSectorNames}
          sectorGroups={sectorNameGroups}
          showSectorDropdown={showMultiSelectDropdown}
          onSearchChange={setSearchTerm}
          onToggleSectorDropdown={() => setShowMultiSelectDropdown(!showMultiSelectDropdown)}
          onSelectSectors={setSelectedSectors}
        />
      </div>
      
      <div className="table-container">
        {portfolioStocks.length === 0 ? (
          <EmptyState
            title="No Portfolio Stocks Found"
            message="Add some stocks to your portfolio first to see their analysis here."
            icon="📈"
          />
        ) : filteredStocks.length === 0 ? (
          <EmptyState
            title="No Matching Portfolio Stocks"
            message="Try adjusting your search or sector filters."
            icon="🔍"
          />
        ) : (
          <PortfolioStockTable
            stocks={filteredStocks}
            stockPositions={stockPositions}
            sortAsc={sortAsc}
            onSortToggle={() => setSortAsc(!sortAsc)}
            onRowClick={openModal}
            onDelete={handleDelete}
          />
        )}
      </div>

      <StockFormModal
        isOpen={isModalOpen}
        editingStock={editingStock}
        onClose={closeModal}
        onStockSaved={handleStockSaved}
        availableSectors={availableSectorNames}
      />
    </div>
  );
};

export default PortfolioAnalysis;
