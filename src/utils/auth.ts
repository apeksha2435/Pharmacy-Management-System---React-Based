import { User } from '../types';

const CURRENT_USER_KEY = 'pharmacy_current_user';
const USERS_KEY = 'pharmacy_users';

// Default admin user
const defaultAdmin: User = {
  id: 'admin-1',
  username: 'admin',
  email: 'admin@pharmacy.com',
  password: 'admin123', // In production, this should be hashed
  role: 'admin',
  fullName: 'System Administrator',
  phone: '+1-555-0100',
  isActive: true,
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
};

// Sample users for demonstration
const sampleUsers: User[] = [
  defaultAdmin,
  {
    id: 'pharmacist-1',
    username: 'pharmacist1',
    email: 'pharmacist@pharmacy.com',
    password: 'pharma123',
    role: 'pharmacist',
    fullName: 'Dr. Sarah Wilson',
    phone: '+1-555-0101',
    licenseNumber: 'PH-2024-001',
    isActive: true,
    createdAt: '2024-01-02T00:00:00Z',
    updatedAt: '2024-01-02T00:00:00Z',
  },
  {
    id: 'doctor-1',
    username: 'doctor1',
    email: 'doctor@hospital.com',
    password: 'doctor123',
    role: 'doctor',
    fullName: 'Dr. Michael Johnson',
    phone: '+1-555-0102',
    licenseNumber: 'MD-2024-001',
    isActive: true,
    createdAt: '2024-01-03T00:00:00Z',
    updatedAt: '2024-01-03T00:00:00Z',
  },
  {
    id: 'customer-1',
    username: 'customer1',
    email: 'customer@email.com',
    password: 'customer123',
    role: 'customer',
    fullName: 'John Smith',
    phone: '+1-555-0103',
    isActive: true,
    createdAt: '2024-01-04T00:00:00Z',
    updatedAt: '2024-01-04T00:00:00Z',
  },
];

export class AuthService {
  static initializeUsers(): void {
    const existingUsers = this.getAllUsers();
    if (existingUsers.length === 0) {
      localStorage.setItem(USERS_KEY, JSON.stringify(sampleUsers));
    }
  }

  static getAllUsers(): User[] {
    try {
      const users = localStorage.getItem(USERS_KEY);
      return users ? JSON.parse(users) : [];
    } catch (error) {
      console.error('Error reading users:', error);
      return [];
    }
  }

  static saveUsers(users: User[]): void {
    try {
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
    } catch (error) {
      console.error('Error saving users:', error);
    }
  }

  static login(username: string, password: string): User | null {
    const users = this.getAllUsers();
    const user = users.find(u => 
      (u.username === username || u.email === username) && 
      u.password === password && 
      u.isActive
    );
    
    if (user) {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
      return user;
    }
    return null;
  }

  static logout(): void {
    localStorage.removeItem(CURRENT_USER_KEY);
  }

  static getCurrentUser(): User | null {
    try {
      const user = localStorage.getItem(CURRENT_USER_KEY);
      return user ? JSON.parse(user) : null;
    } catch (error) {
      console.error('Error reading current user:', error);
      return null;
    }
  }

  static isAuthenticated(): boolean {
    return this.getCurrentUser() !== null;
  }

  static hasRole(role: User['role']): boolean {
    const user = this.getCurrentUser();
    return user?.role === role;
  }

  static hasAnyRole(roles: User['role'][]): boolean {
    const user = this.getCurrentUser();
    return user ? roles.includes(user.role) : false;
  }

  static canAccess(requiredRoles: User['role'][]): boolean {
    return this.isAuthenticated() && this.hasAnyRole(requiredRoles);
  }

  static addUser(userData: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): User {
    const users = this.getAllUsers();
    
    // Check if user already exists
    const userExists = users.some(user => 
      user.email === userData.email || user.username === userData.username
    );
    
    if (userExists) {
      throw new Error('User with this email or username already exists');
    }
    
    const newUser: User = {
      ...userData,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    users.push(newUser);
    this.saveUsers(users);
    return newUser;
  }

  static updateUser(id: string, updates: Partial<User>): User | null {
    const users = this.getAllUsers();
    const userIndex = users.findIndex(u => u.id === id);
    
    if (userIndex >= 0) {
      users[userIndex] = {
        ...users[userIndex],
        ...updates,
        updatedAt: new Date().toISOString(),
      };
      this.saveUsers(users);
      
      // Update current user if it's the same user
      const currentUser = this.getCurrentUser();
      if (currentUser && currentUser.id === id) {
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(users[userIndex]));
      }
      
      return users[userIndex];
    }
    return null;
  }

  static deleteUser(id: string): boolean {
    const users = this.getAllUsers();
    const filteredUsers = users.filter(u => u.id !== id);
    
    if (filteredUsers.length < users.length) {
      this.saveUsers(filteredUsers);
      return true;
    }
    return false;
  }
}