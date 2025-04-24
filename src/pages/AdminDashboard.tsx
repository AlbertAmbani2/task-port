// src/pages/AdminDashboard.tsx
import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { useAuth } from '../context/AuthContext';
import { getUsers, updateUserRole, User } from '../services/mockApi';
import { Container, FlexCenter } from '../styles/commonStyles';
import { Button } from '../components/Button';

const DashboardWrapper = styled.div`
  display: flex;
  min-height: 100vh;
  background-color: ${({ theme }) => theme.colors.background};
`;

const Sidebar = styled.nav<{ isOpen: boolean }>`
  width: 250px;
  background-color: ${({ theme }) => theme.colors.primary};
  color: white;
  padding: ${({ theme }) => theme.spacing.large};
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.medium};
  height: 100vh;
  z-index: 1000;
  transition: transform 0.3s ease-in-out;

  /* Mobile: Hidden by default, toggleable */
  position: fixed;
  transform: ${({ isOpen }) => (isOpen ? 'translateX(0)' : 'translateX(-100%)')};

  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) {
    width: 200px;
  }

  /* Desktop: Always visible, full height */
  @media (min-width: ${({ theme }) => theme.breakpoints.tablet}) {
    position: sticky;
    top: 0;
    transform: translateX(0);
    align-self: start;
  }
`;

const SidebarToggle = styled.button`
  display: none;
  position: fixed;
  top: 16px;
  left: 16px;
  z-index: 1100;
  background-color: ${({ theme }) => theme.colors.primary};
  color: white;
  border: none;
  padding: 8px 12px;
  border-radius: 8px;
  cursor: pointer;

  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) {
    display: block;
  }
`;

const SidebarItem = styled.div<{ active: boolean }>`
  padding: 12px 16px;
  border-radius: 8px;
  cursor: pointer;
  background-color: ${({ active, theme }) =>
    active ? 'rgba(255, 255, 255, 0.2)' : 'transparent'};
  transition: background-color 0.3s ease;
  &:hover {
    background-color: rgba(255, 255, 255, 0.1);
  }
`;

const MainContent = styled(Container)`
  flex: 1;
  padding: ${({ theme }) => theme.spacing.large};
  background-color: ${({ theme }) => theme.colors.backgroundLight};
  margin-left: 250px;

  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) {
    margin-left: 0;
    padding: ${({ theme }) => theme.spacing.medium};
  }
`;

const Title = styled.h2`
  font-size: 2rem;
  color: ${({ theme }) => theme.colors.primary};
  margin-bottom: ${({ theme }) => theme.spacing.medium};

  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) {
    font-size: 1.6rem;
  }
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

  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
`;

const UserInfo = styled.div`
  font-size: 1rem;
  color: ${({ theme }) => theme.colors.primary};
`;

const AdminDashboard: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const { user, logout } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth >= 768);
  const [activeTab, setActiveTab] = useState('users'); // Add state for active tab

  useEffect(() => {
    const handleResize = () => {
      setIsSidebarOpen(window.innerWidth >= 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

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
      {/* Sidebar Toggle for Mobile */}
      <SidebarToggle onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
        {isSidebarOpen ? '✕' : '☰'}
      </SidebarToggle>

      {/* Sidebar Navigation */}
      <Sidebar isOpen={isSidebarOpen}>
        <Title style={{ color: 'white', fontSize: '1.8rem' }}>Admin Portal</Title>
        <SidebarItem
          active={activeTab === 'users'}
          onClick={() => {
            setActiveTab('users');
            setIsSidebarOpen(false);
          }}
        >
          Users
        </SidebarItem>
        <SidebarItem
          active={false}
          onClick={() => {
            logout();
            setIsSidebarOpen(false);
          }}
        >
          Log Out
        </SidebarItem>
      </Sidebar>

      {/* Main Content */}
      <MainContent>
        <Title>Admin Dashboard</Title>
        {activeTab === 'users' && (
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
        )}
      </MainContent>
    </DashboardWrapper>
  );
};

export default AdminDashboard;