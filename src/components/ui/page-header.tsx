import { Typography, Breadcrumb, Space } from 'antd';
import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import React from 'react';

const { Title } = Typography;

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  breadcrumbs?: Array<{ label: string; href?: string }>;
  extra?: React.ReactNode;
  onBack?: () => void;
}

/**
 * Consistent page header component
 */
export function PageHeader({
  title,
  subtitle,
  breadcrumbs,
  extra,
  onBack,
}: PageHeaderProps) {
  const router = useRouter();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      router.back();
    }
  };

  return (
    <div style={{ marginBottom: 24 }}>
      {breadcrumbs && breadcrumbs.length > 0 && (
        <Breadcrumb
          style={{ marginBottom: 16 }}
          items={breadcrumbs.map((crumb) => ({
            title: crumb.href ? (
              <Link href={crumb.href}>{crumb.label}</Link>
            ) : (
              crumb.label
            ),
          }))}
        />
      )}

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
        }}
      >
        <Space direction="vertical" size={4}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {onBack && (
              <ArrowLeft
                size={20}
                style={{ cursor: 'pointer' }}
                onClick={handleBack}
              />
            )}
            <Title level={2} style={{ margin: 0 }}>
              {title}
            </Title>
          </div>
          {subtitle && (
            <Typography.Text type="secondary">{subtitle}</Typography.Text>
          )}
        </Space>

        {extra && <div>{extra}</div>}
      </div>
    </div>
  );
}
