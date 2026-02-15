
'use client';

import React from 'react';
import { Table, Card, type TableProps, ConfigProvider } from 'antd';

// Extended TableProps to include custom props if needed
interface DataTableProps<T> extends TableProps<T> {
  // Add any custom props here (e.g. wrapperCardProps)
  wrapperClassName?: string;
  bordered?: boolean; // Default true in our design
}

/**
 * A reusable data table component based on Ant Design Table.
 * Provides consistent styling and behavior across the application.
 */
export function DataTable<T extends object>({
  columns,
  dataSource,
  loading,
  pagination,
  rowKey = 'id',
  wrapperClassName,
  bordered = true,
  ...props
}: DataTableProps<T>) {
  return (
    <div className={`w-full ${wrapperClassName || ''}`}>
      <Card 
        bordered={false} 
        className="shadow-sm rounded-lg overflow-hidden border border-gray-100"
        bodyStyle={{ padding: 0 }}
      >
        <ConfigProvider
          theme={{
            components: {
              Table: {
                headerBg: '#f9fafb',
                headerColor: '#374151',
                headerSplitColor: 'transparent',
                rowHoverBg: '#f3f4f6',
                borderColor: '#e5e7eb',
              },
            },
          }}
        >
          <Table<T>
            columns={columns}
            dataSource={dataSource}
            loading={loading}
            pagination={pagination}
            rowKey={rowKey}
            bordered={false} // We handle border via Card or custom styling
            scroll={{ x: 'max-content' }}
            {...props}
          />
        </ConfigProvider>
      </Card>
    </div>
  );
}
