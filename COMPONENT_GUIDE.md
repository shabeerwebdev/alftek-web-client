# Component Usage Guide

Quick reference for using the UI components in AlfTekPro HRMS.

## Layout Components

### AppLayout

Wrap all authenticated pages with `AppLayout`:

```typescript
import { AppLayout } from '@/components/layout/app-layout';

export default function MyPage() {
  return (
    <AppLayout>
      {/* Your page content */}
    </AppLayout>
  );
}
```

Features:
- Collapsible sidebar with role-based menu
- Header with user menu and notifications
- Responsive design

### PageHeader

Consistent page headers with breadcrumbs and actions:

```typescript
import { PageHeader } from '@/components/ui/page-header';
import { Button } from 'antd';

<PageHeader
  title="Employees"
  subtitle="Manage your workforce"
  breadcrumbs={[
    { label: 'Home', href: '/dashboard' },
    { label: 'Employees' },
  ]}
  extra={
    <Button type="primary" onClick={() => router.push('/employees/new')}>
      Add Employee
    </Button>
  }
/>
```

## UI Components

### StatusBadge

Display status with color coding:

```typescript
import { StatusBadge } from '@/components/ui/status-badge';

<StatusBadge status="Active" />
<StatusBadge status="Pending" />
<StatusBadge status="Approved" />
```

Supports all status types: Employee, Attendance, Leave, Payroll, Asset, Task

## Using API Hooks

All API hooks are auto-generated in `src/api/endpoints/`.

### Query Example (GET)

```typescript
import { useGetAllEmployees } from '@/api/endpoints/employees/employees';

function EmployeeList() {
  const { data, isLoading, error } = useGetAllEmployees({
    status: 'Active',
    departmentId: '123',
  });

  if (isLoading) return <Spin />;
  if (error) return <Alert message={getErrorMessage(error)} type="error" />;

  return <Table dataSource={data} columns={columns} />;
}
```

### Mutation Example (POST/PUT/DELETE)

```typescript
import { useCreateEmployee } from '@/api/endpoints/employees/employees';
import { showSuccessToast, showErrorToast } from '@/lib/error-handler';

function CreateEmployeeForm() {
  const createMutation = useCreateEmployee({
    mutation: {
      onSuccess: (data) => {
        showSuccessToast('Employee created successfully!');
        router.push(`/employees/${data.id}`);
      },
      onError: (error) => {
        showErrorToast(error);
      },
    },
  });

  const handleSubmit = (values) => {
    createMutation.mutate({
      data: values,
    });
  };

  return (
    <Form onFinish={handleSubmit}>
      {/* Form fields */}
      <Button type="primary" htmlType="submit" loading={createMutation.isPending}>
        Create
      </Button>
    </Form>
  );
}
```

## Forms with React Hook Form

```typescript
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Form, Input, Button } from 'antd';

const schema = z.object({
  email: z.string().email(),
  firstName: z.string().min(2),
  lastName: z.string().min(2),
});

type FormValues = z.infer<typeof schema>;

function MyForm() {
  const { control, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const onSubmit = (data: FormValues) => {
    console.log(data);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Form.Item
        label="Email"
        validateStatus={errors.email ? 'error' : ''}
        help={errors.email?.message}
      >
        <Controller
          name="email"
          control={control}
          render={({ field }) => <Input {...field} />}
        />
      </Form.Item>

      <Button type="primary" htmlType="submit">
        Submit
      </Button>
    </form>
  );
}
```

## Error Handling

```typescript
import { getErrorMessage, showErrorToast, getFieldErrors } from '@/lib/error-handler';

// Show error toast
try {
  await someApiCall();
} catch (error) {
  showErrorToast(error);
}

// Get field errors for form
const mutation = useSomeMutation({
  mutation: {
    onError: (error) => {
      const fieldErrors = getFieldErrors(error);
      // Set form errors
      Object.keys(fieldErrors).forEach((field) => {
        form.setError(field, { message: fieldErrors[field] });
      });
    },
  },
});
```

## Formatting Utilities

```typescript
import { formatDate, formatCurrency, formatNumber } from '@/lib/format';

// Dates
formatDate('2024-01-15'); // "15/01/2024" (default format)
formatDate('2024-01-15', 'MM/dd/yyyy'); // "01/15/2024"

// Currency
formatCurrency(1500, 'USD'); // "$1,500.00"
formatCurrency(1500, 'AED'); // "AED 1,500.00"

// Numbers
formatNumber(1234567); // "1,234,567"
formatNumber(123.456, 2); // "123.46"
```

## Authentication

```typescript
import { useAuth } from '@/hooks/use-auth';

function MyComponent() {
  const {
    user,
    isAuthenticated,
    role,
    hasRole,
    logout,
    // Permission helpers
    canManageEmployees,
    canManagePayroll,
    canApproveLeave,
  } = useAuth();

  if (!canManageEmployees) {
    return <Alert message="Access denied" type="error" />;
  }

  return <div>Welcome, {user?.email}!</div>;
}
```

## Role-Based Rendering

```typescript
import { useAuth } from '@/hooks/use-auth';

function MyPage() {
  const { hasRole, isSuperAdmin, isTenantAdmin } = useAuth();

  return (
    <div>
      {/* Show to specific roles */}
      {hasRole(['SA', 'TA']) && <AdminPanel />}
      
      {/* Show to super admin only */}
      {isSuperAdmin && <PlatformSettings />}
      
      {/* Show to everyone except employees */}
      {hasRole(['SA', 'TA', 'MGR', 'PA']) && <ManagementTools />}
    </div>
  );
}
```

## Tables with Ant Design

```typescript
import { Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';

interface Employee {
  id: string;
  fullName: string;
  email: string;
  status: EmployeeStatus;
}

const columns: ColumnsType<Employee> = [
  {
    title: 'Name',
    dataIndex: 'fullName',
    key: 'fullName',
    sorter: true,
  },
  {
    title: 'Email',
    dataIndex: 'email',
    key: 'email',
  },
  {
    title: 'Status',
    dataIndex: 'status',
    key: 'status',
    render: (status) => <StatusBadge status={status} />,
    filters: [
      { text: 'Active', value: 'Active' },
      { text: 'On Leave', value: 'OnLeave' },
    ],
  },
];

function EmployeeTable() {
  const { data, isLoading } = useGetAllEmployees();

  return (
    <Table
      columns={columns}
      dataSource={data}
      loading={isLoading}
      rowKey="id"
      pagination={{
        pageSize: 10,
        showSizeChanger: true,
        showTotal: (total) => `Total ${total} employees`,
      }}
    />
  );
}
```

## Common Patterns

### Loading States

```typescript
import { Spin, Skeleton } from 'antd';

// Full page loading
if (isLoading) return <Spin size="large" />;

// Skeleton for content
if (isLoading) return <Skeleton active />;

// Button loading
<Button loading={mutation.isPending}>Submit</Button>
```

### Empty States

```typescript
import { Empty } from 'antd';

{data.length === 0 && (
  <Empty
    description="No employees found"
    image={Empty.PRESENTED_IMAGE_SIMPLE}
  />
)}
```

### Confirmation Dialogs

```typescript
import { Modal } from 'antd';

const handleDelete = (id: string) => {
  Modal.confirm({
    title: 'Are you sure?',
    content: 'This action cannot be undone.',
    okText: 'Yes, delete',
    okType: 'danger',
    cancelText: 'Cancel',
    onOk: () => {
      deleteMutation.mutate({ id });
    },
  });
};
```
