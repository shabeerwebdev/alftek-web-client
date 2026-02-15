# AlfTekPro HRMS - UI Development Handout

> **Purpose**: This document provides everything a UI development AI agent needs to build the React/Next.js frontend for AlfTekPro Multi-Tenant HRMS. Use `openapi.yaml` for Orval code generation. This document covers architecture, patterns, and implementation guidance.

---

## 1. Project Overview

AlfTekPro is a **multi-tenant HRMS** supporting 3 regions: UAE, USA, and India. Backend is .NET 8 REST API with PostgreSQL.

### Key Architectural Decisions

- **Multi-tenancy**: Each tenant is isolated by `tenantId` embedded in the JWT token. The backend filters all data automatically - the frontend **never** passes tenantId.
- **Region-aware**: Each tenant belongs to a region (UAE/USA/IND) which affects:
  - **RTL/LTR layout**: UAE uses RTL (Arabic), USA/India use LTR
  - **Currency**: AED, USD, INR
  - **Date format**: Varies by region
  - **Language**: ar, en, hi
  - **Timezone**: Asia/Dubai, America/New_York, Asia/Kolkata
  - **Dynamic form fields**: Region-specific fields (e.g., Emirates ID for UAE, PAN for India, SSN for USA) stored as JSONB, rendered from form templates
- **Role-based UI**: 5 roles determine what the user sees:
  - **SA** (Super Admin): Platform-level, manages tenants, regions, form templates
  - **TA** (Tenant Admin): Full tenant access, manages all modules
  - **MGR** (Manager): Manages team, approves leaves/attendance
  - **PA** (Payroll Admin): Manages payroll, salary structures
  - **EMP** (Employee): Self-service (own profile, leave, attendance, payslips)

---

## 2. Tech Stack Recommendation

| Layer | Technology | Notes |
|-------|-----------|-------|
| Framework | **Next.js 14+ (App Router)** | SSR for initial load, client components for interactivity |
| Language | **TypeScript** | Strict mode |
| API Client | **Orval** | Auto-generate from `openapi.yaml` with react-query hooks |
| State Management | **TanStack Query (React Query)** | Server state via Orval-generated hooks |
| Forms | **React Hook Form + Zod** | Validation mirrors backend FluentValidation rules |
| UI Components | **Ant Design** | Accessible, customizable, RTL-compatible |
| Icons | **Lucide React** | Accessible, customizable, RTL-compatible |
| Tables | **TanStack Table** | For employee lists, payroll, attendance grids |
| Charts | **Recharts or Tremor** | Dashboard analytics |
| i18n | **next-intl** | Arabic, English, Hindi |
| Date Handling | **date-fns** with timezone support | Handle region timezones |
| Auth | **JWT in httpOnly cookies or secure localStorage** | With refresh token rotation |

---

## 3. API Integration

### Base URL

```
Development: http://localhost:5001/api
Production:  https://api.alftekpro.com/api
```

**CRITICAL**: All API routes are prefixed with `/api/`. Example: `/api/employees`, `/api/auth/login`.

### Response Wrapper

Every API response follows this shape:

```typescript
interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
```

Always read `response.data.data` for the actual payload (axios response.data → api wrapper.data → actual data).

### Error Response

```typescript
interface ErrorResponse {
  success: false;
  message: string;
  errorCode?: string;    // i18n key
  errors?: Record<string, string>;  // field-level validation errors
}
```

Map `errors` object to form field errors in React Hook Form.

### Authentication Flow

1. **Login**: `POST /api/auth/login` with `{ email, password }` → Returns `{ token, refreshToken, expiresAt, user }`
2. **Store token**: Set `Authorization: Bearer <token>` header on all requests
3. **Refresh**: When 401 received, call `POST /api/auth/refresh` with `{ refreshToken }` → Returns new tokens
4. **Logout**: `POST /api/auth/logout` with optional `{ refreshToken }`

### Orval Configuration

```typescript
// orval.config.ts
export default {
  hrms: {
    input: './openapi.yaml',
    output: {
      mode: 'tags-split',
      target: './src/api/generated',
      schemas: './src/api/models',
      client: 'react-query',
      override: {
        mutator: {
          path: './src/api/axios-instance.ts',
          name: 'customInstance',
        },
      },
    },
  },
};
```

