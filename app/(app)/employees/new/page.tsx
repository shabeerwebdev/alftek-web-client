
'use client';

import React from 'react';
import { Card } from 'antd';
import { PageHeader } from '@/components/ui/page-header';
import { EmployeeForm } from '@/components/employees/employee-form';

export default function NewEmployeePage() {
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <PageHeader
        title="New Employee"
        subtitle="Onboard a new employee"
        breadcrumbs={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Employees', href: '/employees' },
          { label: 'New', href: '/employees/new' },
        ]}
      />

      <Card bordered={false} className="shadow-sm rounded-lg border border-gray-100">
        <EmployeeForm />
      </Card>
    </div>
  );
}
