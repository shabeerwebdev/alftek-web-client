
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button, Form, Input, DatePicker, Divider, Spin } from 'antd';
import { DepartmentSelect } from '@/components/selects/department-select';
import { DesignationSelect } from '@/components/selects/designation-select';
import { LocationSelect } from '@/components/selects/location-select';
import { DynamicFormEngine } from '@/components/employees/dynamic-form-engine';
import { useAuth } from '@/hooks/use-auth';
import { useGetTenantById } from '@/api/endpoints/tenants/tenants';
import { useGetFormSchema } from '@/api/endpoints/form-templates/form-templates';
import { useCreateEmployee, useUpdateEmployee } from '@/api/endpoints/employees/employees';
import type { EmployeeResponse } from '@/api/endpoints/alfTekProMultiTenantHRMSAPI.schemas';
import { toast } from 'react-hot-toast';
import dayjs from 'dayjs';
import { Controller } from 'react-hook-form';

// Core fields schema
const employeeSchema = z.object({
  firstName: z.string().min(2, 'First name is required'),
  lastName: z.string().min(2, 'Last name is required'),
  email: z.string().email('Invalid email address'),
  employeeCode: z.string().min(1, 'Employee Code is required'),
  departmentId: z.string().min(1, 'Department is required'),
  designationId: z.string().min(1, 'Designation is required'),
  locationId: z.string().min(1, 'Location is required'),
  joiningDate: z.any().refine((val) => val, { message: 'Joining date is required' }),
  dateOfBirth: z.any().optional(),
  dynamicData: z.record(z.any()).optional(),
});

type EmployeeFormValues = z.infer<typeof employeeSchema>;

interface EmployeeFormProps {
  initialData?: EmployeeResponse;
  employeeId?: string; // For edit mode
}

