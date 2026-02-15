'use client';

import { useEffect, useState, ReactNode } from 'react';

interface MockProviderProps {
  children: ReactNode;
}

/**
 * MSW Provider
 * Initializes MSW in development or when explicitly enabled
 */
export function MockProvider({ children }: MockProviderProps) {
  const [mounted, setMounted] = useState(false);
  const [mockingEnabled, setMockingEnabled] = useState(false);

  useEffect(() => {
    setMounted(true);

    async function initMocks() {
      // In Next.js, we only want to start the worker in the browser
      if (typeof window !== 'undefined') {
        const { worker } = await import('@/api/mocks/browser');
        await worker.start({
          onUnhandledRequest: 'bypass',
        });
        setMockingEnabled(true);
        console.log('[MSW] Mocking enabled');
      }
    }

    // Always enable for demo/development if needed
    // You could wrap this in a check for process.env.NODE_ENV === 'development'
    initMocks();
  }, []);

  // Wait for MSW to be ready
  if (!mockingEnabled) return null;

  // For this simple bypass, we just render
  return <>{children}</>;
}
