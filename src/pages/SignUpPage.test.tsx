// src/pages/SignUpPage.test.tsx
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from 'styled-components';
import SignUpPage from './SignUpPage';
import { theme } from '../styles/theme';

vi.mock('../services/mockApi', () => ({
  signupUser: async (username: string, password: string, role: 'employee' | 'admin') => {
    const users = JSON.parse(window.localStorage.getItem('users') || '[]');
    if (users.some((user: any) => user.username === username)) {
      throw new Error('Username already exists');
    }
    const newUser = {
      id: (users.length + 1).toString(),
      username,
      passwordHash: `sha256:${password}`,
      role,
    };
    users.push(newUser);
    window.localStorage.setItem('users', JSON.stringify(users));
    return newUser;
  },
}));

test('allows user to sign up', async () => {
  window.localStorage.setItem('users', JSON.stringify([])); // Clear users for test
  render(
    <ThemeProvider theme={theme}>
      <MemoryRouter>
        <SignUpPage />
      </MemoryRouter>
    </ThemeProvider>
  );

  fireEvent.change(screen.getByPlaceholderText('Username'), { target: { value: 'newuser' } });
  fireEvent.change(screen.getByPlaceholderText('Password'), { target: { value: 'newuser123' } });
  fireEvent.click(screen.getByRole('button', { name: 'Sign Up' }));

  await waitFor(() => {
    const users = JSON.parse(window.localStorage.getItem('users') || '[]');
    expect(users).toHaveLength(1);
    expect(users[0]).toMatchObject({ username: 'newuser', role: 'employee' });
  });
});

test('shows error on duplicate username', async () => {
  window.localStorage.setItem(
    'users',
    JSON.stringify([
      { id: '1', username: 'newuser', passwordHash: 'sha256:pass', role: 'employee' },
    ])
  );
  render(
    <ThemeProvider theme={theme}>
      <MemoryRouter>
        <SignUpPage />
      </MemoryRouter>
    </ThemeProvider>
  );

  fireEvent.change(screen.getByPlaceholderText('Username'), { target: { value: 'newuser' } });
  fireEvent.change(screen.getByPlaceholderText('Password'), { target: { value: 'newuser123' } });
  fireEvent.click(screen.getByRole('button', { name: 'Sign Up' }));

  await waitFor(() => {
    expect(screen.getByText('Username already exists or invalid input')).toBeInTheDocument();
  });
});
