import React, { useEffect, useState } from 'react';
import {
  getBusinessApiErrorMessage,
  useUpdateCurrentPriceMutation,
} from '../services/businessApi';
import { Stock } from '../types';

interface CurrentPriceModalProps {
  stock: Stock | null;
  onClose: () => void;
  onSaved: () => void;
}

const CurrentPriceModal: React.FC<CurrentPriceModalProps> = ({
  stock,
  onClose,
  onSaved,
}) => {
  const [currentPrice, setCurrentPrice] = useState('');
  const [updateCurrentPrice, { isLoading: loading }] = useUpdateCurrentPriceMutation();

  useEffect(() => {
    setCurrentPrice(
      stock?.currentPrice ? stock.currentPrice.toString() : ''
    );
  }, [stock]);

  if (!stock) {
    return null;
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const price = parseFloat(currentPrice);

    if (!price || price <= 0) {
      alert('Enter a valid current price.');
      return;
    }

    try {
      await updateCurrentPrice({ id: stock.id, currentPrice: price }).unwrap();
      onSaved();
    } catch (error) {
      console.error('Error updating current price:', error);
      alert(getBusinessApiErrorMessage(error, 'Unable to update the current price.'));
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-header">
          <h3>Update Latest Price</h3>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            disabled={loading}
          >
            ×
          </button>
        </div>
        <form onSubmit={handleSubmit} className="stock-form">
          <div className="form-group">
            <label htmlFor="latest-price">{stock.name} current price *</label>
            <input
              id="latest-price"
              type="number"
              min="0.01"
              step="0.01"
              value={currentPrice}
              onChange={(event) => setCurrentPrice(event.target.value)}
              required
              disabled={loading}
            />
          </div>
          <div className="form-actions">
            <button type="submit" disabled={loading}>
              {loading ? 'Saving...' : 'Update Price'}
            </button>
            <button type="button" onClick={onClose} disabled={loading}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CurrentPriceModal;
