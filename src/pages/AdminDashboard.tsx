// src/pages/AdminDashboard.tsx
import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { useAuth } from '../context/AuthContext';
import { getUsers, updateUserRole, User } from '../services/mockApi';
import { Container, FlexCenter } from '../styles/commonStyles';
import { Button } from '../components/Button';

const DashboardWrapper = styled(FlexCenter)`
  flex-direction: column;
  min-height: 100vh;
  background-color: ${({ theme }) => theme.colors.background};
  text-align: center;
`;

const Title = styled.h2`
  font-size: ${({ theme }) => theme.typography.title.fontSize};
  color: ${({ theme }) => theme.colors.primary};
  margin-bottom: ${({ theme }) => theme.spacing.medium};
`;

const UserList = styled.div`
  width: 100%;
  max-width: 800px;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.medium};
`;

const UserCard = styled.div`
  background: white;
  padding: ${({ theme }) => theme.spacing.medium};
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const UserInfo = styled.div`
  font-size: 1rem;
  color: ${({ theme }) => theme.colors.text};
`;

const LogoutButton = styled(Button)`
  margin-top: ${({ theme }) => theme.spacing.large};
`;

const AdminDashboard: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const { user, logout } = useAuth();

  useEffect(() => {
    const fetchUsers = async () => {
      const fetchedUsers = await getUsers();
      setUsers(fetchedUsers);
    };
    fetchUsers();
  }, []);

  const handleRoleChange = async (userId: string, currentRole: string) => {
    const newRole = currentRole === 'employee' ? 'manager' : 'employee';
    const updatedUser = await updateUserRole(userId, newRole);
    setUsers(users.map((u) => (u.id === userId ? updatedUser : u)));
  };

  return (
    <DashboardWrapper>
      <Container>
        <Title>Admin Dashboard</Title>
        <UserList>
          {users.map((u) => (
            <UserCard key={u.id}>
              <UserInfo>
                {u.username} - {u.role}
              </UserInfo>
              {u.id !== user?.id && (
                <Button
                  as="button"
                  onClick={() => handleRoleChange(u.id, u.role)}
                >
                  {u.role === 'employee' ? 'Make Manager' : 'Remove Manager'}
                </Button>
              )}
            </UserCard>
          ))}
        </UserList>
        <LogoutButton as="button" onClick={logout}>
          Log Out
        </LogoutButton>
      </Container>
    </DashboardWrapper>
  );
};

export default AdminDashboard;