# ERP Frontend

Enterprise Resource Planning (ERP) Frontend Application built with Next.js,
React, and TypeScript.

## Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the Application](#running-the-application)
- [Project Structure](#project-structure)
- [ERP Modules](#erp-modules)
- [Components Architecture](#components-architecture)
- [Hooks System](#hooks-system)
- [State Management](#state-management)
- [API Service Layer](#api-service-layer)
- [Type System](#type-system)
- [Constants & Configuration](#constants--configuration)
- [Pages & Routing](#pages--routing)
- [Authentication & Permissions](#authentication--permissions)
- [CI/CD Pipeline](#cicd-pipeline)
- [Development Workflow](#development-workflow)
- [Scripts Reference](#scripts-reference)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)

---

## Overview

This is a comprehensive ERP frontend application that provides integrated
business management modules across financial, operational, and human resource
domains. Built with modern web technologies and microservices architecture, it
offers a scalable, maintainable solution for enterprise resource planning.

### Key Features

- **Multi-Module ERP System**: 14 integrated business modules
- **Microservices Architecture**: 15 independent backend services
- **Multi-Language Support**: i18n with language detection
- **Multi-Tenant**: Tenant-based isolation and data security
- **Role-Based Access Control**: Granular permission system
- **Responsive Design**: Mobile-first approach with dark/light themes
- **Real-Time Updates**: Optimistic UI updates with TanStack Query
- **Type-Safe**: End-to-end TypeScript coverage

---

## Architecture

### System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     ERP Frontend (Next.js)                  │
│                                                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐    │
│  │   UI Layer   │  │ State Layer  │  │  API Layer   │    │
│  │              │  │              │  │              │    │
│  │ Components   │◄─┤ Zustand      │◄─┤ Service      │    │
│  │ Pages        │  │ Redux        │  │ Clients      │    │
│  │ Layouts      │  │ TanStack     │  │ (15 clients) │    │
│  └──────────────┘  └──────────────┘  └──────┬───────┘    │
└─────────────────────────────────────────────┼─────────────┘
                                              │
                        ┌─────────────────────┼─────────────────────┐
                        │       API Gateway (Kong)                  │
                        └─────────────────────┬─────────────────────┘
                                              │
        ┌─────────────────────────────────────┼─────────────────────────────────┐
        │                                     │                                 │
   ┌────▼────┐  ┌──────────┐  ┌─────────┐  ┌─┴────────┐  ┌──────────┐  ┌─────┴────┐
   │ Portal  │  │ Inventory│  │   HRM   │  │  Sales   │  │Purchasing│  │Taxation  │
   │ Service │  │ Service  │  │ Service │  │ Service  │  │ Service  │  │ Service  │
   └─────────┘  └──────────┘  └─────────┘  └──────────┘  └──────────┘  └──────────┘

   ┌──────────┐  ┌──────────┐  ┌─────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐
   │ Account  │  │ Account  │  │  Cash   │  │ General  │  │  Fixed   │  │   Mfg    │
   │ Payable  │  │Receivable│  │  Bank   │  │ Ledger   │  │  Asset   │  │ Service  │
   └──────────┘  └──────────┘  └─────────┘  └──────────┘  └──────────┘  └──────────┘
```

### Service Client Infrastructure

The application uses a **ServiceClient** pattern with:

- **Automatic Token Refresh**: Handles 401 errors and refreshes tokens
  transparently
- **Multi-Tenant Headers**: Automatically injects `X-Tenant-ID` header
- **Context Headers**: Injects `X-Module` and `X-Router` for module-specific
  requests
- **Request Queue**: Queues requests during token refresh
- **Type-Safe API**: Strongly typed HTTP methods

### Authentication Flow

```
1. User Login → /api/v1/auth/phantom-login
2. Token Storage → Cookies (access_token, refresh_token)
3. Token Introspection → /api/v1/auth/introspect
4. Permission Store → Zustand store with permissions array
5. Protected Routes → Checked via middleware & AuthGuard
```

---

## Tech Stack

### Core Framework

| Technology   | Version | Description                     |
| ------------ | ------- | ------------------------------- |
| Next.js      | 16.0.10 | React framework with App Router |
| React        | 18.2.0  | UI library                      |
| TypeScript   | 5.9.3   | Type-safe JavaScript            |
| Tailwind CSS | 3.3.6   | Utility-first CSS framework     |

### State Management & Data Fetching

| Technology     | Version | Description                  |
| -------------- | ------- | ---------------------------- |
| Redux Toolkit  | 2.0.1   | Global state management      |
| Zustand        | 5.0.4   | Lightweight state management |
| TanStack Query | 5.20.5  | Server state & caching       |
| Axios          | 1.6.7   | HTTP client                  |

### UI Components

| Technology   | Version | Description                    |
| ------------ | ------- | ------------------------------ |
| Mantine      | 7.17.8  | React component library        |
| Material-UI  | 5.15.21 | Material Design components     |
| Headless UI  | 2.1.5   | Unstyled accessible components |
| ApexCharts   | 4.0.0   | Interactive charts             |
| FullCalendar | 6.1.x   | Calendar component             |
| MapLibre GL  | 5.6.1   | Map visualization              |

### Forms & Validation

| Technology | Version | Description       |
| ---------- | ------- | ----------------- |
| Formik     | 2.2.9   | Form management   |
| Yup        | 1.3.3   | Schema validation |
| Zod        | 4.2.1   | TypeScript schema |

### Developer Tools

| Technology | Version | Description       |
| ---------- | ------- | ----------------- |
| ESLint     | 9.39.2  | Code linting      |
| Prettier   | 3.7.4   | Code formatting   |
| Husky      | 7.0.4   | Git hooks         |
| Jest       | 27.5.1  | Testing framework |

---

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** >= 18.x
- **pnpm** >= 8.x (recommended) or npm/yarn
- **Git**
- **Docker** (optional, for containerized deployment)

### Install pnpm (if not installed)

```bash
npm install -g pnpm
```

---

## Installation

### 1. Clone the Repository

```bash
git clone https://gitlab.iimlab.id/your-org/erp-frontend.git
cd erp-frontend
```

### 2. Install Dependencies

```bash
pnpm install
```

### 3. Setup Environment Variables

Copy the example environment file and configure it:

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```env
# API Configuration
NEXT_PUBLIC_API_URL=https://api.erplabiim.com
NEXT_PUBLIC_API_VERSION=v1

# App Configuration
NEXT_PUBLIC_APP_NAME=ERP System
NEXT_PUBLIC_APP_URL=http://localhost:5051

# Map Configuration (optional)
NEXT_PUBLIC_MAPTILER_KEY=your_maptiler_key
```

### 4. Setup Git Hooks

```bash
pnpm prepare
```

This will setup Husky for pre-commit and pre-push hooks.

---

## Configuration

### Environment Variables

| Variable                   | Description          | Required |
| -------------------------- | -------------------- | -------- |
| `NEXT_PUBLIC_API_URL`      | Backend API base URL | Yes      |
| `NEXT_PUBLIC_API_VERSION`  | API version          | Yes      |
| `NEXT_PUBLIC_APP_NAME`     | Application name     | No       |
| `NEXT_PUBLIC_APP_URL`      | Frontend URL         | No       |
| `NEXT_PUBLIC_MAPTILER_KEY` | MapTiler API key     | No       |

### TypeScript Path Aliases

The project uses path aliases for cleaner imports:

```typescript
// Instead of:
import Button from '../../../components/buttons/Button';

// Use:
import Button from '@/components/buttons/Button';
```

| Alias | Path         |
| ----- | ------------ |
| `@/*` | `./src/*`    |
| `~/*` | `./public/*` |

---

## Running the Application

### Development Mode

```bash
pnpm dev
```

Open [http://localhost:5051](http://localhost:5051) in your browser.

### Production Build

```bash
# Build the application
pnpm build

# Start production server
pnpm start
```

### Type Checking

```bash
pnpm typecheck
```

### Linting

```bash
# Check for linting errors
pnpm lint

# Fix linting errors automatically
pnpm lint:fix

# Strict mode (no warnings allowed)
pnpm lint:strict
```

### Formatting

```bash
# Format all files
pnpm format

# Check formatting without changes
pnpm format:check
```

---

## Project Structure

```
erp-frontend/
├── .github/                    # GitHub configuration
├── .gitlab-ci.yml              # GitLab CI/CD pipeline
├── .husky/                     # Git hooks (pre-commit, pre-push)
├── public/                     # Static assets
│   ├── assets/                 # Images and media
│   ├── favicon/                # Favicon files
│   ├── fonts/                  # Custom fonts
│   ├── locales/                # i18n translation files
│   └── svg/                    # SVG icons
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── (auth)/             # Authentication routes
│   │   │   └── login/          # Login page
│   │   ├── (dashboard)/        # Dashboard routes (protected)
│   │   │   ├── accounting_report/    # 7 report pages
│   │   │   ├── account_payable/      # 2 AP pages
│   │   │   ├── account_receivable/   # 2 AR pages
│   │   │   ├── assets/               # 8 asset pages
│   │   │   ├── cash_bank/            # 7 cash/bank pages
│   │   │   ├── general_ledger/       # 4 GL pages
│   │   │   ├── hrm/                  # 23 HRM pages
│   │   │   ├── inventory/            # 16 inventory pages
│   │   │   ├── manufacturing/        # 12 mfg pages
│   │   │   ├── purchasing/           # 3 purchasing pages
│   │   │   ├── sales/                # 2 sales pages
│   │   │   ├── scheduling/           # 1 scheduling page
│   │   │   ├── taxation/             # 43 taxation pages
│   │   │   └── users/                # 1 user page
│   │   ├── profile/            # User profile
│   │   ├── layout.tsx          # Root layout
│   │   ├── error.tsx           # Error boundary
│   │   └── not-found.tsx       # 404 page
│   ├── components/             # React components
│   │   ├── apps/               # Module-specific components
│   │   │   ├── account_payable/      # 15 AP components
│   │   │   ├── account_receivable/   # 14 AR components
│   │   │   ├── accounting_report/    # 19 report components
│   │   │   ├── asset/                # 43 asset components
│   │   │   ├── auth/                 # 6 auth components
│   │   │   ├── cash_bank/            # 48 cash/bank components
│   │   │   ├── general_ledger/       # 25 GL components
│   │   │   ├── hrm/                  # 108 HRM components
│   │   │   ├── inventory/            # 95 inventory components
│   │   │   ├── manufacturing/        # 64 mfg components
│   │   │   ├── purchasing/           # 22 purchasing components
│   │   │   ├── sales/                # 15 sales components
│   │   │   ├── scheduling/           # 8 scheduling components
│   │   │   └── taxation/             # 256 taxation components
│   │   ├── buttons/            # Button components
│   │   ├── commons/            # Shared/reusable components
│   │   │   ├── data-tables.tsx       # Generic DataTable
│   │   │   ├── modal.tsx             # Modal component
│   │   │   └── ...                   # Other shared components
│   │   ├── dashboard/          # Dashboard widgets
│   │   ├── layouts/            # Layout components
│   │   │   ├── header.tsx            # App header
│   │   │   ├── sidebar.tsx           # Navigation sidebar
│   │   │   └── footer.tsx            # App footer
│   │   ├── loading/            # Loading states
│   │   └── profile/            # Profile components
│   ├── constant/               # Constants and configurations
│   │   ├── list_menu.ts        # Navigation menu (2,163 lines)
│   │   ├── access_helper.ts    # Permission utilities
│   │   ├── config.ts           # App configuration
│   │   ├── env.ts              # Environment helpers
│   │   ├── router.ts           # Router constants
│   │   └── ...                 # Other constants
│   ├── helpers/                # Utility functions
│   │   └── utils/              # Utility modules
│   │       └── api/            # API helper functions
│   ├── hooks/                  # Custom React hooks (900+ hooks)
│   │   ├── auth/               # 10 authentication hooks
│   │   ├── account_payable/    # 17 AP hooks
│   │   ├── account_receivable/ # 18 AR hooks
│   │   ├── cash_bank/          # 57 cash/bank hooks
│   │   ├── fixed_asset/        # 53 asset hooks
│   │   ├── general_ledger/     # 39 GL hooks
│   │   ├── hrm/                # 161 HRM hooks
│   │   ├── inventory/          # 59 inventory hooks
│   │   ├── manufacturing/      # 99 mfg hooks
│   │   ├── purchasing/         # 30 purchasing hooks
│   │   ├── sales/              # 18 sales hooks
│   │   ├── scheduling/         # 9 scheduling hooks
│   │   ├── taxation/           # 389 taxation hooks
│   │   └── ...                 # Other domain hooks
│   ├── lib/                    # Library utilities
│   │   ├── api/                # API client infrastructure
│   │   │   ├── client.ts       # ServiceClient class
│   │   │   └── service-registry.ts # Service configuration
│   │   ├── lang/               # i18n configuration
│   │   ├── theme/              # Theme utilities
│   │   ├── storage-client.ts   # Storage abstraction
│   │   ├── helper.ts           # General helpers
│   │   ├── logger.ts           # Logging utility
│   │   ├── money.ts            # Currency formatting
│   │   └── utils.ts            # Common utilities
│   ├── services/               # API service layer
│   │   ├── axiosService.ts     # Legacy Axios service (deprecated)
│   │   └── fetchService.ts     # Fetch API wrapper
│   ├── store/                  # State management
│   │   ├── permission/         # Permission store (Zustand)
│   │   │   └── usePermissionStore.tsx
│   │   ├── profile/            # Profile store (Zustand)
│   │   │   └── useProfileStore.tsx
│   │   ├── themeConfigSlice.tsx # Theme store (Redux)
│   │   ├── fixed_asset/        # Asset store (Redux)
│   │   ├── general_ledger/     # GL store (Redux)
│   │   ├── inventory/          # Inventory store (Redux)
│   │   └── index.tsx           # Store configuration
│   ├── types/                  # TypeScript types
│   │   └── api/                # API type definitions
│   │       ├── auth.ts         # Auth types
│   │       ├── core.ts         # Core API types
│   │       ├── index.ts        # Type exports
│   │       └── user.ts         # User types
│   ├── styles/                 # Global CSS
│   │   ├── globals.css         # Global styles
│   │   └── ...                 # Other style files
│   └── App.tsx                 # Root app component
├── .env.example                # Environment template
├── .dockerignore               # Docker ignore rules
├── docker-compose.yml          # Docker Compose config
├── Dockerfile                  # Docker build config
├── next.config.js              # Next.js configuration
├── tailwind.config.mjs         # Tailwind CSS configuration
├── tsconfig.json               # TypeScript configuration
├── eslint.config.mjs           # ESLint configuration
├── package.json                # Project dependencies
└── pnpm-lock.yaml              # Lock file
```

---

## ERP Modules

The application consists of **14 integrated ERP modules** spanning financial,
operational, and human resource management domains.

### Financial Management

#### 1. Account Payable (AP)

**Path**: `/account_payable`  
**Description**: Manage supplier invoices and payments

**Features**:

- Purchase Invoice Management
- Purchase Down Payment Invoice
- Supplier payment tracking
- Invoice approval workflow

**Components**: 15 | **Hooks**: 17 | **Pages**: 2

#### 2. Account Receivable (AR)

**Path**: `/account_receivable`  
**Description**: Manage customer invoices and receipts

**Features**:

- Sales Invoice Management
- Sales Down Payment Invoice
- Customer receipt tracking
- Invoice generation & PDF export

**Components**: 14 | **Hooks**: 18 | **Pages**: 2

#### 3. Cash & Bank Management

**Path**: `/cash_bank`  
**Description**: Manage cash accounts and bank transactions

**Features**:

- **Currency Management**: Multi-currency support
- **Cash Management**:
  - Cash Account management
  - Cash Receipt processing
  - Cash Disbursement tracking
- **Bank Management**:
  - Bank Account management
  - Bank Receipt processing
  - Bank Disbursement tracking

**Components**: 48 | **Hooks**: 57 | **Pages**: 7

#### 4. General Ledger (GL)

**Path**: `/general_ledger`  
**Description**: Core accounting data and journal management

**Features**:

- Journal Management (manual & automated journals)
- Chart of Accounts (COA) management
- End of Month closing process
- Allocation of Production costs

**Components**: 25 | **Hooks**: 39 | **Pages**: 4

**Related Documentation**:
[GENERAL_LEDGER_FE_DOCS.md](./GENERAL_LEDGER_FE_DOCS.md)

#### 5. Accounting Reports

**Path**: `/accounting_report`  
**Description**: Financial statements and reports

**Features**:

- Cash Flow statement
- Balance Sheet
- Cost of Goods Sold (HPP)
- Income Statement
- General Ledger reports
- Equity statement

**Components**: 19 | **Hooks**: N/A | **Pages**: 7

#### 6. Taxation

**Path**: `/taxation`  
**Description**: Tax calculation, filing, and compliance

**Features**:

- Tax invoice management
- VAT calculations
- Tax reporting
- Tax payment tracking
- E-Faktur integration

**Components**: 256 | **Hooks**: 389 | **Pages**: 43

### Operations Management

#### 7. Inventory Management

**Path**: `/inventory`  
**Description**: Stock and warehouse management

**Features**:

- **Master Data**:
  - Unit of measure
  - Warehouse management
- **Items Management** (7 item types):
  - End Product
  - Raw Material
  - Intermediate Goods
  - Merchandise
  - Operational Supplies
  - Spare Parts
  - Consumables
- **Inventory Operations**:
  - Inventory Warehouse (stock levels)
  - Receive Items
  - Transfer Items
- **Bill of Materials** (BOM)

**Components**: 95 | **Hooks**: 59 | **Pages**: 16

#### 8. Sales Management

**Path**: `/sales`  
**Description**: Sales order and customer management

**Features**:

- Sales Order management
- Customer management
- Sales quotations
- Order fulfillment tracking

**Components**: 15 | **Hooks**: 18 | **Pages**: 2

#### 9. Purchasing Management

**Path**: `/purchasing`  
**Description**: Purchase order and supplier management

**Features**:

- Purchase Request
- Purchase Order management
- Supplier management
- Purchase approval workflow

**Components**: 22 | **Hooks**: 30 | **Pages**: 3

#### 10. Manufacturing

**Path**: `/manufacturing`  
**Description**: Production planning and execution

**Features**:

- Production planning
- Work orders
- Bill of Materials (BOM)
- Production tracking
- Resource allocation

**Components**: 64 | **Hooks**: 99 | **Pages**: 12

### Human Resources

#### 11. Human Resource Management (HRM)

**Path**: `/hrm`  
**Description**: Employee and workforce management

**Features**:

- **Employee Management**:
  - Employee database
  - Recruitment Request
  - Leave Request
  - Transfer Request
  - Workflow management
- **Information Management**:
  - Department management
  - Position management
  - Insurance records
  - Charity deductions
- **Work Time**:
  - Presence tracking (White/Blue collar)
  - Holiday Schedule
  - Work Shift management
- **Payroll**:
  - Allowance management
  - BPJS (Indonesian social security)
  - Salary slip generation

**Components**: 108 | **Hooks**: 161 | **Pages**: 23

#### 12. Scheduling

**Path**: `/scheduling`  
**Description**: Work schedules and calendar

**Features**:

- Employee scheduling
- Shift assignment
- Calendar management

**Components**: 8 | **Hooks**: 9 | **Pages**: 1

### Asset Management

#### 13. Fixed Assets

**Path**: `/assets`  
**Description**: Asset lifecycle management

**Features**:

- Asset Registration
- Fiscal Type management
- Asset Category
- Asset Disposal
- Asset Transfer
- Asset Maintenance
- Asset Revaluation
- Asset Stock Take

**Components**: 43 | **Hooks**: 53 | **Pages**: 8

### User Management

#### 14. User & Access Management

**Path**: `/users`  
**Description**: User accounts and permissions

**Features**:

- User management
- Role management
- Permission assignment
- Access control

**Components**: 2 | **Hooks**: 2 | **Pages**: 1

---

## Components Architecture

The application follows a modular component structure with **738+ components**
organized by domain.

### Component Organization

```
components/
├── apps/               # Module-specific components (738 components)
│   ├── account_payable/
│   ├── account_receivable/
│   ├── ...
│   └── taxation/       # Largest module: 256 components
├── buttons/            # Reusable button components
├── commons/            # Shared components (9 components)
│   ├── data-tables.tsx         # Generic DataTable wrapper
│   ├── hrm-data-tables.tsx     # HRM-specific DataTable
│   ├── modal.tsx               # Modal component
│   ├── confirm-dialog.tsx      # Confirmation dialogs
│   └── ...
├── dashboard/          # Dashboard widgets
├── layouts/            # Layout components
│   ├── header.tsx
│   ├── sidebar.tsx
│   ├── footer.tsx
│   └── auth-guard.tsx  # Route protection
├── loading/            # Loading states
└── profile/            # User profile components
```

### Component Patterns

**DataTable Components**:

- Generic `DataTable` component using `mantine-datatable`
- Support for sorting, filtering, pagination
- Row selection and bulk actions
- CSV/PDF export capabilities

**Form Components**:

- Formik-based form management
- Yup schema validation
- Reusable form fields
- Error handling and display

**Modal Components**:

- Centralized modal management
- SweetAlert2 integration
- Confirmation dialogs
- Form modals

---

## Hooks System

The application uses **900+ custom React hooks** organized by domain, providing
reusable data fetching and business logic.

### Hooks Organization

| Domain             | Hook Count | Primary Purpose                       |
| ------------------ | ---------- | ------------------------------------- |
| Taxation           | 389        | Tax calculations, e-Faktur, reporting |
| HRM                | 161        | Employee, payroll, attendance         |
| Manufacturing      | 99         | Production, work orders, BOM          |
| Inventory          | 59         | Stock, warehouses, items              |
| Cash & Bank        | 57         | Cash/bank accounts, transactions      |
| Fixed Assets       | 53         | Asset tracking, depreciation          |
| General Ledger     | 39         | Journals, COA, closing                |
| Purchasing         | 30         | Purchase orders, suppliers            |
| Account Receivable | 18         | Sales invoices, receipts              |
| Sales              | 18         | Sales orders, customers               |
| Account Payable    | 17         | Purchase invoices, payments           |
| Authentication     | 10         | Login, session, profile               |
| Scheduling         | 9          | Work schedules, shifts                |
| **Total**          | **900+**   |                                       |

### Hook Patterns

All data-fetching hooks follow TanStack Query patterns:

**Query Hooks (GET)**:

```typescript
// Example: useGetAllPurchaseOrders.ts
import { useQuery } from '@tanstack/react-query';

export const useGetAllPurchaseOrders = params => {
  return useQuery({
    queryKey: ['purchase-orders', params],
    queryFn: () => api.purchasing.get('/purchase-orders', { params }),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};
```

**Mutation Hooks (POST/PUT/DELETE)**:

```typescript
// Example: useCreatePurchaseOrder.ts
import { useMutation, useQueryClient } from '@tanstack/react-query';

export const useCreatePurchaseOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: data => api.purchasing.post('/purchase-orders', data),
    onSuccess: () => {
      queryClient.invalidateQueries(['purchase-orders']);
    },
  });
};
```

### Common Hook Types

- `useGetAll*`: Fetch list of resources with pagination
- `useGet*ByPkid`: Fetch single resource by ID
- `useCreate*`: Create new resource
- `useUpdate*`: Update existing resource
- `useHardDelete*`: Delete resource
- `useGenerateCSV*`: Export data to CSV
- `useGeneratePDF*`: Generate PDF reports

---

## State Management

The application uses a **hybrid state management approach** combining Zustand,
Redux, and TanStack Query.

### Zustand Stores (Client State)

**Location**: `src/store/`

#### Permission Store

**File**: `store/permission/usePermissionStore.tsx`  
**Purpose**: Manage user permissions and token introspection data

```typescript
interface PermissionState {
  active: boolean;
  exp: number;
  permissions: string[]; // e.g., ["portal:create", "erp.sales:read"]
  role_id: number;
  role_name: string;
  sub: string;
  tenant_id: number;
  user_id: number;

  // Actions
  setIntrospectData: (data: IntrospectData) => void;
  clearPermission: () => void;
  hasPermission: (permission: string) => boolean;
  hasAnyPermission: (permissions: string[]) => boolean;
  hasAllPermissions: (permissions: string[]) => boolean;
}
```

**Storage**: `localStorage` with key `@permission/store`

#### Profile Store

**File**: `store/profile/useProfileStore.tsx`  
**Purpose**: Manage user profile data

```typescript
interface ProfileState {
  profile: UserProfile | null;
  setProfile: (profile: UserProfile) => void;
  clearProfile: () => void;
  signOut: () => void;
}

interface UserProfile {
  pkid: number;
  username: string;
  email: string;
  fullname: string;
  image_url: string;
  affiliations: Affiliation[];
  responsibilities: Responsibilities[];
}
```

**Storage**: `localStorage` with key `@profile/store`

### Redux Store (UI State)

**Location**: `src/store/`

**Slices**:

- `themeConfigSlice`: Theme settings (dark/light mode, RTL, language)
- `fixed_asset/`: Fixed asset module state
- `general_ledger/`: GL module state
- `inventory/`: Inventory module state

### TanStack Query (Server State)

**Configuration**: Handles all server-side data fetching and caching

**Features**:

- Automatic background refetching
- Optimistic updates
- Cache invalidation
- Loading and error states
- Devtools integration

**Usage Pattern**:

```typescript
// In components
const { data, isLoading, error } = useGetAllPurchaseOrders(params);
const createMutation = useCreatePurchaseOrder();
```

---

## API Service Layer

The application uses a **ServiceClient** infrastructure connecting to **15
microservices**.

### Service Registry

**File**: `src/lib/api/service-registry.ts`

**Available Services**:

| Service Name          | Base Path               | Purpose                |
| --------------------- | ----------------------- | ---------------------- |
| `portal`              | `/api/v1`               | Auth, users, tenants   |
| `userManagement`      | `/api/v1`               | User administration    |
| `erpAccessManagement` | `/api/v1`               | Permissions, roles     |
| `inventory`           | `/inventory/api/v1`     | Stock management       |
| `manufacturing`       | `/manufacturing/api/v1` | Production             |
| `accountPayable`      | `/ap/api/v1`            | AP invoices            |
| `accountReceivable`   | `/ar/api/v1`            | AR invoices            |
| `cashBank`            | `/cashbank/api/v1`      | Cash/bank transactions |
| `hrm`                 | `/hrm/api/v1`           | HR management          |
| `fixedAsset`          | `/fixedasset/api/v1`    | Asset tracking         |
| `purchasing`          | `/purchasing/api/v1`    | Purchase orders        |
| `sales`               | `/sales/api/v1`         | Sales orders           |
| `generalSystem`       | `/generalsystem/api/v1` | System-wide utilities  |
| `generalLedger`       | `/gl/api/v1`            | Accounting core        |
| `scheduling`          | `/scheduling/api/v1`    | Work schedules         |

### ServiceClient Usage

```typescript
import { api } from '@/lib/api/client';

// Type-safe API calls
const units = await api.inventory.get<Unit[]>('/unit/');
const invoice = await api.accountPayable.post<Invoice>(
  '/purchase-invoice/',
  data,
);
const order = await api.sales.put<Order>(`/sales-order/${id}`, updateData);
await api.purchasing.delete(`/purchase-order/${id}`);
```

### Features

**Automatic Token Management**:

- Injects `Authorization: Bearer <token>` header
- Automatic token refresh on 401 errors
- Request queuing during refresh

**Multi-Tenant Support**:

- Automatic `X-Tenant-ID` header injection
- Tenant switching support

**Context Headers** (module-specific):

- `X-Module`: Module identifier
- `X-Router`: Router identifier

**Error Handling**:

- Standardized `ApiError` format
- Error transformation
- Auth failure redirect

---

## Type System

The application uses TypeScript for complete type safety across the codebase.

### Type Organization

```
types/
└── api/
    ├── auth.ts         # Authentication types
    ├── core.ts         # Core API types
    ├── index.ts        # Type exports
    └── user.ts         # User types
```

### Core API Types

**File**: `src/types/api/core.ts`

```typescript
// Standard API response wrapper
export interface ApiResponse<T> {
  data: T;
  message?: string;
  status: number;
}

// Standard API error format
export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
}

// TanStack Query configuration types
export type QueryConfig = {
  staleTime?: number;
  cacheTime?: number;
  retry?: number;
};

export type MutationConfig = {
  onSuccess?: (data: unknown) => void;
  onError?: (error: ApiError) => void;
};
```

### Authentication Types

**File**: `src/types/api/auth.ts` (re-exports from `helpers/utils/api/auth.ts`)

```typescript
// Login request/response
export interface PhantomLoginRequest {
  email: string;
  password: string;
  tenant_id?: number;
}

export interface PhantomLoginResponse {
  access_token: string;
  token_type: 'Bearer';
  expires_in: number;
  user: {
    id: number;
    uuid: string;
    name: string;
    email: string;
  };
  tenant: {
    id: number;
    name: string;
    slug: string;
  };
}

// Session data
export interface SessionResponse {
  uid: number; // user_id
  uuid: string;
  tid: number; // tenant_id
  tenant_slug: string;
  roles: string[];
  permissions: string[];
  scope: string;
  email: string;
  name: string;
}

// Token introspection
export interface IntrospectResponse {
  active: boolean;
  user_id?: number;
  tenant_id?: number;
  exp?: number;
}
```

### Type Usage Pattern

```typescript
// In hooks
import { ApiResponse, ApiError } from '@/types/api/core';
import { SessionResponse } from '@/types/api/auth';

export const useGetSession = () => {
  return useQuery<SessionResponse, ApiError>({
    queryKey: ['session'],
    queryFn: () => api.portal.get('/api/v1/auth/session'),
  });
};
```

---

## Constants & Configuration

### Navigation Menu

**File**: `src/constant/list_menu.ts` (2,163 lines)

Defines the entire application navigation structure with:

- Menu hierarchy (parent/child relationships)
- Icons for each menu item
- Permission-based visibility
- Route paths
- i18n labels

### Permission Helper Functions

**File**: `src/constant/access_helper.ts`

```typescript
// Check specific permission string
export const hasPermissionString = (permission: string): boolean

// Check router-based permissions
export const getCanReadAllByRouter = (router_name: string): boolean
export const getCanCreateAllByRouter = (router_name: string): boolean
export const getCanUpdateAllByRouter = (router_name: string): boolean
export const getCanDeleteAllByRouter = (router_name: string): boolean
export const getCanExportAllByRouter = (router_name: string): boolean
```

**Permission Format**: `"module:action"` or `"module.submodule:action"`

Examples:

- `"portal:create"`
- `"erp.sales:read"`
- `"erp.accounts_receivable:update"`

### Router Constants

**File**: `src/constant/router.ts`

Defines router code constants for each module's routes.

### Environment Configuration

**File**: `src/constant/env.ts`

Centralized access to environment variables with type safety.

---

## Pages & Routing

The application uses Next.js 16 **App Router** with route groups for
organization.

### Route Structure

```
app/
├── (auth)/                    # Public authentication routes
│   └── login/
│       └── page.tsx
├── (dashboard)/               # Protected dashboard routes
│   ├── account_payable/       # 2 pages
│   ├── account_receivable/    # 2 pages
│   ├── accounting_report/     # 7 pages
│   ├── assets/                # 8 pages
│   ├── cash_bank/             # 7 pages
│   ├── general_ledger/        # 4 pages
│   ├── hrm/                   # 23 pages
│   ├── inventory/             # 16 pages
│   ├── manufacturing/         # 12 pages
│   ├── purchasing/            # 3 pages
│   ├── sales/                 # 2 pages
│   ├── scheduling/            # 1 page
│   ├── taxation/              # 43 pages
│   ├── users/                 # 1 page
│   └── layout.tsx             # Dashboard layout
├── profile/
│   └── page.tsx
├── layout.tsx                 # Root layout
├── error.tsx                  # Error boundary
└── not-found.tsx              # 404 page
```

### Total Pages by Module

| Module             | Page Count |
| ------------------ | ---------- |
| Taxation           | 43         |
| HRM                | 23         |
| Inventory          | 16         |
| Manufacturing      | 12         |
| Assets             | 8          |
| Accounting Reports | 7          |
| Cash & Bank        | 7          |
| General Ledger     | 4          |
| Purchasing         | 3          |
| Account Payable    | 2          |
| Account Receivable | 2          |
| Sales              | 2          |
| Scheduling         | 1          |
| Users              | 1          |
| **Total**          | **131**    |

### Route Protection

**Dashboard Layout**: `app/(dashboard)/layout.tsx`

All routes under `(dashboard)` are protected and require:

1. Valid authentication token
2. Active session
3. Appropriate permissions

**AuthGuard Component**: `components/layouts/auth-guard.tsx`

Handles:

- Token validation
- Session checking
- Permission verification
- Redirect to login if unauthorized

---

## Authentication & Permissions

### Authentication Flow

1. **Login**: User submits credentials to `/api/v1/auth/phantom-login`
2. **Token Storage**: Store `access_token` and `refresh_token` in cookies
3. **Token Introspection**: Call `/api/v1/auth/introspect` to get permissions
4. **Store Permissions**: Save introspect data to Permission Store
5. **Route Protection**: Middleware and AuthGuard check permissions

### Permission System

**Permission Format**: String-based permissions like `"module:action"`

**Example Permissions**:

- `"portal:create"` - Can create in portal
- `"erp.sales:read"` - Can read sales data
- `"erp.inventory:update"` - Can update inventory
- `"erp.accounts_payable:delete"` - Can delete AP records

**Permission Checks**:

```typescript
// In components
import { hasPermissionString } from '@/constant/access_helper';

const canCreateSale = hasPermissionString('erp.sales:create');
if (canCreateSale) {
  // Show create button
}
```

```typescript
// In menu configuration
import { getCanReadAllByRouter } from '@/constant/access_helper';

{
  label: 'purchase_order',
  path: '/purchasing/purchase_order',
  available: getCanReadAllByRouter('Purchase Order'),
}
```

### Multi-Tenant Support

**Tenant Selection**:

- After login, if user has multiple tenants, show selection modal
- Selected tenant ID stored in `X-Tenant-ID` cookie
- All API requests automatically include tenant header

**Tenant Switching**:

- User can switch tenants from profile menu
- Refreshes permissions and session data

---

## CI/CD Pipeline

The project uses GitLab CI/CD with the following stages:

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   PREPARE   │────▶│    BUILD    │────▶│   DEPLOY    │
│             │     │             │     │             │
│ • Pull code │     │ • Docker    │     │ • Deploy    │
│ • Sonar     │     │   build     │     │   container │
│   (parallel)│     │ • Push to   │     │             │
│             │     │   registry  │     │             │
└─────────────┘     └─────────────┘     └─────────────┘
```

### Pipeline Stages

| Stage   | Job           | Description            | Trigger                |
| ------- | ------------- | ---------------------- | ---------------------- |
| Prepare | `pull_code`   | Clone/pull latest code | Auto on push to main   |
| Prepare | `sonar_check` | Code quality analysis  | Parallel, non-blocking |
| Build   | `build`       | Build Docker image     | After pull_code        |
| Deploy  | `deploy`      | Deploy to server       | Auto after build       |
| Deploy  | `cleanup`     | Remove old images      | Manual                 |

### Build Optimizations

- **Standalone Output**: Next.js standalone mode for minimal image size
  (~50-100MB)
- **BuildKit Caching**: Layer caching for faster subsequent builds
- **Parallel Pushes**: Registry pushes run in parallel
- **Shallow Clone**: Git clone with `--depth 1` for faster pulls

### Estimated Pipeline Duration

| Stage     | Cold Build   | Cached Build |
| --------- | ------------ | ------------ |
| Pull      | ~10s         | ~10s         |
| Build     | ~3-4 min     | ~1-2 min     |
| Deploy    | ~20s         | ~20s         |
| **Total** | **~4-5 min** | **~2-3 min** |

---

## Development Workflow

### Git Hooks

The project uses Husky for Git hooks:

| Hook         | Trigger       | Action                                               |
| ------------ | ------------- | ---------------------------------------------------- |
| `pre-commit` | Before commit | Runs lint-staged (ESLint + Prettier on staged files) |
| `pre-push`   | Before push   | Runs TypeScript check + ESLint strict                |
| `commit-msg` | On commit     | Validates conventional commit format                 |

### Conventional Commits

All commits must follow the
[Conventional Commits](https://www.conventionalcommits.org/) specification:

```bash
# Format
<type>(<scope>): <description>

# Examples
feat(sales): add invoice generation
fix(inventory): correct stock calculation
docs(readme): update installation guide
refactor(auth): simplify login flow
```

**Types**: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`, `perf`,
`ci`

### Branch Strategy

```
main (production)
 └── feature/xxx (feature branches)
 └── fix/xxx (bug fix branches)
 └── hotfix/xxx (urgent fixes)
```

---

## Scripts Reference

| Script         | Command             | Description                          |
| -------------- | ------------------- | ------------------------------------ |
| `dev`          | `pnpm dev`          | Start development server (port 5051) |
| `build`        | `pnpm build`        | Create production build              |
| `start`        | `pnpm start`        | Start production server              |
| `lint`         | `pnpm lint`         | Run ESLint                           |
| `lint:fix`     | `pnpm lint:fix`     | Fix ESLint errors                    |
| `lint:strict`  | `pnpm lint:strict`  | ESLint with zero warnings            |
| `format`       | `pnpm format`       | Format code with Prettier            |
| `format:check` | `pnpm format:check` | Check code formatting                |
| `typecheck`    | `pnpm typecheck`    | Run TypeScript compiler check        |
| `test`         | `pnpm test`         | Run Jest tests                       |
| `test:watch`   | `pnpm test:watch`   | Run tests in watch mode              |
| `prepare`      | `pnpm prepare`      | Setup Husky git hooks                |
| `analyze`      | `pnpm analyze`      | Analyze bundle size                  |

---

## Docker

### Build Image

```bash
docker build -t erp-frontend .
```

### Run Container

```bash
docker run -d \
  --name erp_fe \
  -p 3510:3510 \
  --env-file .env \
  erp-frontend
```

### Docker Compose

```bash
# Start
docker-compose up -d

# Stop
docker-compose down

# View logs
docker-compose logs -f
```

---

## Troubleshooting

### Common Issues

**1. pnpm install fails**

```bash
# Clear pnpm cache
pnpm store prune

# Reinstall
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

**2. TypeScript errors on build**

```bash
# Run typecheck to see all errors
pnpm typecheck
```

**3. ESLint errors blocking commit**

```bash
# Auto-fix what can be fixed
pnpm lint:fix

# Format code
pnpm format
```

**4. Docker build fails**

```bash
# Ensure BuildKit is enabled
export DOCKER_BUILDKIT=1

# Build with no cache
docker build --no-cache -t erp-frontend .
```

**5. Port already in use**

```bash
# Find process using port
netstat -ano | findstr :5051  # Windows
lsof -i :5051                 # Linux/Mac

# Kill process or use different port
pnpm dev -- -p 3000
```

---

## Contributing

1. Create a feature branch from `main`
2. Make your changes
3. Ensure all tests pass: `pnpm test`
4. Ensure code is formatted: `pnpm format`
5. Ensure no lint errors: `pnpm lint:strict`
6. Commit using conventional commits
7. Push and create a merge request

---

## License

Proprietary - All rights reserved.

---

## Support

For issues or questions, please contact the development team or create an issue
in the GitLab repository.
