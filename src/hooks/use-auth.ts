import { useAuthStore, User, UserRole } from '@/stores/auth-store';

/**
 * Hook to access auth state and actions
 */
export function useAuth() {
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const login = useAuthStore((state) => state.login);
  const logout = useAuthStore((state) => state.logout);
  const setUser = useAuthStore((state) => state.setUser);
  const hasRole = useAuthStore((state) => state.hasRole);

  return {
    user,
    isAuthenticated,
    login,
    logout,
    setUser,
    hasRole,
    
    // Computed values
    role: user?.role,
    tenantId: user?.tenantId,
    
    // Permission helpers
    isSuperAdmin: user?.role === 'SA',
    isTenantAdmin: user?.role === 'TA',
    isManager: user?.role === 'MGR',
    isPayrollAdmin: user?.role === 'PA',
    isEmployee: user?.role === 'EMP',
    
    // Check if user can perform admin actions
    canManageEmployees: hasRole(['SA', 'TA', 'MGR']),
    canManagePayroll: hasRole(['SA', 'TA', 'PA']),
    canApproveLeave: hasRole(['SA', 'TA', 'MGR']),
  };
}

export type { User, UserRole };
