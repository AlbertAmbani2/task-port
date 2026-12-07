// src/services/mockApi.ts
import { User, Department, Task } from '../types';

// Re-export User, Department, and Task for other modules to use
export type { User, Department, Task };

const USERS_KEY = 'users';
const TASKS_KEY = 'tasks';
const DEPARTMENTS_KEY = 'departments';
const USER_ROLES_KEY = 'jsonplaceholder_user_roles';
const JSONPLACEHOLDER_FETCHED_KEY = 'jsonplaceholder_fetched';

const HASH_PREFIX = 'sha256:';

const safeParse = <T,>(value: string | null, fallback: T): T => {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
};

// Passwords are never persisted in clear text. SHA-256 is a defensive,
// best-effort measure for this client-only demo; a real backend must use
// a password hashing algorithm such as Argon2/bcrypt.
export const hashPassword = async (password: string): Promise<string> => {
  const data = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest('SHA-256', data);
  const hex = Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
  return `${HASH_PREFIX}${hex}`;
};

const withoutPasswordHash = (user: User): User => {
  const { passwordHash, ...safeUser } = user;
  return safeUser as User;
};

// Reads users from storage and migrates any legacy plaintext passwords to hashes.
const getStoredUsers = async (): Promise<User[]> => {
  const raw = safeParse<any[]>(localStorage.getItem(USERS_KEY), []);
  let migrated = false;

  const users = await Promise.all(
    raw.map(async (stored) => {
      if (stored?.password && !stored.passwordHash) {
        migrated = true;
        const { password, ...rest } = stored;
        return { ...rest, passwordHash: await hashPassword(String(password)) } as User;
      }
      return stored as User;
    })
  );

  if (migrated) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  return users;
};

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

export const signupUser = async (
  _username: string,
  _password: string,
  _role: 'employee' | 'admin'
) => {
  // Disable signups to maintain consistency with JSONPlaceholder users
  throw new Error('Signups are currently disabled to maintain consistency with JSONPlaceholder users.');
};

// The first admin is provisioned from the environment so no credentials are
// hard-coded in the repository. Set VITE_ADMIN_USERNAME / VITE_ADMIN_PASSWORD.
const buildAdminUser = async (): Promise<User | null> => {
  const username = import.meta.env.VITE_ADMIN_USERNAME;
  const password = import.meta.env.VITE_ADMIN_PASSWORD;
  if (!username || !password) return null;

  return {
    id: '1',
    username,
    passwordHash: await hashPassword(password),
    role: 'admin',
  };
};

export const loginUser = async (username: string, password: string) => {
  let users = await getStoredUsers();
  if (users.length === 0) {
    users = await getUsers();
  }

  const passwordHash = await hashPassword(password);
  const user = users.find((u) => u.username === username && u.passwordHash === passwordHash);
  if (user) {
    return withoutPasswordHash(user);
  }

  throw new Error('Invalid credentials');
};

