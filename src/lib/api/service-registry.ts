// ============================================================================
// SERVICE REGISTRY
// Centralized registry of all backend services with environment-based URLs.
// ============================================================================

/**
 * Available service names in the ERP system.
 */
export type ServiceName =
  | 'portal'
  | 'userManagement'
  | 'erpAccessManagement'
  | 'inventory'
  | 'manufacturing'
  | 'accountPayable'
  | 'accountReceivable'
  | 'cashBank'
  | 'hrm'
  | 'fixedAsset'
  | 'purchasing'
  | 'sales'
  | 'generalSystem'
  | 'generalLedger'
  | 'scheduling'
  | 'taxation';

/**
 * Configuration for each service including environment variable keys.
 */
interface ServiceConfig {
  /** Environment variable key for local development */
  localEnvKey: string;
  /** Environment variable key for production/dev server */
  prodEnvKey: string;
  /** Default fallback URL */
  fallback: string;
  /** Whether this service requires auth context headers (X-Module, X-Router) */
  requiresContext?: boolean;
}

/**
 * Static environment variable mapping.
 * Next.js replaces NEXT_PUBLIC_* variables at build time only for STATIC string access.
 * Dynamic access like process.env[key] does NOT work on client-side.
 */
const ENV_VALUES: Record<string, string | undefined> = {
  // Portal
  NEXT_PUBLIC_API_LOCAL_PORTAL_MANAGEMENT:
    process.env.NEXT_PUBLIC_API_LOCAL_PORTAL_MANAGEMENT,
  NEXT_PUBLIC_API_DEV_PORTAL_MANAGEMENT:
    process.env.NEXT_PUBLIC_API_DEV_PORTAL_MANAGEMENT,
  // User Management
  NEXT_PUBLIC_API_LOCAL_USER_MANAGEMENT:
    process.env.NEXT_PUBLIC_API_LOCAL_USER_MANAGEMENT,
  NEXT_PUBLIC_API_DEV_USER_MANAGEMENT:
    process.env.NEXT_PUBLIC_API_DEV_USER_MANAGEMENT,
  // ERP Access Management
  NEXT_PUBLIC_API_LOCAL_ERP_ACCESS_MANAGEMENT:
    process.env.NEXT_PUBLIC_API_LOCAL_ERP_ACCESS_MANAGEMENT,
  NEXT_PUBLIC_API_DEV_ERP_ACCESS_MANAGEMENT:
    process.env.NEXT_PUBLIC_API_DEV_ERP_ACCESS_MANAGEMENT,
  // Inventory
  NEXT_PUBLIC_API_LOCAL_INVENTORY: process.env.NEXT_PUBLIC_API_LOCAL_INVENTORY,
  NEXT_PUBLIC_API_DEV_INVENTORY: process.env.NEXT_PUBLIC_API_DEV_INVENTORY,
  // Manufacturing
  NEXT_PUBLIC_API_LOCAL_MANUFACTURING:
    process.env.NEXT_PUBLIC_API_LOCAL_MANUFACTURING,
  NEXT_PUBLIC_API_DEV_MANUFACTURING:
    process.env.NEXT_PUBLIC_API_DEV_MANUFACTURING,
  // Account Payable
  NEXT_PUBLIC_API_LOCAL_ACCOUNT_PAYABLE:
    process.env.NEXT_PUBLIC_API_LOCAL_ACCOUNT_PAYABLE,
  NEXT_PUBLIC_API_DEV_ACCOUNT_PAYABLE:
    process.env.NEXT_PUBLIC_API_DEV_ACCOUNT_PAYABLE,
  // Account Receivable
  NEXT_PUBLIC_API_LOCAL_ACCOUNT_RECEIVABLE:
    process.env.NEXT_PUBLIC_API_LOCAL_ACCOUNT_RECEIVABLE,
  NEXT_PUBLIC_API_DEV_ACCOUNT_RECEIVABLE:
    process.env.NEXT_PUBLIC_API_DEV_ACCOUNT_RECEIVABLE,
  // Cash Bank
  NEXT_PUBLIC_API_LOCAL_CASH_BANK: process.env.NEXT_PUBLIC_API_LOCAL_CASH_BANK,
  NEXT_PUBLIC_API_DEV_CASH_BANK: process.env.NEXT_PUBLIC_API_DEV_CASH_BANK,
  // HRM
  NEXT_PUBLIC_API_LOCAL_HRM: process.env.NEXT_PUBLIC_API_LOCAL_HRM,
  NEXT_PUBLIC_API_DEV_HRM: process.env.NEXT_PUBLIC_API_DEV_HRM,
  // Fixed Asset
  NEXT_PUBLIC_API_LOCAL_FIXED_ASSET:
    process.env.NEXT_PUBLIC_API_LOCAL_FIXED_ASSET,
  NEXT_PUBLIC_API_DEV_FIXED_ASSET: process.env.NEXT_PUBLIC_API_DEV_FIXED_ASSET,
  // Purchasing
  NEXT_PUBLIC_API_LOCAL_PURCHASING:
    process.env.NEXT_PUBLIC_API_LOCAL_PURCHASING,
  NEXT_PUBLIC_API_DEV_PURCHASING: process.env.NEXT_PUBLIC_API_DEV_PURCHASING,
  // Sales
  NEXT_PUBLIC_API_LOCAL_SALES: process.env.NEXT_PUBLIC_API_LOCAL_SALES,
  NEXT_PUBLIC_API_DEV_SALES: process.env.NEXT_PUBLIC_API_DEV_SALES,
  // General System
  NEXT_PUBLIC_API_LOCAL_GENERAL_SYSTEM:
    process.env.NEXT_PUBLIC_API_LOCAL_GENERAL_SYSTEM,
  NEXT_PUBLIC_API_DEV_GENERAL_SYSTEM:
    process.env.NEXT_PUBLIC_API_DEV_GENERAL_SYSTEM,
  // General Ledger
  NEXT_PUBLIC_API_LOCAL_GENERAL_LEDGER:
    process.env.NEXT_PUBLIC_API_LOCAL_GENERAL_LEDGER,
  NEXT_PUBLIC_API_DEV_GENERAL_LEDGER:
    process.env.NEXT_PUBLIC_API_DEV_GENERAL_LEDGER,
  // Scheduling
  NEXT_PUBLIC_API_LOCAL_SCHEDULING:
    process.env.NEXT_PUBLIC_API_LOCAL_SCHEDULING,
  NEXT_PUBLIC_API_DEV_SCHEDULING: process.env.NEXT_PUBLIC_API_DEV_SCHEDULING,
  // Taxation
  NEXT_PUBLIC_API_LOCAL_ERP_BE_TAXATION:
    process.env.NEXT_PUBLIC_API_LOCAL_ERP_BE_TAXATION,
  NEXT_PUBLIC_API_DEV_ERP_BE_TAXATION:
    process.env.NEXT_PUBLIC_API_DEV_ERP_BE_TAXATION,
};

