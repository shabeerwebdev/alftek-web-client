import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { tokenManager } from '@/lib/token-manager';

/**
 * User roles in the system
 */
export type UserRole = 'SA' | 'TA' | 'MGR' | 'PA' | 'EMP';

/**
 * User information from JWT token
 */
export interface User {
  id: string;
  email: string;
  role: UserRole;
  tenantId?: string | null;
  fullName?: string;
}

/**
 * Auth store state
 */
interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  
  // Actions
  setUser: (user: User | null) => void;
  setTokens: (token: string, refreshToken: string, expiresAt: string) => void;
  login: (user: User, token: string, refreshToken: string, expiresAt: string) => void;
  logout: () => void;
  
  // Permissions
  hasRole: (role: UserRole | UserRole[]) => boolean;
}

/**
 * Auth Store using Zustand
 * 
 * Persists user info to localStorage
 * Tokens are managed separately by tokenManager
 */
export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,

      setUser: (user) => {
        set({ user, isAuthenticated: !!user });
      },

      setTokens: (token, refreshToken, expiresAt) => {
        tokenManager.setTokens(token, refreshToken, expiresAt);
      },

      login: (user, token, refreshToken, expiresAt) => {
        tokenManager.setTokens(token, refreshToken, expiresAt);
        set({ user, isAuthenticated: true });
      },

      logout: () => {
        tokenManager.clearTokens();
        set({ user: null, isAuthenticated: false });
      },

      hasRole: (role) => {
        const { user } = get();
        if (!user) return false;
        
        if (Array.isArray(role)) {
          return role.includes(user.role);
        }
        
        return user.role === role;
      },
    }),
    {
      name: 'alftek-auth-storage',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
