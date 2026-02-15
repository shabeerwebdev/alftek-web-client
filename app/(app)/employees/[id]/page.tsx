
'use client';

import React from 'react';
import { Card, Descriptions, Spin, Button, Tag, Divider } from 'antd';
import { PageHeader } from '@/components/ui/page-header';
import { useGetEmployeeById } from '@/api/endpoints/employees/employees';
import { useParams, useRouter } from 'next/navigation';
import { Edit } from 'lucide-react';
import { StatusBadge } from '@/components/ui/status-badge';
import dayjs from 'dayjs';

export default function EmployeeDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const { data: employeeData, isLoading } = useGetEmployeeById(id, {
    query: { enabled: !!id }
  });

  if (isLoading) {
      return <div className="flex justify-center p-8"><Spin size="large" /></div>;
  }

  const employee = employeeData?.data;

  if (!employee) {
    return <div>Employee not found</div>;
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <PageHeader
        title={`${employee.firstName} ${employee.lastName}`}
        subtitle={employee.email}
        breadcrumbs={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Employees', href: '/employees' },
          { label: 'Details', href: `/employees/${id}` },
        ]}
        extra={
          <Button 
            type="primary" 
            icon={<Edit size={16} />}
            onClick={() => router.push(`/employees/${id}/edit`)}
          >
            Edit Employee
          </Button>
        }
      />

      <Card bordered={false} className="shadow-sm rounded-lg border border-gray-100">
        <Descriptions title="Core Information" bordered column={{ xxl: 3, xl: 3, lg: 3, md: 2, sm: 1, xs: 1 }}>
          <Descriptions.Item label="First Name">{employee.firstName}</Descriptions.Item>
          <Descriptions.Item label="Last Name">{employee.lastName}</Descriptions.Item>
          <Descriptions.Item label="Employee Code">{employee.employeeCode}</Descriptions.Item>
          <Descriptions.Item label="Email">{employee.email}</Descriptions.Item>
          <Descriptions.Item label="Date of Birth">
            {employee.dateOfBirth ? dayjs(employee.dateOfBirth).format('MMM D, YYYY') : '-'}
          </Descriptions.Item>
          <Descriptions.Item label="Gender">{employee.gender || '-'}</Descriptions.Item>
          <Descriptions.Item label="Status">
            <StatusBadge status={employee.status as any} />
          </Descriptions.Item>
        </Descriptions>

        <Divider />

        <Descriptions title="Job Details" bordered column={{ xxl: 3, xl: 3, lg: 3, md: 2, sm: 1, xs: 1 }}>
          <Descriptions.Item label="Department">{employee.departmentName || '-'}</Descriptions.Item>
          <Descriptions.Item label="Designation">{employee.designationTitle || '-'}</Descriptions.Item>
          <Descriptions.Item label="Location">{employee.locationName || '-'}</Descriptions.Item>
          <Descriptions.Item label="Joining Date">
            {employee.joiningDate ? dayjs(employee.joiningDate).format('MMM D, YYYY') : '-'}
          </Descriptions.Item>
          <Descriptions.Item label="Tenure">
            {employee.tenureDays ? `${Math.floor(employee.tenureDays / 365)} years` : '-'}
          </Descriptions.Item>
           <Descriptions.Item label="Reporting Manager">
            {employee.reportingManagerName || '-'}
          </Descriptions.Item>
        </Descriptions>

        {employee.dynamicData && Object.keys(employee.dynamicData).length > 0 && (
          <>
            <Divider />
            <Descriptions title="Regional Information" bordered column={{ xxl: 3, xl: 3, lg: 3, md: 2, sm: 1, xs: 1 }}>
              {Object.entries(employee.dynamicData).map(([key, value]) => (
                <Descriptions.Item key={key} label={key}>
                  {String(value)}
                </Descriptions.Item>
              ))}
            </Descriptions>
          </>
        )}
      </Card>
    </div>
  );
}
