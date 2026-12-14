import React from 'react';
import AppRoutes from './app/AppRoutes';
import { AuthProvider } from './features/auth';
import './App.css';

const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
};

export default App;
