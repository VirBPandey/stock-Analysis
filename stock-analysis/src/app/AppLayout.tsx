import React from 'react';
import { Link, Outlet } from 'react-router-dom';
import { useAuth } from '../features/auth';

const AppLayout: React.FC = () => {
  const { isAuthenticated, logout, user, isAdmin } = useAuth();

  return (
    <div className="App">
      <header className="App-header">
        <h1>Stock Analysis Dashboard</h1>
        <nav>
          <ul>
            {isAuthenticated ? (
              <>
                <li>
                  <Link to="/stocks">Stock Analysis</Link>
                </li>
                {isAdmin && (
                  <>
                    <li>
                      <Link to="/portfolio">My Portfolio</Link>
                    </li>
                    <li>
                      <Link to="/portfolio-analysis">Portfolio Analysis</Link>
                    </li>
                    <li>
                      <Link to="/near-targets">Near Target Dates</Link>
                    </li>
                    <li>
                      <Link to="/sold-shares">Sold Shares</Link>
                    </li>
                  </>
                )}
                <li>
                  <button onClick={logout}>Logout</button>
                </li>
                <li>
                  Welcome, {user?.username} ({user?.role})
                </li>
              </>
            ) : (
              <li>
                <Link to="/login">Login</Link>
              </li>
            )}
          </ul>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  );
};

export default AppLayout;
