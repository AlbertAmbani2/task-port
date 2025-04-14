// src/pages/LoginPage.tsx
import React, { useState } from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Container, FlexCenter } from '../styles/commonStyles';
import { Button } from '../components/Button';

const LoginWrapper = styled(FlexCenter)`
  min-height: 100vh;
  background-color: ${({ theme }) => theme.colors.background};
  width:100vw;
  margin:0 16rem;
  padding:0;
`;

const LoginForm = styled.form`
  background: white;
  padding: ${({ theme }) => theme.spacing.medium};
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  width: 100%;
  max-width: 400px;
  display:flex;
  flex-direction: column;
  align-items: center;
`;

const Title = styled.h2`
  font-size: ${({ theme }) => theme.typography.title.fontSize};
  color: ${({ theme }) => theme.colors.primary};
  margin-bottom: ${({ theme }) => theme.spacing.medium};
`;

const Input = styled.input`
  width: 100%;
  padding: 10px;
  margin-bottom: ${({ theme }) => theme.spacing.small};
  border: 1px solid ${({ theme }) => theme.colors.muted};
  border-radius: 5px;
  font-size: 1rem;
`;

const ErrorMessage = styled.p`
  color: red;
  font-size: 0.9rem;
  margin-bottom: ${({ theme }) => theme.spacing.small};
`;

const LoginPage: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const loggedInUser = await login(username, password);
      if (loggedInUser.role === 'admin') {
      navigate('/admin');
    } else if (loggedInUser.role === 'manager') {
      navigate('/manager');
    } else {
      navigate('/'); // Redirect employees to landing page for now
    }
  }   catch (err) {
      setError('Invalid username or password');
    }
  };

  return (
    <LoginWrapper>
      <Container>
        <LoginForm onSubmit={handleSubmit}>
          <Title>Login</Title>
          {error && <ErrorMessage>{error}</ErrorMessage>}
          <Input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
          <Input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <Button as="button" type="submit">
            Log In    
          </Button>
        </LoginForm>
      </Container>
    </LoginWrapper>
  );
};

export default LoginPage;