import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';

const Login: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');

    try {
      const user = await login(username, password);
      navigate(user.role === 'admin' ? '/portfolio' : '/stocks');
    } catch (loginError) {
      const responseData = (loginError as {
        response?: {
          data?: {
            error_description?: string;
            message?: string;
          };
        };
      }).response?.data;

      setError(
        responseData?.error_description ||
          responseData?.message ||
          'Login failed'
      );
    }
  };

  return (
    <div className="login-container">
      <h2>Mock Entra Login</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <label>Username:</label>
          <input
            type="text"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            required
          />
        </div>
        <div>
          <label>Password:</label>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </div>
        {error && <p style={{ color: 'red' }}>{error}</p>}
        <button type="submit">Login</button>
      </form>
      <p>
        Mock Entra demo users: user/password (role: user), admin/admin
        (role: admin)
      </p>
    </div>
  );
};

export default Login;
