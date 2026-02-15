/**
 * Common type exports from generated API schemas
 */

// Re-export commonly used types from generated schemas
export type {
  ApiResponseBase,
  ErrorResponse,
  LoginRequest,
  LoginResponse,
  UserInfo,
  UserInfoRole,
  EmployeeResponse,
  DepartmentResponse,
  DesignationResponse,
  LocationResponse,
  LeaveRequestResponse,
  AttendanceLogResponse,
  PayslipResponse,
} from '@/api/endpoints/alfTekProMultiTenantHRMSAPI.schemas';

/**
 * User roles
 */
export type UserRole = 'SA' | 'TA' | 'MGR' | 'PA' | 'EMP';

/**
 * Employee status
 */
export type EmployeeStatus = 'Active' | 'OnLeave' | 'OnSuspension' | 'Exited';

/**
 * Attendance status
 */
export type AttendanceStatus = 'Present' | 'Absent' | 'Late' | 'HalfDay';

/**
 * Leave request status
 */
export type LeaveRequestStatus = 'Pending' | 'Approved' | 'Rejected' | 'Cancelled';

/**
 * Payroll run status
 */
export type PayrollRunStatus = 'Draft' | 'Processed' | 'Finalized';

/**
 * Salary component type
 */
export type SalaryComponentType = 'Earning' | 'Deduction';

/**
 * Asset status
 */
export type AssetStatus = 'Available' | 'Assigned' | 'UnderMaintenance' | 'Disposed';

/**
 * User task status
 */
export type UserTaskStatus = 'Pending' | 'Actioned' | 'Expired';

/**
 * User task priority
 */
export type UserTaskPriority = 'Low' | 'Normal' | 'High';

/**
 * Layout direction (for RTL support)
 */
export type LayoutDirection = 'ltr' | 'rtl';

/**
 * Region codes
 */
export type RegionCode = 'UAE' | 'USA' | 'IND';
