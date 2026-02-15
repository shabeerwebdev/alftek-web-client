import type { UserRole } from '@/types';
import { ROUTES } from '@/lib/constants';
import {
  LayoutDashboard,
  Users,
  Building2,
  MapPin,
  Briefcase,
  Clock,
  Calendar,
  DollarSign,
  Package,
  CheckSquare,
  Settings,
  User,
  FileText,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

/**
 * Menu item definition
 */
export interface MenuItem {
  key: string;
  label: string;
  icon: LucideIcon;
  path: string;
  roles: UserRole[];
  children?: MenuItem[];
}

/**
 * Menu configuration by role
 */
export const MENU_ITEMS: MenuItem[] = [
  {
    key: 'dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    path: ROUTES.DASHBOARD,
    roles: ['SA', 'TA', 'MGR', 'PA', 'EMP'],
  },
  
  // Core HR (TA, MGR)
  {
    key: 'employees',
    label: 'Employees',
    icon: Users,
    path: ROUTES.EMPLOYEES,
    roles: ['SA', 'TA', 'MGR'],
  },
  {
    key: 'departments',
    label: 'Departments',
    icon: Building2,
    path: ROUTES.DEPARTMENTS,
    roles: ['SA', 'TA', 'MGR'],
  },
  {
    key: 'designations',
    label: 'Designations',
    icon: Briefcase,
    path: ROUTES.DESIGNATIONS,
    roles: ['SA', 'TA', 'MGR'],
  },
  {
    key: 'locations',
    label: 'Locations',
    icon: MapPin,
    path: ROUTES.LOCATIONS,
    roles: ['SA', 'TA', 'MGR'],
  },
  
  // Workforce (TA, MGR, EMP)
  {
    key: 'attendance',
    label: 'Attendance',
    icon: Clock,
    path: ROUTES.ATTENDANCE,
    roles: ['SA', 'TA', 'MGR'],
  },
  {
    key: 'attendance-clock',
    label: 'Clock In/Out',
    icon: Clock,
    path: ROUTES.ATTENDANCE_CLOCK,
    roles: ['EMP'],
  },
  {
    key: 'shifts',
    label: 'Shifts',
    icon: Calendar,
    path: ROUTES.SHIFTS,
    roles: ['SA', 'TA', 'MGR'],
  },
  {
    key: 'rosters',
    label: 'Rosters',
    icon: Calendar,
    path: ROUTES.ROSTERS,
    roles: ['SA', 'TA', 'MGR'],
  },
  
  // Leave (TA, MGR, EMP)
  {
    key: 'leave',
    label: 'Leave Management',
    icon: Calendar,
    path: ROUTES.LEAVE_REQUESTS,
    roles: ['SA', 'TA', 'MGR'],
    children: [
      {
        key: 'leave-types',
        label: 'Leave Types',
        icon: Calendar,
        path: ROUTES.LEAVE_TYPES,
        roles: ['SA', 'TA'],
      },
      {
        key: 'leave-balances',
        label: 'Leave Balances',
        icon: Calendar,
        path: ROUTES.LEAVE_BALANCES,
        roles: ['SA', 'TA', 'MGR'],
      },
      {
        key: 'leave-requests',
        label: 'Leave Requests',
        icon: Calendar,
        path: ROUTES.LEAVE_REQUESTS,
        roles: ['SA', 'TA', 'MGR'],
      },
    ],
  },
  {
    key: 'my-leave',
    label: 'My Leave',
    icon: Calendar,
    path: ROUTES.LEAVE_APPLY,
    roles: ['EMP'],
    children: [
      {
        key: 'leave-apply',
        label: 'Apply for Leave',
        icon: Calendar,
        path: ROUTES.LEAVE_APPLY,
        roles: ['EMP'],
      },
      {
        key: 'leave-my-requests',
        label: 'My Requests',
        icon: Calendar,
        path: ROUTES.LEAVE_MY_REQUESTS,
        roles: ['EMP'],
      },
    ],
  },
  
  // Payroll (TA, PA, EMP)
  {
    key: 'payroll',
    label: 'Payroll',
    icon: DollarSign,
    path: ROUTES.PAYROLL_RUNS,
    roles: ['SA', 'TA', 'PA'],
    children: [
      {
        key: 'payroll-components',
        label: 'Components',
        icon: DollarSign,
        path: ROUTES.PAYROLL_COMPONENTS,
        roles: ['SA', 'TA', 'PA'],
      },
      {
        key: 'payroll-structures',
        label: 'Structures',
        icon: DollarSign,
        path: ROUTES.PAYROLL_STRUCTURES,
        roles: ['SA', 'TA', 'PA'],
      },
      {
        key: 'payroll-runs',
        label: 'Payroll Runs',
        icon: DollarSign,
        path: ROUTES.PAYROLL_RUNS,
        roles: ['SA', 'TA', 'PA'],
      },
    ],
  },
  {
    key: 'my-payslips',
    label: 'My Payslips',
    icon: FileText,
    path: ROUTES.PAYROLL_MY_PAYSLIPS,
    roles: ['EMP'],
  },
  
  // Assets (TA, MGR, EMP)
  {
    key: 'assets',
    label: 'Assets',
    icon: Package,
    path: ROUTES.ASSETS,
    roles: ['SA', 'TA', 'MGR'],
  },
  {
    key: 'my-assets',
    label: 'My Assets',
    icon: Package,
    path: ROUTES.MY_ASSETS,
    roles: ['EMP'],
  },
  
  // Action Center (TA, MGR)
  {
    key: 'action-center',
    label: 'Action Center',
    icon: CheckSquare,
    path: ROUTES.ACTION_CENTER,
    roles: ['SA', 'TA', 'MGR'],
  },
  
  // Platform Admin (SA only)
  {
    key: 'admin',
    label: 'Platform Admin',
    icon: Settings,
    path: ROUTES.ADMIN_TENANTS,
    roles: ['SA'],
    children: [
      {
        key: 'admin-tenants',
        label: 'Tenants',
        icon: Building2,
        path: ROUTES.ADMIN_TENANTS,
        roles: ['SA'],
      },
      {
        key: 'admin-regions',
        label: 'Regions',
        icon: MapPin,
        path: ROUTES.ADMIN_REGIONS,
        roles: ['SA'],
      },
      {
        key: 'admin-form-templates',
        label: 'Form Templates',
        icon: FileText,
        path: ROUTES.ADMIN_FORM_TEMPLATES,
        roles: ['SA'],
      },
    ],
  },
  
  // Self-service (EMP)
  {
    key: 'my-profile',
    label: 'My Profile',
    icon: User,
    path: ROUTES.MY_PROFILE,
    roles: ['EMP'],
  },
];

/**
 * Filter menu items by user role
 */
export function getMenuItemsByRole(role: UserRole): MenuItem[] {
  return MENU_ITEMS.filter((item) => item.roles.includes(role)).map((item) => ({
    ...item,
    children: item.children?.filter((child) => child.roles.includes(role)),
  }));
}
