import { PortfolioEntry, PortfolioTrigger, PortfolioType } from '../types';
import { api } from './http';

export const portfolioApi = {
  getAll: (portfolioType?: PortfolioType) =>
    api.get<PortfolioEntry[]>('/portfolio', {
      params: portfolioType ? { portfolioType } : undefined,
    }),
  getById: (id: number) => api.get<PortfolioEntry>(`/portfolio/${id}`),
  getNearTarget: () => api.get<PortfolioEntry[]>('/portfolio/near-target'),
  getTriggers: (portfolioType: PortfolioType = 'short_term') =>
    api.get<PortfolioTrigger[]>('/portfolio/triggers', {
      params: { portfolioType },
    }),
  create: (entry: Omit<PortfolioEntry, 'id'>) =>
    api.post<PortfolioEntry>('/portfolio', entry),
  update: (id: number, entry: PortfolioEntry) =>
    api.put(`/portfolio/${id}`, entry),
  updateStockTarget: (
    stockId: number,
    targetPrice: number,
    targetDate: string,
    portfolioType: PortfolioType
  ) =>
    api.put(`/portfolio/stock/${stockId}/target`, {
      targetPrice,
      targetDate,
      portfolioType,
    }),
  delete: (id: number) => api.delete(`/portfolio/${id}`),
};
