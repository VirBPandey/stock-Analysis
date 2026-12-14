import React from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from 'react-router-dom';
import { Login } from '../features/auth';
import { Portfolio } from '../features/portfolio';
import { PortfolioAnalysis } from '../features/portfolio-analysis';
import { StockAnalysis } from '../features/stock-analysis';
import NearTargetShares from '../components/NearTargetShares';
import SoldShares from '../components/SoldShares';
import AppLayout from './AppLayout';
import ProtectedRoute from './ProtectedRoute';

const AppRoutes: React.FC = () => (
  <BrowserRouter>
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/login" element={<Login />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<StockAnalysis />} />
          <Route path="/stocks" element={<StockAnalysis />} />

          <Route element={<ProtectedRoute requiredRole="admin" />}>
            <Route path="/portfolio" element={<Portfolio />} />
            <Route
              path="/portfolio-analysis"
              element={<PortfolioAnalysis />}
            />
            <Route
              path="/near-targets"
              element={<NearTargetShares />}
            />
            <Route path="/sold-shares" element={<SoldShares />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  </BrowserRouter>
);

export default AppRoutes;
