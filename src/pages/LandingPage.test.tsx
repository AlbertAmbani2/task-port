// src/pages/LandingPage.test.tsx
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from 'styled-components';
import LandingPage from './LandingPage';
import { theme } from '../styles/theme';

vi.mock('../services/mockApi', () => ({
  getCompanyInfo: async () => ({
    title: 'Test Company',
    description: 'Test Description',
  }),
}));

test('renders company info and buttons', async () => {
  render(
    <ThemeProvider theme={theme}>
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>
    </ThemeProvider>
  );

  // Check for loading state
  expect(screen.getByText('Loading...')).toBeInTheDocument();

  // Wait for company info to load
  await waitFor(() => {
    expect(screen.getByText('Test Company')).toBeInTheDocument();
    expect(screen.getByText('Test Description')).toBeInTheDocument();
  });

  // Check for buttons
  expect(screen.getByText('Sign Up')).toHaveAttribute('href', '/signup');
  expect(screen.getByText('Log In')).toHaveAttribute('href', '/login');
});