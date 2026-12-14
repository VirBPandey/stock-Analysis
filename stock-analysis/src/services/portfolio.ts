import { PortfolioEntry } from '../types';
import { api } from './http';

export const portfolioApi = {
  getAll: () => api.get<PortfolioEntry[]>('/portfolio'),
  getById: (id: number) => api.get<PortfolioEntry>(`/portfolio/${id}`),
  getNearTarget: () => api.get<PortfolioEntry[]>('/portfolio/near-target'),
  create: (entry: Omit<PortfolioEntry, 'id'>) =>
    api.post<PortfolioEntry>('/portfolio', entry),
  update: (id: number, entry: PortfolioEntry) =>
    api.put(`/portfolio/${id}`, entry),
  updateStockTarget: (
    stockId: number,
    targetPrice: number,
    targetDate: string
  ) =>
    api.put(`/portfolio/stock/${stockId}/target`, {
      targetPrice,
      targetDate,
    }),
  delete: (id: number) => api.delete(`/portfolio/${id}`),
};
