import React from 'react';
import { render, screen } from '@testing-library/react';
import App from './App';

test('renders the landing page', async () => {
  render(<App />);
  expect(await screen.findByText(/Welcome to Task App/i)).toBeInTheDocument();
});
