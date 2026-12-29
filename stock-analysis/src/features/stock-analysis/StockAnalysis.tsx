import React from 'react';
import StockFormModal from '../../components/StockFormModal';
import EmptyState from '../../components/EmptyState';
import Loading from '../../components/common/Loading';
import StockAnalysisHeader from './StockAnalysisHeader';
import StockFilters from './StockFilters';
import StockTable from './StockTable';
import { getBusinessApiErrorMessage, useGetStocksQuery } from '../../services/businessApi';
import { useStockFilters } from '../../hooks/useStockFilters';
import { useStockActions } from '../../hooks/useStockActions';
import { useMultipleClickOutside } from './useClickOutside';
import CurrentPriceModal from '../../components/CurrentPriceModal';

const StockAnalysis: React.FC = () => {
  const { data: stocksData, isLoading, isError, error, refetch } = useGetStocksQuery();
  const stocks = stocksData ?? [];

  // ============= Custom Hooks =============
  // Filter state and computed values
  const {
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
  } = useStockFilters(stocks);

  // Modal and action state
  const {
    isModalOpen,
    editingStock,
    handleAddStock,
    handleEditStock,
    handleCloseModal,
    handleStockSaved,
    handleDelete,
    priceStock,
    handleOpenPriceModal,
    handleClosePriceModal,
    handlePriceSaved,
  } = useStockActions();

  // ============= Dropdown State =============
  const [showMultiSelectDropdown, setShowMultiSelectDropdown] = React.useState(false);
  const [showRatingDropdown, setShowRatingDropdown] = React.useState(false);

  // Handle click outside for dropdowns
  useMultipleClickOutside([
    {
      selector: '.multi-select-container',
      callback: () => setShowMultiSelectDropdown(false),
      isActive: showMultiSelectDropdown,
    },
    {
      selector: '.rating-select-container',
      callback: () => setShowRatingDropdown(false),
      isActive: showRatingDropdown,
    },
  ]);

  // ============= Render States =============
  if (isLoading) {
    return <Loading message="Loading stocks..." />;
  }
  if (isError) {
    return (
      <div role="alert">
        <p>{getBusinessApiErrorMessage(error, 'Failed to load stocks.')}</p>
        <button onClick={() => refetch()}>Retry</button>
      </div>
    );
  }

  return (
    <div className="stock-analysis">
      {/* Header Section */}
      <div className="analysis-header-compact">
        <StockAnalysisHeader
          filteredCount={filteredStocks.length}
          totalCount={stocks.length}
          sectorsCount={availableSectorNames.length}
        />

        {/* Filter Section */}
        <StockFilters
          stocks={stocks}
          searchTerm={searchTerm}
          selectedRatings={selectedRatings}
          selectedSectors={selectedSectors}
          availableSectors={availableSectorNames}
          sectorGroups={sectorNameGroups}
          showRatingDropdown={showRatingDropdown}
          showSectorDropdown={showMultiSelectDropdown}
          onSearchChange={setSearchTerm}
          onToggleRatingDropdown={() => setShowRatingDropdown(!showRatingDropdown)}
          onToggleSectorDropdown={() => setShowMultiSelectDropdown(!showMultiSelectDropdown)}
          onSelectRatings={setSelectedRatings}
          onSelectSectors={setSelectedSectors}
          onAddStock={handleAddStock}
        />
      </div>

      {/* Table Section */}
      <div className="table-container">
        {stocks.length === 0 ? (
          // Empty state - no stocks
          <EmptyState
            title="No Stocks Added Yet"
            message="Start building your analysis by adding your first stock."
            actionLabel="➕ Add Your First Stock"
            onAction={handleAddStock}
          />
        ) : filteredStocks.length === 0 ? (
          // Filtered empty state - no matching stocks
          <EmptyState
            title="No Matching Stocks"
            message="Try adjusting your search or sector filters."
            icon="🔍"
          />
        ) : (
          // Stocks table
          <StockTable
            stocks={sortedStocks}
            sortAsc={sortAsc}
            onSortToggle={() => setSortAsc(!sortAsc)}
            onRowClick={handleEditStock}
            onDelete={handleDelete}
            onPriceUpdate={handleOpenPriceModal}
          />
        )}
      </div>

      {/* Form Modal */}
      <StockFormModal
        isOpen={isModalOpen}
        editingStock={editingStock}
        onClose={handleCloseModal}
        onStockSaved={handleStockSaved}
        availableSectors={availableSectorNames}
      />

      <CurrentPriceModal
        stock={priceStock}
        onClose={handleClosePriceModal}
        onSaved={handlePriceSaved}
      />
    </div>
  );
};

export default StockAnalysis;
