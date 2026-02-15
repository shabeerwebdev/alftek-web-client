# AlfTekPro HRMS - Client Application

Multi-tenant HRMS system frontend built with Next.js 15, TypeScript, and Ant Design.

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ (recommended: Node 24)
- npm or yarn
- Backend API running (default: http://localhost:5001/api)

### Installation

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local and set NEXT_PUBLIC_API_BASE_URL

# Generate API client from OpenAPI spec
npm run generate:api

# Start development server
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

## 📁 Project Structure

```
client/
├── app/                          # Next.js App Router pages
│   ├── (auth)/                   # Public auth pages
│   │   └── login/
│   ├── (app)/                    # Protected app pages
│   │   ├── dashboard/
│   │   ├── employees/
│   │   └── ...
│   ├── layout.tsx                # Root layout with providers
│   └── page.tsx                  # Home page (redirects)
├── src/
│   ├── api/                      # Generated API client (Orval)
│   │   ├── client/               # Axios instance
│   │   ├── endpoints/            # Generated hooks by tag
│   │   └── schemas/              # Generated Zod schemas
│   ├── components/
│   │   ├── layout/               # Layout components
│   │   │   └── app-layout.tsx    # Main app layout
│   │   └── ui/                   # Reusable UI components
│   │       ├── page-header.tsx
│   │       └── status-badge.tsx
│   ├── config/
│   │   ├── menu-config.ts        # Navigation menu by role
│   │   └── query-client.ts       # TanStack Query config
│   ├── hooks/
│   │   └── use-auth.ts           # Auth hook
│   ├── lib/
│   │   ├── constants.ts          # App constants
│   │   ├── error-handler.ts      # Error utilities
│   │   ├── format.ts             # Formatting utilities
│   │   └── token-manager.ts      # JWT token management
│   ├── stores/
│   │   └── auth-store.ts         # Zustand auth store
│   └── types/
│       └── index.ts              # TypeScript types
├── middleware.ts                 # Next.js middleware (auth)
├── orval.config.ts               # API client generation config
└── openapi.yaml                  # Backend API specification
```

## 🔑 Authentication

The app uses JWT-based authentication with automatic token refresh:

1. **Login**: POST `/api/auth/login` → Returns access token + refresh token
2. **Token Storage**: Tokens stored in localStorage via `tokenManager`
3. **Auto Injection**: Axios interceptor adds `Authorization: Bearer <token>` to all requests
4. **Auto Refresh**: On 401 error, automatically calls `/api/auth/refresh` and retries request
5. **Route Protection**: Middleware redirects unauthenticated users to `/login`

### User Roles

- **SA** (Super Admin): Platform management, tenant management
- **TA** (Tenant Admin): Full tenant access, all modules
- **MGR** (Manager): Team management, approvals
- **PA** (Payroll Admin): Payroll management
- **EMP** (Employee): Self-service only

## 🎨 UI Components

Built with **Ant Design** for:
- ✅ Built-in RTL support (Arabic)
- ✅ Comprehensive component library
- ✅ Accessibility features
- ✅ Professional design system

### Key Components

- **AppLayout**: Main authenticated layout with sidebar + header
- **PageHeader**: Consistent page headers with breadcrumbs
- **StatusBadge**: Color-coded status indicators
- **DataTable**: Ant Design Table with pagination, filters, sorting

## 📡 API Integration

API client auto-generated from `openapi.yaml` using **Orval**:

```typescript
// Example: Fetch all employees
import { useGetAllEmployees } from '@/api/endpoints/employees/employees';

function EmployeesPage() {
  const { data, isLoading, error } = useGetAllEmployees({
    status: 'Active',
  });
  
  // data is already unwrapped from ApiResponse<T> wrapper
  const employees = data; // EmployeeResponse[]
}
```

### Response Unwrapping

Backend wraps all responses in `{ success, message, data }`. The axios instance automatically unwraps this, so generated hooks return just the `data` field.

## 🌍 Multi-Region Support

The app supports 3 regions with different configurations:

| Region | Currency | Date Format | Timezone | Language | Direction |
|--------|----------|-------------|----------|----------|-----------|
| UAE | AED | dd/MM/yyyy | Asia/Dubai | Arabic (ar) | RTL |
| USA | USD | MM/dd/yyyy | America/New_York | English (en) | LTR |
| India | INR | dd/MM/yyyy | Asia/Kolkata | Hindi (hi) | LTR |

## 🛠️ Development

### Available Scripts

```bash
npm run dev          # Start dev server with Turbopack
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run type-check   # TypeScript type checking
npm run generate:api # Regenerate API client from openapi.yaml
```

### Adding a New Page

1. Create page in `app/(app)/your-page/page.tsx`
2. Wrap with `<AppLayout>` component
3. Add route to `src/lib/constants.ts`
4. Add menu item to `src/config/menu-config.ts` with role access

### Using Generated API Hooks

```typescript
// Query (GET)
const { data, isLoading } = useGetEmployeeById({ id: '123' });

// Mutation (POST/PUT/DELETE)
const createMutation = useCreateEmployee({
  mutation: {
    onSuccess: (data) => {
      showSuccessToast('Employee created!');
    },
    onError: (error) => {
      showErrorToast(error);
    },
  },
});

createMutation.mutate({
  data: { firstName: 'John', lastName: 'Doe', ... }
});
```

## 🔒 Environment Variables

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:5001/api
```

## 📚 Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript (strict mode)
- **UI Library**: Ant Design
- **Icons**: Lucide React, Ant Design Icons
- **API Client**: Orval (auto-generated from OpenAPI)
- **Data Fetching**: TanStack Query (React Query)
- **Forms**: React Hook Form + Zod
- **State Management**: Zustand (auth store)
- **Styling**: Tailwind CSS + Ant Design
- **Date Handling**: date-fns
- **Notifications**: react-hot-toast

## 🎯 Next Steps for Development Team

1. **Backend Connection**: Ensure backend API is running and accessible
2. **Test Login**: Use test credentials to verify auth flow
3. **Build Screens**: Use example pages as templates
   - Login page: `app/(auth)/login/page.tsx`
   - Dashboard: `app/(app)/dashboard/page.tsx`
   - List page: `app/(app)/employees/page.tsx`
4. **API Integration**: All hooks are pre-generated in `src/api/endpoints/`
5. **Add Features**: Follow the established patterns for consistency

## 📖 Documentation

- [UI Development Handout](./UI-DEVELOPMENT-HANDOUT.md) - Comprehensive guide
- [OpenAPI Spec](./openapi.yaml) - Backend API documentation

## 🐛 Troubleshooting

### "Cannot find module 'antd'"
Run `npm install` to install dependencies.

### API calls failing with CORS errors
Check that `NEXT_PUBLIC_API_BASE_URL` is set correctly and backend allows CORS from localhost:3000.

### Token refresh not working
Verify backend `/api/auth/refresh` endpoint is working and returns correct response format.

### TypeScript errors in generated files
Run `npm run generate:api` to regenerate API client from latest OpenAPI spec.

## 📄 License

Proprietary - AlfTekPro
