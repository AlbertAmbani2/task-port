// src/pages/EmployeeDashboard.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { theme } from '../styles/theme';
import { useAuth } from '../context/AuthContext';
import { getTasks, updateTask } from '../services/mockApi';
import { Task } from '../types';
import { Container, FlexCenter } from '../styles/commonStyles';
//import { Button } from '../components/Button';

const DashboardWrapper = styled.div`
  display: flex;
  min-height: 100vh;
  background-color: ${({ theme }) => theme.colors.background}; // Matches LoginPage
`;

const Sidebar = styled.nav<{ isOpen: boolean }>`
  width: 250px;
  background-color: ${({ theme }) => theme.colors.primary}; // Teal, matches LoginPage
  color: white;
  padding: ${({ theme }) => theme.spacing.large};
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.medium};
  height: 100vh;
  z-index: 1000;
  transition: transform 0.3s ease-in-out;

  position: fixed;
  transform: ${({ isOpen }) => (isOpen ? 'translateX(0)' : 'translateX(-100%)')};

  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) {
    width: 200px;
  }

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
  background-color: ${({ theme }) => theme.colors.primary}; // Teal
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
  background-color: ${({ theme }) => theme.colors.background}; // Matches LoginPage
  margin-left: 250px;

  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) {
    margin-left: 0;
    padding: ${({ theme }) => theme.spacing.medium};
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobile}) {
    padding: ${({ theme }) => theme.spacing.small};
  }
`;

const Title = styled.h2`
  font-size: 2rem;
  color: ${({ theme }) => theme.colors.primary}; // Teal, matches LoginPage
  margin-bottom: ${({ theme }) => theme.spacing.medium};

  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) {
    font-size: 1.6rem;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobile}) {
    font-size: 1.4rem;
  }
`;

const Section = styled.div`
  margin-bottom: ${({ theme }) => theme.spacing.large};
  background: white; // Matches LoginPage form background
  border-radius: 12px;
  padding: ${({ theme }) => theme.spacing.medium};
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);

  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) {
    padding: ${({ theme }) => theme.spacing.small};
  }
`;

const SectionTitle = styled.h3`
  font-size: 1.5rem;
  color: ${({ theme }) => theme.colors.primary};
  margin-bottom: ${({ theme }) => theme.spacing.medium};

  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) {
    font-size: 1.3rem;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobile}) {
    font-size: 1.2rem;
  }
`;

const TaskCard = styled.div`
  background: white;
  padding: ${({ theme }) => theme.spacing.medium};
  color: ${({ theme }) => theme.colors.primary};

  border-radius: 8px;
  margin-bottom: ${({ theme }) => theme.spacing.small};
  display: flex;
  justify-content: space-between;
  align-items: center;
  border: 1px solid ${({ theme }) => theme.colors.muted}; // Matches LoginPage input borders
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 12px rgba(0, 0, 0, 0.1);
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
`;

const Select = styled.select`
  padding: 8px;
  border: 1px solid ${({ theme }) => theme.colors.muted}; 
  border-radius: 5px;
  font-size: 1rem;
  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary}; // Teal, matches LoginPage
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) {
    font-size: 0.9rem;
    padding: 6px;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobile}) {
    font-size: 0.85rem;
    padding: 5px;
  }
`;

const NotificationBanner = styled.div`
  position: fixed;
  top: 20px;
  right: 20px;
  background-color: ${({ theme }) => theme.colors.primary}; // Teal, matches LoginPage
  color: white;
  padding: 12px 20px;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  display: flex;
  align-items: center;
  gap: 10px;
  z-index: 1000;
  max-width: 400px;

  @media (max-width: ${({ theme }) => theme.breakpoints.tablet}) {
    top: 60px;
    right: 10px;
    left: 10px;
    max-width: calc(100% - 20px);
    font-size: 0.9rem;
  }
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  color: white;
  font-size: 1.2rem;
  cursor: pointer;
`;

const EmployeeDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [notifications, setNotifications] = useState<string[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth >= 768);
  const [activeTab, setActiveTab] = useState('tasks');

  useEffect(() => {
    const handleResize = () => {
      setIsSidebarOpen(window.innerWidth >= 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const fetchTasks = async () => {
      const fetchedTasks: Task[] = await getTasks();
      // Filter tasks assigned to the current employee and not completed
      const employeeTasks = fetchedTasks.filter(
        (task) => task.assignedTo === user?.id && task.status !== 'completed'
      );
      setTasks(employeeTasks);
    };
    fetchTasks();
  }, [user]);

  const addNotification = (message: string) => {
    setNotifications((prev) => [...prev, message]);
  };

  const removeNotification = (index: number) => {
    setNotifications((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpdateTaskStatus = async (taskId: string, newStatus: Task['status']) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    const updatedTask = await updateTask(taskId, { ...task, status: newStatus });
    if (newStatus === 'completed') {
      // Remove completed task from the UI
      setTasks(tasks.filter((t) => t.id !== taskId));
      addNotification(`Task "${updatedTask.title}" Task completed successifully`);
    } else {
      setTasks(tasks.map((t) => (t.id === taskId ? updatedTask : t)));
      addNotification(`Task "${updatedTask.title}" updated to "${newStatus}".`);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsSidebarOpen(false);
  }

  return (
    <DashboardWrapper>
      <SidebarToggle onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
        {isSidebarOpen ? '✕' : '☰'}
      </SidebarToggle>

      <Sidebar isOpen={isSidebarOpen}>
        <Title style={{ color: 'white', fontSize: '1.8rem' }}>Employee Portal</Title>
        <SidebarItem
          active={activeTab === 'tasks'}
          onClick={() => {
            setActiveTab('tasks');
            setIsSidebarOpen(false);
          }}
        >
          Tasks
        </SidebarItem>
        <SidebarItem
          active={false}
          onClick={handleLogout }
        >
          Log Out
        </SidebarItem>
      </Sidebar>

      <MainContent>
        <Title>Employee Dashboard</Title>

        {notifications.map((notification, index) => (
          <NotificationBanner key={index}>
            <span>{notification}</span>
            <CloseButton onClick={() => removeNotification(index)}>×</CloseButton>
          </NotificationBanner>
        ))}

        {activeTab === 'tasks' && (
          <Section>
            <SectionTitle>Your Tasks</SectionTitle>
            {tasks.length === 0 ? (
              <p style={{ color: theme.colors.primary }}>
                No tasks assigned to you at the moment.
              </p>
            ) : (
              tasks.map((task) => (
                <TaskCard key={task.id}>
                  <div style={{ flex: 1 }}>
                    <strong>{task.title}</strong> - {task.description}
                    <div>Status: {task.status}</div>
                  </div>
                  <Select
                    value={task.status}
                    onChange={(e) =>
                      handleUpdateTaskStatus(task.id, e.target.value as Task['status'])
                    }
                  >
                    <option value="pending">Pending</option>
                    <option value="in-progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </Select>
                </TaskCard>
              ))
            )}
          </Section>
        )}
      </MainContent>
    </DashboardWrapper>
  );
};

export default EmployeeDashboard;