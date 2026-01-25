import { create } from 'zustand';
import axios from 'axios';
import { loginApi, signupApi, logoutApi, profileApi, updateProfileApi, verifyEmailApi, changePasswordApi } from './services/auth/auth';

interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  address: string;
  city?: string;
  postalCode?: string;
  mobileNumber: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isAuthModalOpen: boolean;
  authMode: 'login' | 'signup' | 'forgot-password';
  setUser: (user: User | null) => void;
  setAuthModalOpen: (open: boolean) => void;
  setAuthMode: (mode: 'login' | 'signup' | 'forgot-password') => void;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  resetAuthState: () => void;
  verifyEmail: (token: string) => Promise<void>;
  updateProfile: (data: FormData | { name?: string; address?: string; city?: string; postalCode?: string; mobileNumber?: string | number }) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isAuthModalOpen: false,
  authMode: 'login',
  setUser: (user) => set({ user, isAuthenticated: !!user }),
  setAuthModalOpen: (open) => set({ isAuthModalOpen: open }),
  setAuthMode: (mode) => set({ authMode: mode }),
  login: async (email, password) => {
    try {
      const res = await loginApi(email, password);
      if (res.data.user) {
        set({ user: res.data.user, isAuthenticated: true, isAuthModalOpen: false });
      }
    } catch (err: any) {
      if (err.response?.data?.errors) {
        throw new Error(err.response.data.errors.map((e: any) => e.msg).join(', '));
      }
      throw new Error(err.response?.data?.message || 'Login failed');
    }
  },
  signup: async (name, email, password) => {
    try {
      const res = await signupApi(name, email, password);
      if (res.data.user) {
        set({ user: res.data.user, isAuthenticated: true, isAuthModalOpen: false });
      }
    } catch (err: any) {
      if (err.response?.data?.errors) {
        throw new Error(err.response.data.errors.map((e: any) => e.msg).join(', '));
      }
      throw new Error(err.response?.data?.message || 'Signup failed');
    }
  },
  logout: async () => {
    await logoutApi();
    set({ user: null, isAuthenticated: false });
  },
  resetAuthState: () => set({
    user: null,
    isAuthenticated: false,
    isAuthModalOpen: false,
    authMode: 'login',
  }),
  verifyEmail: async (token: string) => {
    try {
      const res = await verifyEmailApi(token);
      if (res.data.user) {
        set({ user: res.data.user, isAuthenticated: true });
      }
    } catch (err: any) {
      throw new Error(err.response?.data?.message || 'Verification failed');
    }
  },
  updateProfile: async (data) => {
    try {
      const res = await updateProfileApi(data);
      if (res.data.user) {
        set({ user: res.data.user });
      }
    } catch (err: any) {
      if (err.response?.data?.errors) {
        throw new Error(err.response.data.errors.map((e: any) => e.msg).join(', '));
      }
      throw new Error(err.response?.data?.message || 'Profile update failed');
    }
  },
  changePassword: async (currentPassword, newPassword) => {
    try {
      await changePasswordApi(currentPassword, newPassword);
    } catch (err: any) {
      if (err.response?.data?.errors) {
        throw new Error(err.response.data.errors.map((e: any) => e.msg).join(', '));
      }
      throw new Error(err.response?.data?.message || 'Password change failed');
    }
  },
}));

// Fetch user profile on app load
if (typeof window !== 'undefined') {
  profileApi()
    .then(res => {
      if (res.data.user) {
        useAuthStore.getState().setUser(res.data.user);
      }
    })
    .catch(() => {});
}