### Axios Instance

```typescript
// src/api/axios-instance.ts
import axios from 'axios';

const instance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
});

instance.interceptors.request.use((config) => {
  const token = getAccessToken(); // from your auth store
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

instance.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      const newToken = await refreshAccessToken();
      if (newToken) {
        error.config.headers.Authorization = `Bearer ${newToken}`;
        return instance(error.config);
      }
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const customInstance = <T>(config: AxiosRequestConfig): Promise<T> => {
  const promise = instance(config).then(({ data }) => data);
  return promise;
};
```

---

## 4. Route Structure & Page Map

```
/                           → Redirect to /dashboard or /login
/login                      → Public - Login page
/onboard                    → Public - Tenant registration

/dashboard                  → Protected - Role-based dashboard

# Core HR (TA, MGR)
/employees                  → Employee list with filters
/employees/new              → Create employee form
/employees/[id]             → Employee detail/profile
/employees/[id]/edit        → Edit employee form
/departments                → Department list + hierarchy view
/designations               → Designation list
/locations                  → Location list

# Workforce (TA, MGR)
/shifts                     → Shift master list
/rosters                    → Employee roster management
/attendance                 → Attendance logs with calendar view

# Workforce (EMP self-service)
/attendance/clock           → Clock-in/out for current employee

# Leave (TA, MGR)
/leave/types                → Leave type configuration
/leave/balances             → Leave balance overview
/leave/requests             → Leave request list with approve/reject

# Leave (EMP self-service)
/leave/apply                → Apply for leave
/leave/my-requests          → Own leave history

# Payroll (TA, PA)
/payroll/components         → Salary component setup
/payroll/structures         → Salary structure builder
/payroll/runs               → Payroll run management
/payroll/payslips/[runId]   → Payslip list for a run

# Payroll (EMP self-service)
/payroll/my-payslips        → Own payslips

# Workflow (TA, MGR)
/action-center              → Unified task/approval center

# Assets (TA, MGR)
/assets                     → Asset inventory
/assets/[id]                → Asset detail with assignment history

# Platform (SA only)
/admin/tenants              → Tenant management
/admin/regions              → Region configuration
/admin/form-templates       → Dynamic form template editor

# Self-Service (EMP)
/my-profile                 → Own employee profile
/my-attendance              → Own attendance history
/my-leave                   → Own leave balance & requests
/my-payslips                → Own payslips
/my-assets                  → Own assigned assets
```

---

## 5. Module-by-Module Implementation Guide

### 5.1 Authentication Module

**Endpoints**: `/api/auth/login`, `/api/auth/refresh`, `/api/auth/logout`

**Login Page**:
- Email + Password form
- On success: store token, refreshToken, user info
- Redirect based on role: SA → `/admin/tenants`, TA/MGR → `/dashboard`, EMP → `/my-profile`

**Auth Context**:
```typescript
interface AuthContext {
  user: {
    id: string;
    email: string;
    role: 'SA' | 'TA' | 'MGR' | 'PA' | 'EMP';
    tenantId?: string;
  } | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
}
```

**Tenant Onboarding** (`/onboard`):
- Public self-service tenant registration
- Steps: 1) Org details + subdomain + region 2) Admin user details 3) Confirmation
- Real-time subdomain check: `GET /api/tenants/check-domain/{subdomain}` (path param, NOT query)
- Region dropdown: `GET /api/regions`
- Submit: `POST /api/tenants/onboard`
- **Note**: Request uses `RegionId` (Guid), NOT `regionCode` string

### 5.2 Dashboard

Role-based widgets:
- **TA/MGR**: Employee count, pending leave requests, today's attendance, upcoming payroll
- **EMP**: Leave balance summary, today's clock-in status, recent payslips
- **PA**: Payroll run status, pending payroll actions

Aggregate from:
- `GET /api/employees` (count)
- `GET /api/leaverequests/pending` (pending count)
- `GET /api/attendancelogs?fromDate=today&toDate=today`
- `GET /api/usertasks?status=Pending`

### 5.3 Employee Management

**List Page** (`/employees`):
- Filterable table: status, department, designation, location dropdowns
- Columns: Code, FullName, Email, DepartmentName, DesignationTitle, Status
- Click row → detail page

