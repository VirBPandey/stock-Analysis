import { ProfitLossReport, SoldShare } from '../types';
import { api } from './http';

export const soldSharesApi = {
  getAll: () => api.get<SoldShare[]>('/soldshares'),
  getById: (id: number) => api.get<SoldShare>(`/soldshares/${id}`),
  getProfitLossReport: () =>
    api.get<ProfitLossReport>('/soldshares/profit-loss'),
  create: (share: Omit<SoldShare, 'id' | 'profitOrLoss'>) =>
    api.post<SoldShare>('/soldshares', share),
  update: (id: number, share: SoldShare) =>
    api.put(`/soldshares/${id}`, share),
  delete: (id: number) => api.delete(`/soldshares/${id}`),
};
