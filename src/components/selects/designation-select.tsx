
'use client';

import React from 'react';
import { Select } from 'antd';
import { useGetAllDesignations } from '@/api/endpoints/designations/designations';

interface DesignationSelectProps {
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

export function DesignationSelect({
  value,
  onChange,
  placeholder = 'Select Designation',
  disabled
}: DesignationSelectProps) {
  const { data: designations, isLoading } = useGetAllDesignations();

  const options = (designations?.data || []).map((desig) => ({
    label: desig.title,
    value: desig.id,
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
