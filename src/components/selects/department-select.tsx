
'use client';

import React from 'react';
import { Select, Form } from 'antd';
import { useGetAllDepartments } from '@/api/endpoints/departments/departments';

interface DepartmentSelectProps {
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

export function DepartmentSelect({
  value,
  onChange,
  placeholder = 'Select Department',
  disabled
}: DepartmentSelectProps) {
  const { data: departments, isLoading } = useGetAllDepartments();

  // Map departments to Select options
  const options = (departments?.data || []).map((dept) => ({
    label: dept.name,
    value: dept.id,
  }));

  return (
    <Select
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      disabled={disabled || isLoading}
      loading={isLoading}
      options={options}
      showSearch
      filterOption={(input, option) =>
        (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
      }
      allowClear
    />
  );
}
