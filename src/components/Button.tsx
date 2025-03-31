    // src/components/Button.tsx
import styled from 'styled-components';
import { Link } from 'react-router-dom';

export const Button = styled(Link)`
  padding: 10px 20px;
  background-color: ${({ theme }) => theme.colors.primary};
  color: white;
  text-decoration: none;
  border-radius: 5px;
  font-size: 1rem;
  transition: background-color 0.3s;
  width: 100%;
  text-align: center;

  @media (min-width: ${({ theme }) => theme.breakpoints.tablet}) {
    width: auto;
    padding: 12px 24px;
  }

  &:hover {
    background-color: ${({ theme }) => theme.colors.primaryHover};
  }
`;