import React from 'react';
import { render, screen } from '@testing-library/react';
import App from './App';

jest.mock('axios', () => ({
  __esModule: true,
  default: {
    create: () => ({
      interceptors: {
        request: {
          use: jest.fn(),
        },
      },
      get: jest.fn(),
      post: jest.fn(),
      put: jest.fn(),
      delete: jest.fn(),
    }),
  },
}));

test('renders stock analysis dashboard', () => {
  render(<App />);
  const linkElement = screen.getByText(/Stock Analysis Dashboard/i);
  expect(linkElement).toBeInTheDocument();
});
