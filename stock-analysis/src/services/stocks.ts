import { Stock } from '../types';
import { api } from './http';

export const stocksApi = {
  getAll: () => api.get<Stock[]>('/stocks'),
  getById: (id: number) => api.get<Stock>(`/stocks/${id}`),
  create: (stock: Omit<Stock, 'id'>) => api.post<Stock>('/stocks', stock),
  update: (id: number, stock: Stock) => api.put(`/stocks/${id}`, stock),
  updateCurrentPrice: (id: number, currentPrice: number) =>
    api.patch(`/stocks/${id}/current-price`, { currentPrice }),
  delete: (id: number) => api.delete(`/stocks/${id}`),
};