**Detail Page** (`/employees/[id]`):
- All EmployeeResponse fields displayed
- Tabs: Profile | Attendance | Leave | Payslips | Assets
- Dynamic data section: Render region-specific fields from `dynamicData` using `GET /api/formtemplates/schema?regionId=...&module=ONBOARDING`

**Create/Edit Form**:
- Fixed fields: EmployeeCode, FirstName, LastName, Email, Phone, DateOfBirth, Gender, JoiningDate, Status
- Dropdown fields populated from: `/api/departments`, `/api/designations`, `/api/locations`, `/api/employees` (for manager)
- Dynamic fields: Fetch form schema and render dynamically. Store values in `dynamicData` dictionary.

**IMPORTANT**: Employee response uses **flat structure** (not nested). Fields like `DepartmentId`, `DepartmentName`, `DesignationId`, `DesignationTitle` are top-level properties. There is NO `currentJob` nested object.

### 5.4 Department Management

- Tree/hierarchy view: `GET /api/departments/hierarchy`
- Flat list: `GET /api/departments`
- Children of a parent: `GET /api/departments/{parentId}/children`
- CRUD with parent department picker for nesting
- Shows `EmployeeCount` and `ChildDepartmentCount`

### 5.5 Shift & Roster Management

**Shifts** (`/shifts`):
- Simple CRUD table
- Time display uses `StartTimeFormatted` / `EndTimeFormatted` (pre-formatted strings)
- Request sends `StartTime`/`EndTime` as TimeSpan strings (e.g., "09:00:00")

**Rosters** (`/rosters`):
- Assign shifts: `POST /api/employeerosters` with `{ employeeId, shiftId, effectiveDate }`
- View current: `GET /api/employeerosters/employee/{id}/current`
- Filter by employee/shift/date: `GET /api/employeerosters?employeeId=...&shiftId=...`

### 5.6 Attendance Module

**Manager View** (`/attendance`):
- Table with date range filter, employee filter, status filter, late filter
- Columns: Employee, Date, Clock In, Clock Out, Total Hours, Status, Late, Regularized
- Regularize: `POST /api/attendancelogs/{id}/regularize` with `{ reason }` (min 10 chars)

**Employee Self-Service** (`/attendance/clock`):
- Big clock-in/clock-out button
- Request browser geolocation → pass `latitude`/`longitude` to clock-in
- Today's status: `GET /api/attendancelogs/employee/{myId}/today`
- Clock-in: `POST /api/attendancelogs/clock-in` with `{ employeeId, latitude?, longitude? }`
- Clock-out: `POST /api/attendancelogs/clock-out` with `{ employeeId }`

### 5.7 Leave Management

**Leave Types** (TA only): CRUD table - name, code, maxDaysPerYear, isCarryForward, requiresApproval

**Leave Balances** (TA/MGR):
- Grid: Employee x Leave Type showing Accrued/Used/Balance/UsedPercentage
- Initialize for year: `POST /api/leavebalances/initialize/{year}`
- Employee-specific: `GET /api/leavebalances/employee/{employeeId}/year/{year}`

