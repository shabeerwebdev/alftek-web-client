'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Form, Input, Button, Card, Typography, Alert, Divider } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { useLogin } from '@/api/endpoints/auth/auth';
import { useAuth } from '@/hooks/use-auth';
import { getErrorMessage } from '@/lib/error-handler';
import { DEFAULT_ROUTE_BY_ROLE } from '@/lib/constants';

const { Title, Text } = Typography;

interface LoginFormValues {
  email: string;
  password: string;
}

/**
 * Login page
 */
export default function LoginPage() {
  const router = useRouter();
  const { login: setAuthState } = useAuth();
  const [error, setError] = useState<string | null>(null);
  
  const loginMutation = useLogin({
    mutation: {
      onSuccess: (response) => {
        // Extract data from ApiResponse wrapper
        const data = response.data;
        
        if (data && data.token && data.refreshToken && data.expiresAt && data.user) {
          // Set auth state
          setAuthState(
            {
              id: data.user.id || '',
              email: data.user.email || '',
              role: (data.user.role as any) || 'EMP',
              tenantId: data.user.tenantId,
              fullName: data.user.email, // Backend doesn't return fullName in user info
            },
            data.token,
            data.refreshToken,
            data.expiresAt
          );
          
          // Redirect based on role
          const userRole = (data.user.role as any) || 'EMP';
          const redirectTo = DEFAULT_ROUTE_BY_ROLE[userRole as keyof typeof DEFAULT_ROUTE_BY_ROLE];
          router.push(redirectTo);
        }
      },
      onError: (err) => {
        setError(getErrorMessage(err));
      },
    },
  });

  const handleSubmit = (values: LoginFormValues) => {
    setError(null);
    loginMutation.mutate({
      data: values,
    });
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      }}
    >
      <Card
        style={{
          width: 400,
          boxShadow: '0 10px 40px rgba(0,0,0,0.1)',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <Title level={2} style={{ marginBottom: 8 }}>
            AlfTekPro HRMS
          </Title>
          <Text type="secondary">Sign in to your account</Text>
        </div>

        {error && (
          <Alert
            message={error}
            type="error"
            closable
            onClose={() => setError(null)}
            style={{ marginBottom: 24 }}
          />
        )}

        <Form<LoginFormValues>
          name="login"
          onFinish={handleSubmit}
          autoComplete="off"
          size="large"
        >
          <Form.Item
            name="email"
            rules={[
              { required: true, message: 'Please input your email!' },
              { type: 'email', message: 'Please enter a valid email!' },
            ]}
          >
            <Input
              prefix={<UserOutlined />}
              placeholder="Email"
              autoComplete="email"
            />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[{ required: true, message: 'Please input your password!' }]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="Password"
              autoComplete="current-password"
            />
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              block
              loading={loginMutation.isPending}
            >
              Sign In
            </Button>
          </Form.Item>

          <Divider>OR</Divider>

          <Form.Item>
            <Button
              type="default"
              block
              onClick={() => {
                setAuthState(
                  {
                    id: 'mock-user-id',
                    email: 'admin@alftek.pro',
                    role: 'SA',
                    fullName: 'Mock Super Admin',
                  },
                  'mock-access-token',
                  'mock-refresh-token',
                  new Date(Date.now() + 3600 * 1000).toISOString()
                );
                router.push(DEFAULT_ROUTE_BY_ROLE['SA']);
              }}
            >
              Bypass Login (Demo Mode)
            </Button>
          </Form.Item>
        </Form>

        <div style={{ textAlign: 'center', marginTop: 16 }}>
          <Text type="secondary">
            Don't have an account?{' '}
            <Link href="/onboard" style={{ color: '#1890ff' }}>
              Register your organization
            </Link>
          </Text>
        </div>
      </Card>
    </div>
  );
}
