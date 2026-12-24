import React from 'react';
import {
  PortfolioTrigger,
  PortfolioType,
  StockPosition,
} from '../../types';
import { calculatePortfolioMetrics } from '../../utils/portfolioHelpers';

interface PortfolioHeaderProps {
  stockPositions: StockPosition[];
  portfolioType: PortfolioType;
  onPortfolioTypeChange: (portfolioType: PortfolioType) => void;
  triggers: PortfolioTrigger[];
  onOpenBuyModal: () => void;
  onOpenSellModal: () => void;
}

const PortfolioHeader: React.FC<PortfolioHeaderProps> = ({
  stockPositions,
  portfolioType,
  onPortfolioTypeChange,
  triggers,
  onOpenBuyModal,
  onOpenSellModal
}) => {
  // Calculate portfolio metrics using shared utility
  const { totalInvestment, totalRealizedPL, stocksWithTargets } = 
    calculatePortfolioMetrics(stockPositions);

  return (
    <div className="portfolio-header-compact">
      <div className="header-left">
        <h2>
          {portfolioType === 'short_term'
            ? 'Short-term Portfolio'
            : 'Long-term Portfolio'}
        </h2>
        <div className="portfolio-type-tabs">
          <button
            className={portfolioType === 'long_term' ? 'active' : ''}
            onClick={() => onPortfolioTypeChange('long_term')}
          >
            Long-term
          </button>
          <button
            className={portfolioType === 'short_term' ? 'active' : ''}
            onClick={() => onPortfolioTypeChange('short_term')}
          >
            Short-term
          </button>
        </div>
        {stockPositions.length > 0 && (
          <div className="portfolio-stats-inline">
            <span className="stat-item">
              📊 <strong>{stockPositions.length}</strong> stocks
            </span>
            <span className="stat-item">
              💰 <strong>₹{totalInvestment.toFixed(0)}</strong>
            </span>
            <span className={`stat-item ${totalRealizedPL >= 0 ? 'profit' : 'loss'}`}>
              📈 <strong>₹{totalRealizedPL.toFixed(0)}</strong> P&L
            </span>
            {stocksWithTargets > 0 && (
              <span className="stat-item">
                🎯 <strong>{stocksWithTargets}</strong> targets
              </span>
            )}
            {portfolioType === 'short_term' &&
              triggers.some(trigger => trigger.triggerReached) && (
                <span className="stat-item trigger-reached">
                  🚨 <strong>
                    {triggers.filter(trigger => trigger.triggerReached).length}
                  </strong> sell triggers
                </span>
              )}
          </div>
        )}
      </div>
      <div className="portfolio-actions-compact">
        <button 
          className="action-btn buy-btn small"
          onClick={onOpenBuyModal}
          title="Buy any stock"
        >
          💰 Buy
        </button>
        <button 
          className="action-btn sell-btn small"
          onClick={onOpenSellModal}
          title="Sell from positions"
          disabled={stockPositions.length === 0}
        >
          💸 Sell
        </button>
      </div>
    </div>
  );
};

export default PortfolioHeader;
