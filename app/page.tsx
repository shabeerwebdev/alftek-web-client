'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { DEFAULT_ROUTE_BY_ROLE } from '@/lib/constants';
import { Spin } from 'antd';

/**
 * Home page - redirects to appropriate route based on auth status and role
 */
export default function HomePage() {
  const router = useRouter();
  const { isAuthenticated, user } = useAuth();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    } else if (user) {
      const defaultRoute = DEFAULT_ROUTE_BY_ROLE[user.role];
      router.push(defaultRoute);
    }
  }, [isAuthenticated, user, router]);

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
      <Spin size="large" />
    </div>
  );
}
