import { Badge } from 'antd';
import type {
  EmployeeStatus,
  AttendanceStatus,
  LeaveRequestStatus,
  PayrollRunStatus,
  AssetStatus,
  UserTaskStatus,
} from '@/types';

type StatusType =
  | EmployeeStatus
  | AttendanceStatus
  | LeaveRequestStatus
  | PayrollRunStatus
  | AssetStatus
  | UserTaskStatus;

interface StatusBadgeProps {
  status: StatusType;
}

/**
 * Status badge component with color coding
 */
export function StatusBadge({ status }: StatusBadgeProps) {
  const getColor = (status: StatusType): string => {
    const colorMap: Record<string, string> = {
      // Employee status
      Active: 'green',
      OnLeave: 'orange',
      OnSuspension: 'red',
      Exited: 'default',
      
      // Attendance status
      Present: 'green',
      Absent: 'red',
      Late: 'orange',
      HalfDay: 'blue',
      
      // Leave request status
      Pending: 'orange',
      Approved: 'green',
      Rejected: 'red',
      Cancelled: 'default',
      
      // Payroll run status
      Draft: 'blue',
      Processed: 'orange',
      Finalized: 'green',
      
      // Asset status
      Available: 'green',
      Assigned: 'blue',
      UnderMaintenance: 'orange',
      Disposed: 'default',
      
      // Task status
      Actioned: 'green',
      Expired: 'default',
    };

    return colorMap[status] || 'default';
  };

  const getLabel = (status: StatusType): string => {
    // Convert camelCase to space-separated words
    return status.replace(/([A-Z])/g, ' $1').trim();
  };

  return (
    <Badge
      status={getColor(status) as any}
      text={getLabel(status)}
    />
  );
}
