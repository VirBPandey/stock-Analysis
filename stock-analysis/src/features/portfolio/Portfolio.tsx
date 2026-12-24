import React, { useState } from 'react';
import PortfolioHeader from './PortfolioHeader';
import ErrorState from './ErrorState';
import PositionsList from './PositionsList';
import TargetPriceModal from '../../components/TargetPriceModal';
import TransactionModal from '../../components/TransactionModal';
import usePortfolio from '../../hooks/usePortfolio';
import usePortfolioUI from '../../hooks/usePortfolioUI';
import { useTransactionModal } from '../../hooks/useModalManagement';
import { PortfolioType } from '../../types';

const Portfolio: React.FC = () => {
  const [portfolioType, setPortfolioType] =
    useState<PortfolioType>('long_term');

  // Portfolio data and logic
  const {
    stockPositions,
    stocks,
    loading,
    error,
    triggers,
    deleteTransaction,
    refreshData
  } = usePortfolio(portfolioType);

  // UI state management
  const {
    expandedStocks,
    expandedBuyTables,
    expandedSellTables,
    showTargetModal,
    selectedStock,
    toggleStockExpansion,
    toggleBuyTable,
    toggleSellTable,
    openTargetModal,
    closeTargetModal
  } = usePortfolioUI();

  // Transaction modal management
  const {
    showTransactionModal,
    transactionType,
    selectedStockId,
    openTransactionModal,
    closeTransactionModal
  } = useTransactionModal();

  // Event handlers
  const handleDeleteTransaction = async (id: number) => {
    const success = await deleteTransaction(id);
    if (success) {
      console.log('Transaction deleted successfully');
    }
  };

  const handleTransactionAdded = () => {
    refreshData();
  };

  const handleTargetUpdated = () => {
    refreshData();
  };

  // Error state
  if (error) {
    return <ErrorState message={error} onRetry={refreshData} />;
  }

  return (
    <div className="portfolio">
      <PortfolioHeader
        stockPositions={stockPositions}
        portfolioType={portfolioType}
        onPortfolioTypeChange={setPortfolioType}
        triggers={triggers}
        onOpenBuyModal={() => openTransactionModal('buy', 0)}
        onOpenSellModal={() => openTransactionModal('sell', 0)}
      />

      {portfolioType === 'short_term' &&
        triggers.some(trigger => trigger.triggerReached) && (
          <div className="portfolio-trigger-panel">
            <h3>Sell triggers reached</h3>
            {triggers
              .filter(trigger => trigger.triggerReached)
              .map(trigger => (
                <div
                  className="portfolio-trigger-item"
                  key={trigger.stockId}
                >
                  <strong>{trigger.stock?.name || 'Unknown stock'}</strong>
                  {' '}has reached your expected return:
                  {' '}₹{trigger.currentPrice?.toFixed(2)} current price,
                  {' '}₹{trigger.triggerPrice.toFixed(2)} trigger,
                  {' '}{trigger.currentReturnPercentage.toFixed(2)}% return.
                </div>
              ))}
          </div>
        )}

      <PositionsList
        stockPositions={stockPositions}
        expandedStocks={expandedStocks}
        expandedBuyTables={expandedBuyTables}
        expandedSellTables={expandedSellTables}
        onToggleStock={toggleStockExpansion}
        onToggleBuyTable={toggleBuyTable}
        onToggleSellTable={toggleSellTable}
        onOpenTargetModal={openTargetModal}
        onOpenTransactionModal={openTransactionModal}
        onDeleteTransaction={handleDeleteTransaction}
        loading={loading}
      />

      <TargetPriceModal
        isOpen={showTargetModal}
        onClose={closeTargetModal}
        selectedStock={selectedStock}
        stockPositions={stockPositions}
        onTargetUpdated={handleTargetUpdated}
        portfolioType={portfolioType}
      />

      <TransactionModal
        isOpen={showTransactionModal}
        onClose={closeTransactionModal}
        stocks={stocks}
        stockPositions={stockPositions}
        onTransactionAdded={handleTransactionAdded}
        initialType={transactionType}
        initialStockId={selectedStockId}
        initialPortfolioType={portfolioType}
      />
    </div>
  );
};

export default Portfolio;
