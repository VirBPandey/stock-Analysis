import React, { useState } from 'react';
import { SoldShare } from '../types';
import {
  getBusinessApiErrorMessage,
  useCreateSoldShareMutation,
  useDeleteSoldShareMutation,
  useGetProfitLossReportQuery,
  useGetSoldSharesQuery,
  useGetStocksQuery,
} from '../services/businessApi';
import { formatDate } from '../utils/stockUtils';
import { confirmAction, showError, CONFIRM_MESSAGES } from '../utils/uiUtils';
import Loading from './common/Loading';

const SoldShares: React.FC = () => {
  const soldSharesQuery = useGetSoldSharesQuery();
  const stocksQuery = useGetStocksQuery();
  const profitLossQuery = useGetProfitLossReportQuery();
  const [createSoldShare, createState] = useCreateSoldShareMutation();
  const [deleteSoldShare, deleteState] = useDeleteSoldShareMutation();
  const soldShares = soldSharesQuery.data ?? [];
  const stocks = stocksQuery.data ?? [];
  const profitLossReport = profitLossQuery.data;
  const [newSoldShare, setNewSoldShare] = useState<Omit<SoldShare, 'id' | 'profitOrLoss'>>({
    stockId: 0,
    quantity: 0,
    purchasePrice: 0,
    sellPrice: 0,
    purchaseDate: '',
    sellDate: '',
  });
  const loading =
    soldSharesQuery.isLoading ||
    stocksQuery.isLoading ||
    profitLossQuery.isLoading;
  const queryError = soldSharesQuery.isError
    ? getBusinessApiErrorMessage(soldSharesQuery.error, 'Failed to load sold shares.')
    : stocksQuery.isError
      ? getBusinessApiErrorMessage(stocksQuery.error, 'Failed to load stocks.')
      : profitLossQuery.isError
        ? getBusinessApiErrorMessage(profitLossQuery.error, 'Failed to load the profit/loss report.')
        : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createSoldShare(newSoldShare).unwrap();
      setNewSoldShare({
        stockId: 0,
        quantity: 0,
        purchasePrice: 0,
        sellPrice: 0,
        purchaseDate: '',
        sellDate: '',
      });
    } catch (error) {
      console.error('Error creating sold share entry:', error);
      showError(getBusinessApiErrorMessage(error, 'Error creating sold share entry'));
    }
  };

  const handleDelete = async (id: number) => {
    const confirmed = await confirmAction(CONFIRM_MESSAGES.DELETE_SOLD_SHARE);
    if (confirmed) {
      try {
        await deleteSoldShare(id).unwrap();
      } catch (error) {
        console.error('Error deleting sold share entry:', error);
        showError(getBusinessApiErrorMessage(error, 'Error deleting sold share entry'));
      }
    }
  };

  if (loading) {
    return <Loading message="Loading sold shares..." />;
  }
  if (queryError) {
    return (
      <div role="alert">
        <p>{queryError}</p>
        <button onClick={() => {
          soldSharesQuery.refetch();
          stocksQuery.refetch();
          profitLossQuery.refetch();
        }}>Retry</button>
      </div>
    );
  }

  return (
    <div className="sold-shares">
      <h2>Sold Shares</h2>

      {profitLossReport && (
        <div className="profit-loss-summary">
          <h3>Profit/Loss Summary</h3>
          <div className="summary-cards">
            <div className={`summary-card ${profitLossReport.totalProfitLoss >= 0 ? 'profit' : 'loss'}`}>
              <h4>Total P&L</h4>
              <p>₹{profitLossReport.totalProfitLoss.toFixed(2)}</p>
            </div>
            <div className="summary-card">
              <h4>Profitable Trades</h4>
              <p>{profitLossReport.profitableTrades}</p>
            </div>
            <div className="summary-card">
              <h4>Loss Trades</h4>
              <p>{profitLossReport.lossTrades}</p>
            </div>
            <div className="summary-card">
              <h4>Total Trades</h4>
              <p>{profitLossReport.totalTrades}</p>
            </div>
          </div>
        </div>
      )}
      
      <form onSubmit={handleSubmit} className="sold-share-form">
        <h3>Add Sold Share Entry</h3>
        <div className="form-grid">
          <select
            value={newSoldShare.stockId}
            onChange={(e) => setNewSoldShare({ ...newSoldShare, stockId: parseInt(e.target.value) })}
            required
          >
            <option value={0}>Select Stock</option>
            {stocks.map((stock) => (
              <option key={stock.id} value={stock.id}>
                {stock.name} 
              </option>
            ))}
          </select>
          <input
            type="number"
            placeholder="Quantity"
            value={newSoldShare.quantity}
            onChange={(e) => setNewSoldShare({ ...newSoldShare, quantity: parseInt(e.target.value) })}
            required
          />
          <input
            type="number"
            step="0.01"
            placeholder="Purchase Price (₹)"
            value={newSoldShare.purchasePrice}
            onChange={(e) => setNewSoldShare({ ...newSoldShare, purchasePrice: parseFloat(e.target.value) })}
            required
          />
          <input
            type="number"
            step="0.01"
            placeholder="Sell Price (₹)"
            value={newSoldShare.sellPrice}
            onChange={(e) => setNewSoldShare({ ...newSoldShare, sellPrice: parseFloat(e.target.value) })}
            required
          />
          <input
            type="date"
            placeholder="Purchase Date"
            value={newSoldShare.purchaseDate}
            onChange={(e) => setNewSoldShare({ ...newSoldShare, purchaseDate: e.target.value })}
            required
          />
          <input
            type="date"
            placeholder="Sell Date"
            value={newSoldShare.sellDate}
            onChange={(e) => setNewSoldShare({ ...newSoldShare, sellDate: e.target.value })}
            required
          />
        </div>
        <button type="submit" disabled={createState.isLoading}>
          {createState.isLoading ? 'Adding...' : 'Add Sold Share'}
        </button>
      </form>

      <div className="sold-shares-list">
        <h3>Sold Shares History</h3>
        {soldShares.length === 0 ? (
          <p>No sold shares recorded yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Stock</th>
                <th>Quantity</th>
                <th>Purchase Price</th>
                <th>Sell Price</th>
                <th>Purchase Date</th>
                <th>Sell Date</th>
                <th>Profit/Loss</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {soldShares.map((share) => (
                <tr key={share.id}>                  
                  <td>{share.quantity}</td>
                  <td>₹{share.purchasePrice}</td>
                  <td>₹{share.sellPrice}</td>
                  <td>{formatDate(share.purchaseDate)}</td>
                  <td>{formatDate(share.sellDate)}</td>
                  <td className={share.profitOrLoss >= 0 ? 'profit-text' : 'loss-text'}>
                    ₹{share.profitOrLoss.toFixed(2)}
                  </td>
                  <td>
                    <button
                      onClick={() => handleDelete(share.id)}
                      disabled={deleteState.isLoading}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default SoldShares;