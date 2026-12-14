import { Stock } from '../types';
import { api } from './http';

export const stocksApi = {
  getAll: () => api.get<Stock[]>('/stocks'),
  getById: (id: number) => api.get<Stock>(`/stocks/${id}`),
  create: (stock: Omit<Stock, 'id'>) => api.post<Stock>('/stocks', stock),
  update: (id: number, stock: Stock) => api.put(`/stocks/${id}`, stock),
  delete: (id: number) => api.delete(`/stocks/${id}`),
};
