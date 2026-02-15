import { QueryClient } from '@tanstack/react-query';

/**
 * TanStack Query Client Configuration
 * 
 * Configured for HRMS application with:
 * - Longer stale times (HR data doesn't change frequently)
 * - Conservative retry logic
 * - Error handling defaults
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000, // 1 minute - HR data is relatively stable
      gcTime: 5 * 60_000, // 5 minutes cache time
      retry: 1, // Only retry once on failure
      refetchOnWindowFocus: false, // Don't refetch on window focus (can be annoying in admin panels)
      refetchOnReconnect: true, // Do refetch when network reconnects
    },
    mutations: {
      retry: 0, // Don't retry mutations automatically
    },
  },
});
