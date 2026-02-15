'use client';

import { Card, Row, Col, Statistic, Typography } from 'antd';
import { UserOutlined, ClockCircleOutlined, FileTextOutlined, DollarOutlined } from '@ant-design/icons';
import { useAuth } from '@/hooks/use-auth';

const { Title } = Typography;

/**
 * Dashboard page - role-based widgets
 */
export default function DashboardPage() {
  const { user, role } = useAuth();

  // Different dashboard widgets based on role
  const isAdmin = role === 'SA' || role === 'TA' || role === 'MGR';
  const isPayroll = role === 'PA';
  const isEmployee = role === 'EMP';

  return (
    <>
      <Title level={2}>Dashboard</Title>
      <p style={{ color: '#666', marginBottom: 24 }}>
        Welcome back, {user?.email}!
      </p>

      {/* Admin Dashboard */}
      {isAdmin && (
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Total Employees"
                value={0}
                prefix={<UserOutlined />}
                valueStyle={{ color: '#3f8600' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Pending Leave Requests"
                value={0}
                prefix={<FileTextOutlined />}
                valueStyle={{ color: '#cf1322' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Today's Attendance"
                value={0}
                suffix="/ 0"
                prefix={<ClockCircleOutlined />}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Pending Tasks"
                value={0}
                prefix={<FileTextOutlined />}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
        </Row>
      )}

      {/* Payroll Admin Dashboard */}
      {isPayroll && (
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} lg={8}>
            <Card>
              <Statistic
                title="Active Payroll Runs"
                value={0}
                prefix={<DollarOutlined />}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={8}>
            <Card>
              <Statistic
                title="Pending Approvals"
                value={0}
                prefix={<FileTextOutlined />}
                valueStyle={{ color: '#cf1322' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={8}>
            <Card>
              <Statistic
                title="Total Employees"
                value={0}
                prefix={<UserOutlined />}
              />
            </Card>
          </Col>
        </Row>
      )}

      {/* Employee Dashboard */}
      {isEmployee && (
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} lg={8}>
            <Card>
              <Statistic
                title="Leave Balance"
                value={0}
                suffix="days"
                prefix={<FileTextOutlined />}
                valueStyle={{ color: '#3f8600' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={8}>
            <Card>
              <Statistic
                title="Today's Status"
                value="Not Clocked In"
                prefix={<ClockCircleOutlined />}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={8}>
            <Card>
              <Statistic
                title="Recent Payslips"
                value={0}
                prefix={<DollarOutlined />}
              />
            </Card>
          </Col>
        </Row>
      )}

      {/* Placeholder for charts and recent activity */}
      <Card style={{ marginTop: 24 }}>
        <Title level={4}>Recent Activity</Title>
        <p style={{ color: '#999', textAlign: 'center', padding: '40px 0' }}>
          No recent activity to display
        </p>
      </Card>
    </>
  );
}
