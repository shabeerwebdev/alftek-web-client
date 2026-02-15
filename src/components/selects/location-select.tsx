
'use client';

import React from 'react';
import { Select } from 'antd';
import { useGetAllLocations } from '@/api/endpoints/locations/locations';

interface LocationSelectProps {
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

export function LocationSelect({
  value,
  onChange,
  placeholder = 'Select Location',
  disabled
}: LocationSelectProps) {
  const { data: locations, isLoading } = useGetAllLocations();

  const options = (locations?.data || []).map((loc) => ({
    label: loc.name,
    value: loc.id,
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
