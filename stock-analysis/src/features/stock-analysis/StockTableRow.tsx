import React from 'react';
import { Stock } from '../../types';
import { parseShareholdingPattern, SHAREHOLDING_CATEGORIES } from '../../utils/shareholdingUtils';
import { 
  calculateHealthScore, 
  getRatioClass, 
  formatDate, 
  formatCurrency, 
  truncateText 
} from '../../utils/stockUtils';

interface StockTableRowProps {
  stock: Stock;
  onRowClick: (stock: Stock) => void;
  onDelete: (id: number) => void;
  onPriceUpdate: (stock: Stock) => void;
}

const StockTableRow: React.FC<StockTableRowProps> = ({
  stock,
  onRowClick,
  onDelete,
  onPriceUpdate
}) => {
  const healthStatus = calculateHealthScore(stock);
  const hasTarget = stock.targetPrice > 0 && stock.targetDate;
  const shareholdingEntries = parseShareholdingPattern(stock.shareholdingPattern);
  const shareholdingColors = ['#4f46e5', '#0ea5e9', '#14b8a6', '#f59e0b', '#ec4899', '#64748b'];

  return (
    <tr
      className={`stock-row ${healthStatus}`}
      onClick={() => onRowClick(stock)}
    >
      <td className="stock-name-cell">
        <div className="stock-name">{stock.name}</div>
        {stock.shareholdingPattern && (
          shareholdingEntries ? (
            <div className="shareholding-row-summary">
              <div className="shareholding-mini-bar" aria-label="Shareholding breakdown">
                {shareholdingEntries.map(entry => (
                  entry.percentage > 0 && (
                    <span
                      key={entry.category}
                      title={`${entry.category}: ${entry.percentage}%`}
                      style={{
                        width: `${entry.percentage}%`,
                        backgroundColor: shareholdingColors[SHAREHOLDING_CATEGORIES.indexOf(entry.category)],
                      }}
                    />
                  )
                ))}
              </div>

            </div>
          ) : (
            <div className="shareholding-hint">
              {truncateText(stock.shareholdingPattern, 50)}
            </div>
          )
        )}
      </td>
      
      <td className="price-cell">
        <div className="current-price">
          {stock.currentPrice ? formatCurrency(stock.currentPrice) : 'N/A'}
        </div>
      </td>
      
      <td className={`ratio-cell ${getRatioClass(stock.currentRatio, 'currentRatio')}`}>
        {stock.currentRatio}
      </td>
      
      <td className={`ratio-cell ${getRatioClass(stock.debtEquityRatio, 'debtEquity')}`}>
        {stock.debtEquityRatio}
      </td>
      
      <td className={`ratio-cell ${getRatioClass(stock.priceBookRatio, 'priceBook')}`}>
        {stock.priceBookRatio}
      </td>
      
      <td className="ratio-cell">
        {stock.beta}
      </td>
      
      <td className="target-cell">
        {hasTarget ? (
          <div className="target-info">
            <div className="target-price">{formatCurrency(stock.targetPrice, 0)}</div>
            <div className="target-date">
              {formatDate(stock.targetDate)}
            </div>
          </div>
        ) : (
          <span className="no-target">-</span>
        )}
      </td>
      
      <td className="actions-cell">
        <button
          className="delete-btn-small"
          onClick={event => {
            event.stopPropagation();
            onPriceUpdate(stock);
          }}
          title="Update latest price"
        >
          ₹
        </button>
        <button 
          className="delete-btn-small"
          onClick={e => { 
            e.stopPropagation(); 
            onDelete(stock.id); 
          }}
          title="Delete stock"
        >
          🗑️
        </button>
      </td>
    </tr>
  );
};

export default StockTableRow;
