/**
 * Application constants
 */

/**
 * Route paths
 */
export const ROUTES = {
  // Public routes
  HOME: '/',
  LOGIN: '/login',
  ONBOARD: '/onboard',
  
  // Protected routes
  DASHBOARD: '/dashboard',
  
  // Employee management
  EMPLOYEES: '/employees',
  EMPLOYEES_NEW: '/employees/new',
  EMPLOYEES_DETAIL: (id: string) => `/employees/${id}`,
  EMPLOYEES_EDIT: (id: string) => `/employees/${id}/edit`,
  
  // Organization structure
  DEPARTMENTS: '/departments',
  DESIGNATIONS: '/designations',
  LOCATIONS: '/locations',
  
  // Workforce management
  SHIFTS: '/shifts',
  ROSTERS: '/rosters',
  ATTENDANCE: '/attendance',
  ATTENDANCE_CLOCK: '/attendance/clock',
  
  // Leave management
  LEAVE_TYPES: '/leave/types',
  LEAVE_BALANCES: '/leave/balances',
  LEAVE_REQUESTS: '/leave/requests',
  LEAVE_APPLY: '/leave/apply',
  LEAVE_MY_REQUESTS: '/leave/my-requests',
  
  // Payroll
  PAYROLL_COMPONENTS: '/payroll/components',
  PAYROLL_STRUCTURES: '/payroll/structures',
  PAYROLL_RUNS: '/payroll/runs',
  PAYROLL_PAYSLIPS: (runId: string) => `/payroll/payslips/${runId}`,
  PAYROLL_MY_PAYSLIPS: '/payroll/my-payslips',
  
  // Workflow
  ACTION_CENTER: '/action-center',
  
  // Assets
  ASSETS: '/assets',
  ASSETS_DETAIL: (id: string) => `/assets/${id}`,
  
  // Platform admin (SA only)
  ADMIN_TENANTS: '/admin/tenants',
  ADMIN_REGIONS: '/admin/regions',
  ADMIN_FORM_TEMPLATES: '/admin/form-templates',
  
  // Self-service (EMP)
  MY_PROFILE: '/my-profile',
  MY_ATTENDANCE: '/my-attendance',
  MY_LEAVE: '/my-leave',
  MY_PAYSLIPS: '/my-payslips',
  MY_ASSETS: '/my-assets',
} as const;

/**
 * Public routes that don't require authentication
 */
export const PUBLIC_ROUTES = [
  ROUTES.LOGIN,
  ROUTES.ONBOARD,
];

/**
 * Default redirect routes by role after login
 */
export const DEFAULT_ROUTE_BY_ROLE = {
  SA: ROUTES.ADMIN_TENANTS,
  TA: ROUTES.DASHBOARD,
  MGR: ROUTES.DASHBOARD,
  PA: ROUTES.DASHBOARD,
  EMP: ROUTES.MY_PROFILE,
} as const;

/**
 * Status badge colors
 */
export const STATUS_COLORS = {
  // Employee status
  Active: 'green',
  OnLeave: 'orange',
  OnSuspension: 'red',
  Exited: 'gray',
  
  // Attendance status
  Present: 'green',
  Absent: 'red',
  Late: 'orange',
  HalfDay: 'blue',
  
  // Leave request status
  Pending: 'orange',
  Approved: 'green',
  Rejected: 'red',
  Cancelled: 'gray',
  
  // Payroll run status
  Draft: 'blue',
  Processed: 'orange',
  Finalized: 'green',
  
  // Asset status
  Available: 'green',
  Assigned: 'blue',
  UnderMaintenance: 'orange',
  Disposed: 'gray',
  
  // Task status
  Actioned: 'green',
  Expired: 'gray',
} as const;

/**
 * Date format patterns by region
 */
export const DATE_FORMATS = {
  UAE: 'dd/MM/yyyy',
  USA: 'MM/dd/yyyy',
  IND: 'dd/MM/yyyy',
} as const;

/**
 * Currency codes by region
 */
export const CURRENCY_CODES = {
  UAE: 'AED',
  USA: 'USD',
  IND: 'INR',
} as const;

/**
 * Timezone by region
 */
export const TIMEZONES = {
  UAE: 'Asia/Dubai',
  USA: 'America/New_York',
  IND: 'Asia/Kolkata',
} as const;
