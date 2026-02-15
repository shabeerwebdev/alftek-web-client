
'use client';

import React from 'react';
import { Card, Spin } from 'antd';
import { PageHeader } from '@/components/ui/page-header';
import { EmployeeForm } from '@/components/employees/employee-form';
import { useGetEmployeeById } from '@/api/endpoints/employees/employees';
import { useParams } from 'next/navigation';

export default function EditEmployeePage() {
  const params = useParams();
  const id = params.id as string;

  const { data: employeeData, isLoading } = useGetEmployeeById(id, {
    query: { enabled: !!id }
  });

  if (isLoading) {
      return <div className="flex justify-center p-8"><Spin size="large" /></div>;
  }

  const employee = employeeData?.data;

  // Transform dynamicData if necessary? 
  // It should be passed as is, EmployeeForm handles it.

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <PageHeader
        title={`Edit Employee: ${employee?.firstName} ${employee?.lastName}`}
        subtitle="Update employee details"
        breadcrumbs={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Employees', href: '/employees' },
          { label: 'Edit', href: `/employees/${id}/edit` },
        ]}
      />

      <Card bordered={false} className="shadow-sm rounded-lg border border-gray-100">
        {employee && <EmployeeForm initialData={employee} employeeId={id} />}
      </Card>
    </div>
  );
}
