
'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Input, Select, Tag, Space, Popconfirm, Tooltip } from 'antd';
import { Plus, Search, FilterX, Eye, Edit, Trash2 } from 'lucide-react';
import { PageHeader } from '@/components/ui/page-header';
import { DataTable } from '@/components/ui/data-table';
import { DepartmentSelect } from '@/components/selects/department-select';
import { DesignationSelect } from '@/components/selects/designation-select';
import { LocationSelect } from '@/components/selects/location-select';
import { useGetAllEmployees, useDeleteEmployee } from '@/api/endpoints/employees/employees';
import { EmployeeResponseStatus, GetAllEmployeesStatus } from '@/api/endpoints/alfTekProMultiTenantHRMSAPI.schemas';
import type { EmployeeResponse } from '@/api/endpoints/alfTekProMultiTenantHRMSAPI.schemas';
import type { ColumnsType } from 'antd/es/table';
import { StatusBadge } from '@/components/ui/status-badge';
import { toast } from 'react-hot-toast';

export default function EmployeesPage() {
  const router = useRouter();
  
  // State for filters
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<GetAllEmployeesStatus | undefined>(undefined);
  const [departmentId, setDepartmentId] = useState<string | undefined>(undefined);
  const [designationId, setDesignationId] = useState<string | undefined>(undefined);
  const [locationId, setLocationId] = useState<string | undefined>(undefined);
  
  // Pagination state
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
  });

  // Data fetching
  const { data: employeesData, isLoading, isError, refetch } = useGetAllEmployees({
    status: status || undefined,
    departmentId: departmentId || undefined,
    designationId: designationId || undefined,
    locationId: locationId || undefined,
  });

  const deleteMutation = useDeleteEmployee();

  const handleDelete = async (id: string) => {
      if (confirm('Are you sure you want to delete this employee?')) {
          try {
              await deleteMutation.mutateAsync({ id });
              toast.success('Employee deleted successfully');
              refetch();
          } catch (error) {
              toast.error('Failed to delete employee');
          }
      }
  };

  // Columns definition
  const columns: ColumnsType<EmployeeResponse> = [
    {
      title: 'Code',
      dataIndex: 'code',
      key: 'code',
      width: 100,
      render: (text) => <span className="font-mono text-xs">{text}</span>,
    },
    {
      title: 'Name',
      key: 'name',
      render: (_, record) => (
        <div className="flex flex-col">
          <span className="font-medium text-gray-900">
            {record.firstName} {record.lastName}
          </span>
          <span className="text-xs text-gray-500">{record.email}</span>
        </div>
      ),
    },
    {
      title: 'Department',
      dataIndex: ['department', 'name'],
      key: 'department',
    },
    {
      title: 'Designation',
      dataIndex: ['designation', 'title'],
      key: 'designation',
    },
    {
      title: 'Location',
      dataIndex: ['location', 'name'],
      key: 'location',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status: EmployeeResponseStatus) => (
        <StatusBadge status={status as any} /> 
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 150,
      render: (_, record) => (
        <Space size="small">
          <Tooltip title="View">
            <Button 
              type="text" 
              icon={<Eye size={16} />} 
              onClick={() => router.push(`/employees/${record.id}`)}
              className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
            />
          </Tooltip>
          <Tooltip title="Edit">
            <Button 
              type="text" 
              icon={<Edit size={16} />} 
              onClick={() => router.push(`/employees/${record.id}/edit`)}
              className="text-amber-600 hover:text-amber-700 hover:bg-amber-50"
            />
          </Tooltip>
          <Tooltip title="Delete">
            <Button 
                type="text" 
                danger
                icon={<Trash2 size={16} />}
                onClick={() => record.id && handleDelete(record.id)}
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  // Handle table change (pagination)
  const handleTableChange = (newPagination: any) => {
    setPagination({
      current: newPagination.current,
      pageSize: newPagination.pageSize,
    });
  };

  // Reset filters
  const handleReset = () => {
    setSearch('');
    setStatus(undefined);
    setDepartmentId(undefined);
    setDesignationId(undefined);
    setLocationId(undefined);
    setPagination({ current: 1, pageSize: 10 });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <PageHeader
        title="Employees"
        subtitle="Manage your organization's employees"
        breadcrumbs={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Employees', href: '/employees' },
        ]}
        extra={
          <Button
            type="primary"
            icon={<Plus size={16} />}
            onClick={() => router.push('/employees/new')}
            size="large"
            className="bg-primary hover:bg-primary/90 shadow-md"
          >
            New Employee
          </Button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-white p-4 rounded-lg border border-gray-100 shadow-sm">
        <Input
          prefix={<Search size={16} className="text-gray-400" />}
          placeholder="Search by name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          allowClear
          className="w-full"
        />
        
        <Select
          placeholder="Filter by Status"
          value={status}
          onChange={setStatus}
          allowClear
          options={Object.values(GetAllEmployeesStatus).map((s) => ({ label: s, value: s }))}
          className="w-full"
        />

        <DepartmentSelect
          value={departmentId}
          onChange={setDepartmentId}
          placeholder="Filter by Department"
        />
        
        <DesignationSelect
          value={designationId}
          onChange={setDesignationId}
          placeholder="Filter by Designation"
        />

        <LocationSelect
          value={locationId}
          onChange={setLocationId}
          placeholder="Filter by Location"
        />

        <Button 
          icon={<FilterX size={16} />} 
          onClick={handleReset}
          className="md:col-span-1"
        >
          Reset Filters
        </Button>
      </div>

      <DataTable
        columns={columns}
        dataSource={employeesData?.data as EmployeeResponse[]}
        loading={isLoading}
        pagination={{
          ...pagination,
          total: 0, // API doesn't seem to return total count in standard response? Or maybe in a header or metadata?
          // If using standard ApiResponse<T>, pagination info might be missing if endpoints don't return PagedResult.
          // Assuming for now it's simple list or we need to check how pagination is handled.
          // If 200 response is just array, then client-side pagination is default if total not provided.
          // But params accept page/pageSize, suggesting server-side.
          // Let's assume response (GetAllEmployees200) contains totalCount?
          // If GetAllEmployees200 is just EmployeeResponse[], we can't get total count server-side easily.
          // Checking schemas next steps.
        }}
        onChange={handleTableChange}
        rowKey="id"
      />
    </div>
  );
}