/**
 * Service configuration registry.
 * Maps service names to their environment variable keys and defaults.
 *
 * IMPORTANT: All fallback URLs now point to Kong Gateway (localhost:4701)
 * Kong Gateway routes requests to the appropriate backend service.
 */
const SERVICE_CONFIG: Record<ServiceName, ServiceConfig> = {
  portal: {
    localEnvKey: 'NEXT_PUBLIC_API_LOCAL_PORTAL_MANAGEMENT',
    prodEnvKey: 'NEXT_PUBLIC_API_DEV_PORTAL_MANAGEMENT',
    fallback: 'http://localhost:4701/',
    requiresContext: true,
  },
  userManagement: {
    localEnvKey: 'NEXT_PUBLIC_API_LOCAL_USER_MANAGEMENT',
    prodEnvKey: 'NEXT_PUBLIC_API_DEV_USER_MANAGEMENT',
    fallback: 'http://localhost:3114/api/',
    requiresContext: true,
  },
  erpAccessManagement: {
    localEnvKey: 'NEXT_PUBLIC_API_LOCAL_ERP_ACCESS_MANAGEMENT',
    prodEnvKey: 'NEXT_PUBLIC_API_DEV_ERP_ACCESS_MANAGEMENT',
    fallback: 'http://localhost:3315/api/',
    requiresContext: false,
  },
  inventory: {
    localEnvKey: 'NEXT_PUBLIC_API_LOCAL_INVENTORY',
    prodEnvKey: 'NEXT_PUBLIC_API_DEV_INVENTORY',
    fallback: 'http://localhost:4701/inventory/api/v1',
    requiresContext: false,
  },
  manufacturing: {
    localEnvKey: 'NEXT_PUBLIC_API_LOCAL_MANUFACTURING',
    prodEnvKey: 'NEXT_PUBLIC_API_DEV_MANUFACTURING',
    fallback: 'http://localhost:4701/manufacturing/api/v1',
    requiresContext: false,
  },
  accountPayable: {
    localEnvKey: 'NEXT_PUBLIC_API_LOCAL_ACCOUNT_PAYABLE',
    prodEnvKey: 'NEXT_PUBLIC_API_DEV_ACCOUNT_PAYABLE',
    fallback: 'http://localhost:4701/account-payable/api',
    requiresContext: false,
  },
  accountReceivable: {
    localEnvKey: 'NEXT_PUBLIC_API_LOCAL_ACCOUNT_RECEIVABLE',
    prodEnvKey: 'NEXT_PUBLIC_API_DEV_ACCOUNT_RECEIVABLE',
    fallback: 'http://localhost:4701/account-receivable/api',
    requiresContext: false,
  },
  cashBank: {
    localEnvKey: 'NEXT_PUBLIC_API_LOCAL_CASH_BANK',
    prodEnvKey: 'NEXT_PUBLIC_API_DEV_CASH_BANK',
    fallback: 'http://localhost:4701/cash-bank/api',
    requiresContext: false,
  },
  hrm: {
    localEnvKey: 'NEXT_PUBLIC_API_LOCAL_HRM',
    prodEnvKey: 'NEXT_PUBLIC_API_DEV_HRM',
    fallback: 'http://localhost:3114/api',
    requiresContext: true,
  },
  fixedAsset: {
    localEnvKey: 'NEXT_PUBLIC_API_LOCAL_FIXED_ASSET',
    prodEnvKey: 'NEXT_PUBLIC_API_DEV_FIXED_ASSET',
    fallback: 'http://localhost:4701/asset-management/api',
    requiresContext: false,
  },
  purchasing: {
    localEnvKey: 'NEXT_PUBLIC_API_LOCAL_PURCHASING',
    prodEnvKey: 'NEXT_PUBLIC_API_DEV_PURCHASING',
    fallback: 'http://localhost:4701/purchasing/api',
    requiresContext: false,
  },
  sales: {
    localEnvKey: 'NEXT_PUBLIC_API_LOCAL_SALES',
    prodEnvKey: 'NEXT_PUBLIC_API_DEV_SALES',
    fallback: 'http://localhost:4701/sales/api',
    requiresContext: false,
  },
  generalSystem: {
    localEnvKey: 'NEXT_PUBLIC_API_LOCAL_GENERAL_SYSTEM',
    prodEnvKey: 'NEXT_PUBLIC_API_DEV_GENERAL_SYSTEM',
    fallback: 'http://localhost:4701/general-settings/api',
    requiresContext: false,
  },
  generalLedger: {
    localEnvKey: 'NEXT_PUBLIC_API_LOCAL_GENERAL_LEDGER',
    prodEnvKey: 'NEXT_PUBLIC_API_DEV_GENERAL_LEDGER',
    fallback: 'http://localhost:4701/gl/api/v1',
    requiresContext: false,
  },
  scheduling: {
    localEnvKey: 'NEXT_PUBLIC_API_LOCAL_SCHEDULING',
    prodEnvKey: 'NEXT_PUBLIC_API_DEV_SCHEDULING',
    fallback: 'https://erp-api.erplabiim.com/sc/api',
    requiresContext: false,
  },
  taxation: {
    localEnvKey: 'NEXT_PUBLIC_API_LOCAL_ERP_BE_TAXATION',
    prodEnvKey: 'NEXT_PUBLIC_API_DEV_ERP_BE_TAXATION',
    fallback: 'https://erp-api.erplabiim.com/tx/api',
    requiresContext: false,
  },
};

/**
 * Gets the base URL for a given service based on the current environment.
 * Uses static ENV_VALUES mapping to work correctly on both server and client side.
 */
export function getServiceUrl(serviceName: ServiceName): string {
  const config = SERVICE_CONFIG[serviceName];
  const isProduction = process.env.NODE_ENV === 'production';

  if (isProduction) {
    return ENV_VALUES[config.prodEnvKey] || config.fallback;
  }

  return ENV_VALUES[config.localEnvKey] || config.fallback;
}

/**
 * Gets the service configuration for a given service.
 */
export function getServiceConfig(serviceName: ServiceName): ServiceConfig {
  return SERVICE_CONFIG[serviceName];
}

/**
 * Gets all available service names.
 */
export function getAllServiceNames(): ServiceName[] {
  return Object.keys(SERVICE_CONFIG) as ServiceName[];
}

export { SERVICE_CONFIG };
