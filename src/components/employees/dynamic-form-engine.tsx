
'use client';

import React from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { Form, Input, Select, DatePicker, Switch, InputNumber } from 'antd';
import type { Control } from 'react-hook-form';

interface DynamicFormEngineProps {
  schema: any; // Parsed JSON schema
  loading?: boolean;
}

export function DynamicFormEngine({ schema, loading }: DynamicFormEngineProps) {
  const { control, formState: { errors } } = useFormContext();

  if (!schema || !schema.properties) {
    return null;
  }

  const renderField = (key: string, fieldSchema: any) => {
    const label = fieldSchema.title || key;
    const isRequired = schema.required?.includes(key);
    const fieldType = fieldSchema.type;
    const enumOptions = fieldSchema.enum;
    const fieldFormat = fieldSchema.format;

    let Component: React.ReactNode;

    if (enumOptions) {
      Component = (
        <Select
          placeholder={`Select ${label}`}
          options={enumOptions.map((opt: string) => ({ label: opt, value: opt }))}
          disabled={loading}
        />
      );
    } else if (fieldType === 'boolean') {
      Component = <Switch disabled={loading} />;
    } else if (fieldType === 'integer' || fieldType === 'number') {
      Component = <InputNumber style={{ width: '100%' }} placeholder={label} disabled={loading} />;
    } else if (fieldFormat === 'date') {
      Component = <DatePicker style={{ width: '100%' }} disabled={loading} format="YYYY-MM-DD" />;
    } else {
      // Default to string/text input
      Component = <Input placeholder={label} disabled={loading} />;
    }

    return (
      <Controller
        key={key}
        name={`dynamicData.${key}`}
        control={control}
        rules={{ required: isRequired ? `${label} is required` : false }}
        render={({ field }) => (
          <Form.Item
            label={label}
            required={isRequired}
            validateStatus={(errors.dynamicData as any)?.[key] ? 'error' : ''}
            help={(errors.dynamicData as any)?.[key]?.message as string}
            className="mb-4"
          >
            {React.cloneElement(Component as React.ReactElement, { ...field })}
          </Form.Item>
        )}
      />
    );
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {Object.keys(schema.properties).map((key) => renderField(key, schema.properties[key]))}
    </div>
  );
}
