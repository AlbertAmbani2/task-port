    // src/services/mockApi.ts
    interface User {
      id: string;
      username: string;
      role: 'employee' | 'manager' | 'admin';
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

  export const loginUser = async (username: string, password: string) => {
    return new Promise<User>((resolve, reject) => {
      setTimeout(() => {
        if (username === 'admin' && password === 'admin123') {
          resolve({ id: '1', username: 'admin', role: 'admin' });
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
            { id: '2', username: 'john', role: 'employee' },
            { id: '3', username: 'jane', role: 'employee' },
            { id: '4', username: 'bob', role: 'employee' },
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