export function EmployeeForm({ initialData, employeeId }: EmployeeFormProps) {
  const router = useRouter();
  const { tenantId } = useAuth();
  const isEditMode = !!employeeId;
  
  // 1. Fetch Tenant to get Region
  const { data: tenantData, isLoading: isTenantLoading } = useGetTenantById(tenantId!, {
    query: { enabled: !!tenantId }
  });

  const regionId = tenantData?.data?.region?.id;

  // 2. Fetch Form Schema based on Region
  const { data: schemaData, isLoading: isSchemaLoading } = useGetFormSchema(
    { regionId: regionId!, module: 'ONBOARDING' },
    { query: { enabled: !!regionId } }
  );

  const [parsedSchema, setParsedSchema] = useState<any>(null);

  useEffect(() => {
    if (schemaData?.data?.schemaJson) {
      try {
        setParsedSchema(JSON.parse(schemaData.data.schemaJson));
      } catch (e) {
        console.error('Failed to parse form schema JSON', e);
      }
    }
  }, [schemaData]);

  // 3. Form Setup
  const methods = useForm<EmployeeFormValues>({
    resolver: zodResolver(employeeSchema),
    defaultValues: {
      dynamicData: {},
    },
  });

  const { handleSubmit, control, reset, formState: { errors } } = methods;

  // Pre-fill form if initialData provided
  useEffect(() => {
    if (initialData) {
      reset({
        firstName: initialData.firstName || '',
        lastName: initialData.lastName || '',
        email: initialData.email || '',
        employeeCode: initialData.employeeCode || '',
        departmentId: initialData.departmentId || '',
        designationId: initialData.designationId || '',
        locationId: initialData.locationId || '',
        joiningDate: initialData.joiningDate ? dayjs(initialData.joiningDate) : undefined,
        dateOfBirth: initialData.dateOfBirth ? dayjs(initialData.dateOfBirth) : undefined,
        dynamicData: initialData.dynamicData || {}, // Cast to simple object just in case
      });
    }
  }, [initialData, reset]);

  const createMutation = useCreateEmployee();
  const updateMutation = useUpdateEmployee();

  const onSubmit = async (data: EmployeeFormValues) => {
    try {
      const payload = {
        ...data,
        joiningDate: dayjs(data.joiningDate).format('YYYY-MM-DD'),
        dateOfBirth: data.dateOfBirth ? dayjs(data.dateOfBirth).format('YYYY-MM-DD') : undefined,
        dynamicData: data.dynamicData || {},
      };

      if (isEditMode && employeeId) {
        await updateMutation.mutateAsync({ id: employeeId, data: payload as any });
        toast.success('Employee updated successfully');
      } else {
        await createMutation.mutateAsync({ data: payload as any });
        toast.success('Employee created successfully');
      }
      router.push('/employees');
    } catch (error: any) {
      console.error(error);
      toast.error(error.response?.data?.message || `Failed to ${isEditMode ? 'update' : 'create'} employee`);
    }
  };

  const isLoading = isTenantLoading || isSchemaLoading;
  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  if (isLoading) {
    return <div className="flex justify-center p-8"><Spin size="large" /></div>;
  }

  return (
    <FormProvider {...methods}>
      <Form layout="vertical" onFinish={handleSubmit(onSubmit)}>
        
        <Divider>Core Information</Divider>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Form.Item label="First Name" required validateStatus={errors.firstName ? 'error' : ''} help={errors.firstName?.message}>
            <Controller name="firstName" control={control} render={({ field }) => <Input {...field} />} />
          </Form.Item>
          
          <Form.Item label="Last Name" required validateStatus={errors.lastName ? 'error' : ''} help={errors.lastName?.message}>
            <Controller name="lastName" control={control} render={({ field }) => <Input {...field} />} />
          </Form.Item>

          <Form.Item label="Email" required validateStatus={errors.email ? 'error' : ''} help={errors.email?.message}>
            <Controller name="email" control={control} render={({ field }) => <Input {...field} type="email" />} />
          </Form.Item>

          <Form.Item label="Employee Code" required validateStatus={errors.employeeCode ? 'error' : ''} help={errors.employeeCode?.message}>
            <Controller name="employeeCode" control={control} render={({ field }) => <Input {...field} disabled={isEditMode} />} />
          </Form.Item>

          <Form.Item label="Date of Birth" validateStatus={errors.dateOfBirth ? 'error' : ''} help={(errors.dateOfBirth as any)?.message}>
            <Controller 
              name="dateOfBirth" 
              control={control} 
              render={({ field }) => <DatePicker {...field} style={{ width: '100%' }} />} 
            />
          </Form.Item>

          <Form.Item label="Joining Date" required validateStatus={errors.joiningDate ? 'error' : ''} help={(errors.joiningDate as any)?.message}>
            <Controller 
              name="joiningDate" 
              control={control} 
              render={({ field }) => <DatePicker {...field} style={{ width: '100%' }} />} 
            />
          </Form.Item>
        </div>

        <Divider>Job Details</Divider>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Form.Item label="Department" required validateStatus={errors.departmentId ? 'error' : ''} help={errors.departmentId?.message}>
            <Controller 
              name="departmentId" 
              control={control} 
              render={({ field }) => <DepartmentSelect {...field} />} 
            />
          </Form.Item>

          <Form.Item label="Designation" required validateStatus={errors.designationId ? 'error' : ''} help={errors.designationId?.message}>
            <Controller 
              name="designationId" 
              control={control} 
              render={({ field }) => <DesignationSelect {...field} />} 
            />
          </Form.Item>

          <Form.Item label="Location" required validateStatus={errors.locationId ? 'error' : ''} help={errors.locationId?.message}>
            <Controller 
              name="locationId" 
              control={control} 
              render={({ field }) => <LocationSelect {...field} />} 
            />
          </Form.Item>
        </div>

        {parsedSchema && (
          <>
            <Divider>Regional Information ({tenantData?.data?.region?.name})</Divider>
            <div className="bg-gray-50 p-4 rounded-md mb-6">
                <DynamicFormEngine schema={parsedSchema} loading={isSubmitting} />
            </div>
          </>
        )}

        <div className="flex justify-end gap-2 pt-4">
          <Button onClick={() => router.back()}>Cancel</Button>
          <Button type="primary" htmlType="submit" loading={isSubmitting}>
            {isEditMode ? 'Update Employee' : 'Create Employee'}
          </Button>
        </div>
      </Form>
    </FormProvider>
  );
}
