// src/types/index.ts
export interface User {
    id: string;
    username: string;
    role: 'employee' | 'manager' | 'admin';
    name?: string;
    // Hashed credential only. Plaintext passwords are never stored.
    passwordHash?: string;
    departmentId?: string; // Add departmentId to track which department the user belongs to
  }
  
  export interface Department {
    id: string;
    name: string;
    managerId: string; // The manager who created/manages this department
  }
  
  export interface Task {
    id: string;
    title: string;
    description: string;
    assignedTo: string; // User ID of the employee assigned to the task
    departmentId: string; // Department the task belongs to
    status: 'pending' | 'in-progress' | 'completed';
    dueDate: string;
    createdBy: string; // User ID of the manager who created the task
    assignedBy: string;
  }