import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';

interface AuthContextType {
  currentUser: User | null;
  isAuthenticated: boolean;
  login: (email: string, pass: string) => Promise<{ success: boolean; error?: string }>;
  signup: (name: string, email: string, pass: string, university?: string, course?: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  resetPassword: (email: string) => Promise<{ success: boolean; message: string }>;
  updateProfile: (updated: Partial<User>) => void;
  loginAsDemoStudent: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const USERS_STORAGE_KEY = 'study_intelligence_users';
const CURRENT_USER_KEY = 'study_intelligence_active_user';

const DEMO_USER: User = {
  id: 'demo-user',
  name: 'Alexandra Vance',
  email: 'alexandra.vance@lawschool.ac.uk',
  university: 'Cambridge / Oxford Law Faculty',
  course: 'LLB Bachelor of Laws (Hons)',
  jurisdiction: 'England & Wales (UK Common Law)',
  createdAt: '2026-09-15T08:00:00Z',
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem(CURRENT_USER_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    // Default to demo user for frictionless immediate experience, or user can log out / sign in
    return DEMO_USER;
  });

  useEffect(() => {
    try {
      // Ensure demo user is in storage
      const existing = localStorage.getItem(USERS_STORAGE_KEY);
      if (!existing) {
        const initialUsers: Record<string, { user: User; pass: string }> = {
          'alexandra.vance@lawschool.ac.uk': {
            user: DEMO_USER,
            pass: 'password123',
          },
        };
        localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(initialUsers));
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  const login = async (email: string, pass: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const stored = localStorage.getItem(USERS_STORAGE_KEY);
      const users: Record<string, { user: User; pass: string }> = stored ? JSON.parse(stored) : {};

      const lower = email.toLowerCase().trim();
      const account = users[lower];

      if (!account) {
        return { success: false, error: 'No account found with this email. Please sign up.' };
      }

      if (account.pass !== pass) {
        return { success: false, error: 'Incorrect password. Try again or reset password.' };
      }

      setCurrentUser(account.user);
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(account.user));
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Login failed' };
    }
  };

  const signup = async (
    name: string,
    email: string,
    pass: string,
    university = 'University Faculty of Law',
    course = 'LLB Law'
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const stored = localStorage.getItem(USERS_STORAGE_KEY);
      const users: Record<string, { user: User; pass: string }> = stored ? JSON.parse(stored) : {};

      const lower = email.toLowerCase().trim();
      if (users[lower]) {
        return { success: false, error: 'An account with this email already exists. Please log in.' };
      }

      if (pass.length < 6) {
        return { success: false, error: 'Password must be at least 6 characters long.' };
      }

      const newUser: User = {
        id: `user-${Date.now()}`,
        name,
        email: lower,
        university,
        course,
        jurisdiction: 'England & Wales (UK Common Law)',
        createdAt: new Date().toISOString(),
      };

      users[lower] = { user: newUser, pass };
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));

      setCurrentUser(newUser);
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(newUser));
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Signup failed' };
    }
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem(CURRENT_USER_KEY);
  };

  const loginAsDemoStudent = () => {
    setCurrentUser(DEMO_USER);
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(DEMO_USER));
  };

  const resetPassword = async (email: string): Promise<{ success: boolean; message: string }> => {
    const lower = email.toLowerCase().trim();
    const stored = localStorage.getItem(USERS_STORAGE_KEY);
    const users: Record<string, { user: User; pass: string }> = stored ? JSON.parse(stored) : {};

    if (!users[lower]) {
      return { success: false, message: 'If an account exists, a secure reset link has been dispatched to your email.' };
    }

    // For prototype convenience, reset to 'password123' and notify user
    users[lower].pass = 'password123';
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));

    return {
      success: true,
      message: 'Password reset successful! A temporary password has been set to "password123". You may now log in.',
    };
  };

  const updateProfile = (updated: Partial<User>) => {
    if (!currentUser) return;
    const nextUser = { ...currentUser, ...updated };
    setCurrentUser(nextUser);
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(nextUser));

    // Update in user table
    try {
      const stored = localStorage.getItem(USERS_STORAGE_KEY);
      if (stored) {
        const users = JSON.parse(stored);
        if (users[nextUser.email]) {
          users[nextUser.email].user = nextUser;
          localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAuthenticated: Boolean(currentUser),
        login,
        signup,
        logout,
        resetPassword,
        updateProfile,
        loginAsDemoStudent,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
