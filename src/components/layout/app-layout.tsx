'use client';

import React, { useState } from 'react';
import { Layout as AntLayout, Menu, Avatar, Dropdown, Badge, Button } from 'antd';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/hooks/use-auth';
import { getMenuItemsByRole } from '@/config/menu-config';
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  BellOutlined,
  LogoutOutlined,
  UserOutlined,
} from '@ant-design/icons';
import type { MenuProps } from 'antd';

const { Header, Sider, Content } = AntLayout;

interface AppLayoutProps {
  children: React.ReactNode;
}

/**
 * Main application layout with sidebar navigation
 * Used for all authenticated pages
 */
export function AppLayout({ children }: AppLayoutProps) {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  // Get menu items based on user role
  // Get menu items based on user role
  const menuItems: MenuProps['items'] = user
    ? getMenuItemsByRole(user.role).map((item) => ({
        key: item.key,
        icon: React.createElement(item.icon, { size: 18 }),
        label: <Link href={item.path}>{item.label}</Link>,
        children: item.children?.map((child) => ({
          key: child.key,
          icon: React.createElement(child.icon, { size: 16 }),
          label: <Link href={child.path}>{child.label}</Link>,
        })),
      }))
    : [];

  // User dropdown menu
  const userMenuItems: MenuProps['items'] = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: <Link href="/my-profile">My Profile</Link>,
    },
    {
      type: 'divider',
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: 'Logout',
      onClick: () => {
        logout();
        router.push('/login');
      },
    },
  ];

  // Get selected menu key from pathname
  // Get selected menu key from pathname
  // We look for the most specific match (longest path that is a prefix of current pathname)
  const currentMenuItems = getMenuItemsByRole(user?.role || 'EMP');
  
  let bestMatch = { key: '', length: 0 };
  
  const findBestMatch = (items: any[]) => {
    items.forEach(item => {
      if (pathname.startsWith(item.path) && item.path.length > bestMatch.length) {
        bestMatch = { key: item.key, length: item.path.length };
      }
      if (item.children) {
        findBestMatch(item.children);
      }
    });
  };
  
  findBestMatch(currentMenuItems);
  const selectedKey = bestMatch.key;

  return (
    <AntLayout style={{ minHeight: '100vh' }}>
      {/* Sidebar */}
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        style={{
          overflow: 'auto',
          height: '100vh',
          position: 'fixed',
          left: 0,
          top: 0,
          bottom: 0,
        }}
      >
        {/* Logo */}
        <Link 
          href="/dashboard"
          style={{
            height: 64,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontSize: collapsed ? 16 : 20,
            fontWeight: 'bold',
            textDecoration: 'none'
          }}
        >
          {collapsed ? 'AT' : 'AlfTekPro'}
        </Link>

        {/* Navigation Menu */}
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={selectedKey ? [selectedKey] : []}
          items={menuItems}
        />
      </Sider>

      {/* Main Layout */}
      <AntLayout style={{ marginLeft: collapsed ? 80 : 200, transition: 'margin-left 0.2s' }}>
        {/* Header */}
        <Header
          style={{
            padding: '0 24px',
            background: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            position: 'sticky',
            top: 0,
            zIndex: 1,
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          }}
        >
          {/* Collapse trigger */}
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed(!collapsed)}
            style={{ fontSize: 16 }}
          />

          {/* Right side */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            {/* Notifications */}
            <Badge count={0} showZero={false}>
              <Link href="/action-center">
                <Button
                  type="text"
                  icon={<BellOutlined style={{ fontSize: 18 }} />}
                />
              </Link>
            </Badge>

            {/* User dropdown */}
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                <Avatar icon={<UserOutlined />} />
                {!collapsed && (
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontSize: 14, fontWeight: 500 }}>
                      {user?.fullName || user?.email}
                    </span>
                    <span style={{ fontSize: 12, color: '#666' }}>{user?.role}</span>
                  </div>
                )}
              </div>
            </Dropdown>
          </div>
        </Header>

        {/* Content */}
        <Content
          style={{
            margin: '24px',
            padding: 24,
            minHeight: 280,
            background: '#fff',
            borderRadius: 8,
          }}
        >
          {children}
        </Content>
      </AntLayout>
    </AntLayout>
  );
}