**Apply for Leave** (EMP):
- Leave type dropdown (populated from employee's balances)
- Date range picker (StartDate, EndDate)
- Reason field
- **DaysCount is calculated server-side** - do NOT send it
- Submit: `POST /api/leaverequests`

**Approval Queue** (MGR):
- List: `GET /api/leaverequests/pending`
- **Single endpoint for approve/reject**: `POST /api/leaverequests/{id}/process` with `{ approved: true/false, comments: "..." }`
- There are NO separate `/approve` and `/reject` endpoints

**Cancel Leave** (EMP): `POST /api/leaverequests/{id}/cancel` (no body)

### 5.8 Payroll Module

**Salary Components** (TA/PA):
- CRUD for earnings and deductions
- Filter shortcuts: `GET /api/salarycomponents/earnings`, `GET /api/salarycomponents/deductions`
- Each component has: Name, Code, Type (Earning/Deduction), IsTaxable, IsActive

**Salary Structures** (TA/PA):
- Builder UI: Name + list of components with amount and calculation type
- `ComponentsJson` is a **JSON string**: `[{"componentId":"guid","amount":5000,"calculationType":"Fixed"}]`
- Preview: `GET /api/salarystructures/{id}/calculate?workingDays=22&presentDays=20`
- Response includes parsed `Components` array with resolved names

**Payroll Runs** (TA/PA):
- Create: `POST /api/payrollruns` with `{ month, year }`
- Process: `POST /api/payrollruns/{id}/process` (generates payslips)
- Status flow: **Draft → Processed → Finalized**
- View payslips for run: `GET /api/payslips/run/{runId}`

**Payslips**:
- Breakdown display: Earnings table + Deductions table + Net Pay
- `Breakdown` has `{ earnings: [{code, name, amount, calculationNote?}], deductions: [...] }`
- `BreakdownJson` is the raw JSON string; `Breakdown` is the parsed version
- Employee's own: `GET /api/payslips/employee/{employeeId}`

### 5.9 Action Center / Workflow

- Unified inbox: `GET /api/usertasks?status=Pending`
- Group by `entityType` (LEAVE, ATTENDANCE, ASSET)
- Action: `POST /api/usertasks/{id}/action` with `{ action: "Complete" | "Dismiss" }`
- Deep link via `actionUrl` field
- Sidebar badge: count of pending tasks
- Pending by user: `GET /api/usertasks/pending/{ownerUserId}`

### 5.10 Asset Management

- Inventory list with status filter: Available, Assigned, UnderMaintenance, Disposed
- Shows `CurrentAssigneeName` and `CurrentAssigneeId` on each asset
- Assign: `POST /api/assets/{id}/assign` with `{ employeeId, assignedCondition? }`
- Return: `POST /api/assets/{id}/return` with `{ returnedCondition?, returnNotes? }`
- History: `GET /api/assets/{id}/history` returns list of assignment records

### 5.11 Form Templates (SA only)

- JSON schema editor for region-specific dynamic fields
- Filter by region and module: `GET /api/formtemplates?regionId=...&module=...`
- Get specific schema: `GET /api/formtemplates/schema?regionId=...&module=...`
- Used by employee create/edit to render the dynamic data section

---

## 6. UI/UX Guidelines

### RTL Support
- UAE region uses RTL. Set `dir="rtl"` on root element
- shadcn/ui supports RTL natively
- Store direction from region: `region.direction` ("ltr" or "rtl")
- Test all layouts in both directions

### Data Display
- Use region's `dateFormat` for all date displays
- Use region's `currencyCode` for monetary values
- Use region's `timezone` for time displays
- Many responses include pre-formatted strings (`DateFormatted`, `StartTimeFormatted`, `MonthYearDisplay`) - use these for display

### Loading & Error States
- Skeleton loaders for tables and detail pages
- Inline spinners for actions (approve, clock-in)
- Optimistic updates for quick actions
- Toast notifications for action results
- Full-page error states for 404/500

### Responsive Design
- Mobile-first for employee self-service (clock-in, leave apply, payslips)
- Desktop-optimized for admin dashboards, tables, payroll

---

## 7. Enum Reference

```typescript
type EmployeeStatus = 'Active' | 'OnLeave' | 'OnSuspension' | 'Exited';
type AttendanceStatus = 'Present' | 'Absent' | 'Late' | 'HalfDay';
type LeaveRequestStatus = 'Pending' | 'Approved' | 'Rejected' | 'Cancelled';
type PayrollRunStatus = 'Draft' | 'Processed' | 'Finalized';
type SalaryComponentType = 'Earning' | 'Deduction';
type UserRole = 'SA' | 'TA' | 'MGR' | 'PA' | 'EMP';
type AssetStatus = 'Available' | 'Assigned' | 'UnderMaintenance' | 'Disposed';
type UserTaskStatus = 'Pending' | 'Actioned' | 'Expired';
type UserTaskPriority = 'Low' | 'Normal' | 'High';
type LayoutDirection = 'ltr' | 'rtl';
```

---

## 8. Role-Based Access Matrix

| Feature | SA | TA | MGR | PA | EMP |
|---------|:--:|:--:|:---:|:--:|:---:|
| Tenant Management | CRUD | View own | - | - | - |
| Region Management | CRUD | - | - | - | - |
| Form Templates | CRUD | - | - | - | - |
| Employee CRUD | - | CRUD | CRUD | - | - |
| Employee View | - | All | Team | - | Own |
| Department CRUD | - | CRUD | CRUD | - | - |
| Designation CRUD | - | CRUD | CRUD | - | - |
| Location CRUD | - | CRUD | CRUD | - | - |
| Shift CRUD | - | CRUD | CRUD | - | - |
| Roster Assign | - | Yes | Yes | - | - |
| Attendance View All | - | Yes | Yes | - | - |
| Attendance Clock In/Out | - | - | - | - | Yes |
| Leave Type Config | - | CRUD | - | - | - |
| Leave Balance Mgmt | - | Yes | Yes | - | - |
| Leave Apply | - | - | - | - | Yes |
| Leave Approve/Reject | - | Yes | Yes | - | - |
| Salary Components | - | CRUD | - | CRUD | - |
| Salary Structures | - | CRUD | - | CRUD | - |
| Payroll Runs | - | Yes | - | Yes | - |
| Payslip View All | - | Yes | Yes | Yes | - |
| Payslip View Own | - | - | - | - | Yes |
| Asset CRUD | - | CRUD | CRUD | - | - |
| Asset Assign/Return | - | Yes | Yes | - | - |
| Action Center | - | Yes | Yes | - | - |

---

## 9. Important API Behaviors & Gotchas

1. **No pagination yet**: Most list endpoints return full arrays. Plan for future pagination support.

2. **DaysCount is server-calculated**: `LeaveRequestRequest` does NOT include `daysCount`. Server calculates from StartDate/EndDate.

3. **Job history is internal**: Updating employee department/designation/location auto-creates job history (SCD Type 2). No separate job history endpoints exist.

4. **Formatted fields**: Many responses include pre-formatted strings (`DateFormatted`, `StartTimeFormatted`, `MonthYearDisplay`). Use these for display.

5. **Tenant context is automatic**: JWT contains `tenant_id`. All queries auto-filtered. Never pass tenantId.

6. **check-domain uses PATH param**: `GET /api/tenants/check-domain/{subdomain}` - subdomain is in the URL path, not query string.

7. **Leave approval is a single endpoint**: `POST /api/leaverequests/{id}/process` with `{ approved: bool, comments?: string }`. No separate approve/reject endpoints.

8. **ComponentsJson is a string**: In salary structures, `ComponentsJson` is a raw JSON string in requests. The response includes both the raw string and a parsed `Components` array.

9. **Onboarding uses RegionId (Guid)**: Not a region code string. Fetch regions first, then pass the Guid.

10. **Controller route names**: Routes use ASP.NET `[controller]` convention - they match the controller class name minus "Controller". Key mappings:
    - Shifts → `/api/shiftmasters` (not `/api/shifts`)
    - Roster → `/api/employeerosters` (not `/api/roster`)
    - Attendance → `/api/attendancelogs` (not `/api/attendance`)
    - Tasks → `/api/usertasks` (not `/api/tasks`)
    - Leave Types → `/api/leavetypes` (not `/api/leave/types`)
    - Leave Balances → `/api/leavebalances` (not `/api/leave/balances`)
    - Leave Requests → `/api/leaverequests` (not `/api/leave/requests`)
    - Payroll Components → `/api/salarycomponents` (not `/api/payroll/components`)
    - Payroll Structures → `/api/salarystructures` (not `/api/payroll/structures`)
    - Payroll Runs → `/api/payrollruns` (not `/api/payroll/run`)
    - Payslips → `/api/payslips` (not `/api/payroll/payslips`)
    - Forms → `/api/formtemplates` (not `/api/forms`)

---

## 10. Quick Start Checklist

- [ ] Set up Next.js project with TypeScript, Tailwind, shadcn/ui
- [ ] Configure Orval with `openapi.yaml` to generate API client + react-query hooks
- [ ] Build auth flow (login, token storage, refresh interceptor, route guards)
- [ ] Create layout shell (sidebar navigation with role-based menu items)
- [ ] Build employee CRUD (most complex module - validates the pattern)
- [ ] Build leave request flow (tests approval workflow pattern)
- [ ] Build attendance clock-in/out (tests geolocation + real-time)
- [ ] Build payroll pipeline (components → structures → runs → payslips)
- [ ] Build action center (unified approvals)
- [ ] Add RTL support and i18n
- [ ] Build dashboard with aggregated data widgets
- [ ] Test all role-based visibility