// Fetch users from JSONPlaceholder and ensure only admin and JSONPlaceholder users are stored
export const getUsers = async () => {
  let users = await getStoredUsers();
  const jsonPlaceholderFetched = localStorage.getItem(JSONPLACEHOLDER_FETCHED_KEY);

  // If JSONPlaceholder users haven't been fetched, fetch and merge them
  if (!jsonPlaceholderFetched) {
    try {
      const response = await fetch('https://jsonplaceholder.typicode.com/users', {
        signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) throw new Error('Failed to fetch users');

      const jsonUsers = await response.json();

      // Retrieve stored roles from localStorage
      const storedRoles = safeParse<{ [key: string]: 'employee' | 'manager' }>(
        localStorage.getItem(USER_ROLES_KEY),
        {}
      );

      const existingUsersMap = new Map(users.map((u: User) => [u.id, u]));
      const adminUser = await buildAdminUser();

      // Map JSONPlaceholder users to our User type
      const mappedUsers: User[] = await Promise.all(
        jsonUsers.map(async (user: any) => {
          const id = user.id.toString();
          const existingUser = existingUsersMap.get(id);
          const demoSecret = user.address?.zipcode ?? crypto.randomUUID();

          return {
            id,
            username: user.username,
            // Demo accounts use the public postcode as their credential, but it is
            // still stored as a hash rather than in clear text.
            passwordHash: existingUser?.passwordHash ?? (await hashPassword(String(demoSecret))),
            role: storedRoles[id] || 'employee',
            departmentId: existingUser?.departmentId,
          };
        })
      );

      // Combine the provisioned admin user with fetched users
      users = adminUser ? [adminUser, ...mappedUsers] : mappedUsers;
      localStorage.setItem(USERS_KEY, JSON.stringify(users));

      // Mark JSONPlaceholder users as fetched
      localStorage.setItem(JSONPLACEHOLDER_FETCHED_KEY, 'true');
    } catch (error) {
      console.error('Error fetching users from JSONPlaceholder:', error);
      // Fallback to the provisioned admin user if the API fails
      const adminUser = await buildAdminUser();
      if (adminUser && !users.some((u: User) => u.id === adminUser.id)) {
        users = [adminUser, ...users];
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
      }
      localStorage.setItem(JSONPLACEHOLDER_FETCHED_KEY, 'true');
    }
  }

  return users;
};

// Update user role and persist it for JSONPlaceholder users
export const updateUserRole = async (userId: string, newRole: 'employee' | 'manager') => {
  const users = await getStoredUsers();
  const updatedUsers = users.map((user: User) =>
    user.id === userId ? { ...user, role: newRole } : user
  );
  localStorage.setItem(USERS_KEY, JSON.stringify(updatedUsers));

  // Persist the role so it is restored the next time users are fetched.
  const storedRoles = safeParse<{ [key: string]: 'employee' | 'manager' }>(
    localStorage.getItem(USER_ROLES_KEY),
    {}
  );
  storedRoles[userId] = newRole;
  localStorage.setItem(USER_ROLES_KEY, JSON.stringify(storedRoles));

  const updatedUser = updatedUsers.find((user: User) => user.id === userId);
  if (!updatedUser) throw new Error('User not found');
  return updatedUser;
};

// New functions for departments and tasks
export const createDepartment = async (name: string, managerId: string) => {
  const departments = safeParse<Department[]>(localStorage.getItem(DEPARTMENTS_KEY), []);
  const newDepartment: Department = {
    id: crypto.randomUUID(),
    name,
    managerId,
  };
  departments.push(newDepartment);
  localStorage.setItem(DEPARTMENTS_KEY, JSON.stringify(departments));
  return newDepartment;
};

export const getDepartments = async () => {
  return safeParse<Department[]>(localStorage.getItem(DEPARTMENTS_KEY), []);
};

export const assignUserToDepartment = async (userId: string, departmentId: string) => {
  const users = await getStoredUsers();
  const updatedUsers = users.map((user: User) =>
    user.id === userId ? { ...user, departmentId } : user
  );
  localStorage.setItem(USERS_KEY, JSON.stringify(updatedUsers));
  const updatedUser = updatedUsers.find((user: User) => user.id === userId);
  if (!updatedUser) throw new Error('User not found');
  return updatedUser;
};

export const removeUserFromDepartment = async (userId: string) => {
  const users = await getStoredUsers();
  const updatedUsers = users.map((user: User) =>
    user.id === userId ? { ...user, departmentId: undefined } : user
  );
  localStorage.setItem(USERS_KEY, JSON.stringify(updatedUsers));
  const updatedUser = updatedUsers.find((user: User) => user.id === userId);
  if (!updatedUser) throw new Error('User not found');
  return updatedUser;
};

export const removeUserFromOrganization = async (userId: string) => {
  const users = await getStoredUsers();
  const updatedUsers = users.filter((user: User) => user.id !== userId);
  localStorage.setItem(USERS_KEY, JSON.stringify(updatedUsers));

  // Also remove tasks assigned to this user
  const tasks = safeParse<Task[]>(localStorage.getItem(TASKS_KEY), []);
  const updatedTasks = tasks.filter((task: Task) => task.assignedTo !== userId);
  localStorage.setItem(TASKS_KEY, JSON.stringify(updatedTasks));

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
  const tasks = safeParse<Task[]>(localStorage.getItem(TASKS_KEY), []);
  const newTask: Task = {
    id: crypto.randomUUID(),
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
  localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
  return newTask;
};

export const seedTasks = async () => {
  const tasks = safeParse<Task[]>(localStorage.getItem(TASKS_KEY), []);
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
    localStorage.setItem(TASKS_KEY, JSON.stringify(defaultTasks));
    return defaultTasks;
  }
  return tasks;
};

export const getTasks = async () => {
  let tasks = safeParse<Task[]>(localStorage.getItem(TASKS_KEY), []);
  if (tasks.length === 0) {
    tasks = await seedTasks();
  }
  return tasks as Task[];
};

export const updateTask = async (taskId: string, updates: Partial<Task>) => {
  const tasks = safeParse<Task[]>(localStorage.getItem(TASKS_KEY), []);
  const updatedTasks = tasks.map((task: Task) =>
    task.id === taskId ? { ...task, ...updates } : task
  );
  localStorage.setItem(TASKS_KEY, JSON.stringify(updatedTasks));
  const updatedTask = updatedTasks.find((task: Task) => task.id === taskId);
  if (!updatedTask) throw new Error('Task not found');
  return updatedTask;
};

export const deleteTask = async (taskId: string) => {
  const tasks = safeParse<Task[]>(localStorage.getItem(TASKS_KEY), []);
  const updatedTasks = tasks.filter((task: Task) => task.id !== taskId);
  localStorage.setItem(TASKS_KEY, JSON.stringify(updatedTasks));
  return updatedTasks;
};
