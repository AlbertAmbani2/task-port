// src/services/mockApi.ts
import { User, Department, Task } from '../types';

// Re-export User, Department, and Task for other modules to use
export type { User, Department, Task };

export const getCompanyInfo = async () => {
  return new Promise<{ title: string; description: string }>((resolve) => {
    setTimeout(() => {
      resolve({
        title: 'Welcome to Task App',
        description:
          'We are a leading organization dedicated to innovation and excellence. Join us to manage your tasks, collaborate with your team, and grow your career.',
      });
    }, 500);
  });
};

export const signupUser = async (username: string, password: string, role: 'employee' | 'admin') => {
  let users = JSON.parse(localStorage.getItem('users') || '[]');
  if (users.some((user: User) => user.username === username)) {
    throw new Error('Username already exists');
  }
  const newUser: User = {
    id: (users.length + 1).toString(),
    username,
    password,
    role,
  };
  users.push(newUser);
  localStorage.setItem('users', JSON.stringify(users));
  return newUser;
};

export const loginUser = async (username: string, password: string) => {
  let users = JSON.parse(localStorage.getItem('users') || '[]');
  if (users.length === 0) {
    users = await getUsers();
  }
  const user = users.find((u: User) => u.username === username && u.password === password);
  if (user) {
    return user;
  }
  throw new Error('Invalid credentials');
};

export const getUsers = async () => {
  let users = JSON.parse(localStorage.getItem('users') || '[]');
  if (users.length === 0) {
    const defaultUsers: User[] = [
      { id: '1', username: 'admin', password: 'admin123', role: 'admin' },
      { id: '2', username: 'john', password: 'john123', role: 'employee' },
      { id: '3', username: 'jane', password: 'jane123', role: 'employee' },
      { id: '4', username: 'bob', password: 'bob123', role: 'employee' },
    ];
    localStorage.setItem('users', JSON.stringify(defaultUsers));
    return defaultUsers;
  }
  return users;
};

export const updateUserRole = async (userId: string, newRole: 'employee' | 'manager') => {
  const users = JSON.parse(localStorage.getItem('users') || '[]');
  const updatedUsers = users.map((user: User) =>
    user.id === userId ? { ...user, role: newRole } : user
  );
  localStorage.setItem('users', JSON.stringify(updatedUsers));
  return updatedUsers.find((user: User) => user.id === userId);
};

// New functions for departments and tasks
export const createDepartment = async (name: string, managerId: string) => {
  const departments = JSON.parse(localStorage.getItem('departments') || '[]');
  const newDepartment: Department = {
    id: (departments.length + 1).toString(),
    name,
    managerId,
  };
  departments.push(newDepartment);
  localStorage.setItem('departments', JSON.stringify(departments));
  return newDepartment;
};

export const getDepartments = async () => {
  return JSON.parse(localStorage.getItem('departments') || '[]') as Department[];
};

export const assignUserToDepartment = async (userId: string, departmentId: string) => {
  const users = JSON.parse(localStorage.getItem('users') || '[]');
  const updatedUsers = users.map((user: User) =>
    user.id === userId ? { ...user, departmentId } : user
  );
  localStorage.setItem('users', JSON.stringify(updatedUsers));
  return updatedUsers.find((user: User) => user.id === userId);
};

export const removeUserFromDepartment = async (userId: string) => {
  const users = JSON.parse(localStorage.getItem('users') || '[]');
  const updatedUsers = users.map((user: User) =>
    user.id === userId ? { ...user, departmentId: undefined } : user
  );
  localStorage.setItem('users', JSON.stringify(updatedUsers));
  return updatedUsers.find((user: User) => user.id === userId);
};

export const removeUserFromOrganization = async (userId: string) => {
  const users = JSON.parse(localStorage.getItem('users') || '[]');
  const updatedUsers = users.filter((user: User) => user.id !== userId);
  localStorage.setItem('users', JSON.stringify(updatedUsers));
  // Also remove tasks assigned to this user
  const tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
  const updatedTasks = tasks.filter((task: Task) => task.assignedTo !== userId);
  localStorage.setItem('tasks', JSON.stringify(updatedTasks));
  return updatedUsers;
};

export const createTask = async (
  title: string,
  description: string,
  assignedTo: string,
  departmentId: string,
  createdBy: string,
  dueDate: string = new Date().toISOString(), // Default to current date if not provided
  assignedBy: string = createdBy
) => {
  const tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
  const newTask: Task = {
    id: (tasks.length + 1).toString(),
    title,
    description,
    assignedTo,
    departmentId,
    status: 'pending',
    createdBy,
    dueDate,
    assignedBy,
  };
  tasks.push(newTask);
  localStorage.setItem('tasks', JSON.stringify(tasks));
  return newTask;
};

export const seedTasks = async () => {
  const tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
  if (tasks.length === 0) {
    const defaultTasks: Task[] = [
      {
        id: '1',
        title: 'Complete Project Proposal',
        description: 'Draft the initial project proposal for the new client.',
        assignedTo: '2', // john
        departmentId: '1',
        status: 'pending',
        createdBy: '1', // admin
        dueDate: '2025-04-28T00:00:00Z', // Past due
        assignedBy: '1',
      },
      {
        id: '2',
        title: 'Review Codebase',
        description: 'Perform a code review for the recent changes.',
        assignedTo: '3', // jane
        departmentId: '1',
        status: 'in-progress',
        createdBy: '1',
        dueDate: new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString(), // Due in 12 hours
        assignedBy: '1',
      },
      {
        id: '3',
        title: 'Update Documentation',
        description: 'Update the project documentation with recent changes.',
        assignedTo: '3', // jane
        departmentId: '1',
        status: 'completed',
        createdBy: '1',
        dueDate: '2025-05-01T00:00:00Z',
        assignedBy: '1',
      },
    ];
    localStorage.setItem('tasks', JSON.stringify(defaultTasks));
    return defaultTasks;
  }
  return tasks;
}

export const getTasks = async () => {
  let tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
  if (tasks.length === 0) {
    tasks = await seedTasks();
  }
  return tasks as Task[];
};

export const updateTask = async (taskId: string, updates: Partial<Task>) => {
  const tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
  const updatedTasks = tasks.map((task: Task) =>
    task.id === taskId ? { ...task, ...updates } : task
  );
  localStorage.setItem('tasks', JSON.stringify(updatedTasks));
  return updatedTasks.find((task: Task) => task.id === taskId);
};

export const deleteTask = async (taskId: string) => {
  const tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
  const updatedTasks = tasks.filter((task: Task) => task.id !== taskId);
  localStorage.setItem('tasks', JSON.stringify(updatedTasks));
  return updatedTasks;
};