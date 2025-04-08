    // src/services/mockApi.ts
    export interface User {
      id: string;
      username: string;
      role: 'employee' | 'manager' | 'admin';
      password: string;
    }

export const getCompanyInfo = async () => {
    return new Promise<{ title: string; description: string }>((resolve) => {
      setTimeout(() => {
        resolve({
          title: 'Welcome to Task App',
          description:
            'We are a leading organization dedicated to innovation and excellence. Join us to manage your tasks, collaborate with your team, and grow your career.',
        });
      }, 500); // Simulate network delay
    });
  };

  export const signupUser = async (username: string, password: string, role: 'employee' | 'admin') => {
    return new Promise<User>((resolve, reject) => {
      setTimeout(() => {
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        if (users.some((user: User) => user.username === username)) {
          reject(new Error('Username already exists'));
        } else {
          const newUser: User = {
            id: (users.length + 1).toString(),
            username,
            password, // Store password (in a real app, this would be hashed)
            role,
          };
          users.push(newUser);
          localStorage.setItem('users', JSON.stringify(users));
          resolve(newUser);
        }
      }, 500);
    });
  };
  
  export const loginUser = async (username: string, password: string) => {
    return new Promise<User>((resolve, reject) => {
      setTimeout(() => {
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        if (users.length === 0) {
          users = await getUsers(); // This will populate localStorage with default users
        }
        const user = users.find((u: User) => u.username === username && u.password === password);
        if (user) {
          resolve(user);
        } else {
          reject(new Error('Invalid credentials'));
        }
      }, 500);
    });
  };
  
  export const getUsers = async () => {
    return new Promise<User[]>((resolve) => {
      setTimeout(() => {
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        if (users.length === 0) {
          const defaultUsers: User[] = [
            { id: '1', username: 'admin', password: 'admin123', role: 'admin' },
            { id: '2', username: 'john', password: 'john123', role: 'employee' },
            { id: '3', username: 'jane', password: 'jane123', role: 'employee' },
            { id: '4', username: 'bob', password: 'bob123', role: 'employee' },
          ];
          localStorage.setItem('users', JSON.stringify(defaultUsers));
          resolve(defaultUsers);
        } else {
          resolve(users);
        }
      }, 500);
    });
  };
  
  export const updateUserRole = async (userId: string, newRole: 'employee' | 'manager') => {
    return new Promise<User>((resolve) => {
      setTimeout(() => {
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const updatedUsers = users.map((user: User) =>
          user.id === userId ? { ...user, role: newRole } : user
        );
        localStorage.setItem('users', JSON.stringify(updatedUsers));
        resolve(updatedUsers.find((user: User) => user.id === userId));
      }, 500);
    });
  };