import axios, {
  AxiosError,
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from 'axios';

import { getPortalToken, getTenantToken } from '@/lib/auth-utils';
import {
  redirectToPortalLogin,
  redirectToPortalSelectTenant,
} from '@/lib/portal-redirect';
import { StorageClient } from '@/lib/storage-client';

import {
  getServiceConfig,
  getServiceUrl,
  ServiceName,
} from './service-registry';

import { ApiError, ApiResponse } from '@/types/api/core';

// ============================================================================
// API CLIENT CONFIGURATION
// ============================================================================

interface ApiClientConfig {
  baseURL: string;
  timeout?: number;
  headers?: Record<string, string>;
  /** Whether to inject X-Module and X-Router headers */
  injectContext?: boolean;
}

// ============================================================================
// SERVICE CLIENT CLASS
// A typed HTTP client for a specific service with shared auth logic.
// ============================================================================

type RefreshTokenFn = () => Promise<string | null>;

let refreshTokenFn: RefreshTokenFn | null = null;

class ServiceClientClass {
  private instance: AxiosInstance;
  private injectContext: boolean;

  constructor(config: ApiClientConfig) {
    this.injectContext = config.injectContext ?? false;

    this.instance = axios.create({
      baseURL: config.baseURL,
      timeout: config.timeout ?? 10000,
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    });

    this.setupRequestInterceptor();
    this.setupResponseInterceptor();
  }

  // --------------------------------------------------------------------------
  // Request Interceptor
  // --------------------------------------------------------------------------

  private setupRequestInterceptor(): void {
    this.instance.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        const token = getTenantToken();

        if (token && config.headers) {
          // eslint-disable-next-line no-console
          console.log('[debug erp] Injecting Authorization header');
          config.headers.Authorization = `Bearer ${token}`;
        }

        // Note: X-Tenant-ID removed - no longer multi-tenant

        // Inject context headers if required (X-Module, X-Router)
        if (this.injectContext && config.headers) {
          const router = StorageClient.getString('router', 'cookie') ?? '';
          const routerSegments = router.split(':');
          if (routerSegments.length >= 2) {
            config.headers['X-Module'] = routerSegments[0];
            config.headers['x-router'] = routerSegments[1];
          }
        }

        return config;
      },
      (error: AxiosError) => {
        return Promise.reject(error);
      },
    );
  }

  // --------------------------------------------------------------------------
  // Response Interceptor (Refresh + Redirect with Loop Protection)
  // --------------------------------------------------------------------------

  private setupResponseInterceptor(): void {
    let redirectAttempt = 0;
    const MAX_REDIRECT_ATTEMPTS = 3;
    let lastRedirectTime = 0;
    const REDIRECT_COOLDOWN_MS = 5000; // 5 seconds cooldown between redirects

    this.instance.interceptors.response.use(
      (response: AxiosResponse) => response,
      async (error: AxiosError<ApiError>) => {
        const originalRequest = error.config as
          | (InternalAxiosRequestConfig & { _retry?: boolean })
          | undefined;

        if (
          error.response?.status === 401 &&
          originalRequest &&
          !originalRequest._retry
        ) {
          originalRequest._retry = true;

          if (refreshTokenFn) {
            // eslint-disable-next-line no-console
            console.log(
              '[debug erp] 401 Unauthorized. Attempting token refresh...',
            );
            const refreshed = await refreshTokenFn();
            if (refreshed) {
              // eslint-disable-next-line no-console
              console.log(
                '[debug erp] Token refreshed. Retrying original request.',
              );
              // Reset redirect counter on successful refresh
              redirectAttempt = 0;
              return this.instance.request(originalRequest);
            }
          }

          // Prevent rapid redirects (potential loop)
          const now = Date.now();
          if (now - lastRedirectTime < REDIRECT_COOLDOWN_MS) {
            // eslint-disable-next-line no-console
            console.warn(
              '[debug erp] Redirect cooldown active. Preventing redirect loop.',
            );
            // Don't redirect, just reject the error
            const apiError: ApiError = {
              message: 'Authentication failed. Please try again later.',
              errors: error.response?.data?.errors,
              response: error.response,
            };
            return Promise.reject(apiError);
          }

          // Check redirect loop protection
          redirectAttempt++;
          if (redirectAttempt >= MAX_REDIRECT_ATTEMPTS) {
            // eslint-disable-next-line no-console
            console.error(
              '[debug erp] Max redirect attempts reached. Possible redirect loop detected.',
            );
            // Clear storage and break the loop
            StorageClient.remove('tenant_token', 'cookie');
            StorageClient.remove('portal_token', 'cookie');
            redirectAttempt = 0;
          }

          lastRedirectTime = now;

          const portalToken = getPortalToken();
          const tenantToken = getTenantToken();

          if (!tenantToken && portalToken) {
            // eslint-disable-next-line no-console
            console.log(
              '[debug erp] No tenant token but portal token exists. Redirecting to select-tenant.',
            );
            redirectToPortalSelectTenant();
          } else {
            // eslint-disable-next-line no-console
            console.log(
              '[debug erp] No valid tokens or refresh failed. Redirecting to portal login.',
            );
            redirectToPortalLogin();
          }
        }

        const apiError: ApiError = {
          message:
            error.response?.data?.message ||
            error.message ||
            'An unexpected error occurred',
          errors: error.response?.data?.errors,
          response: error.response,
        };

        return Promise.reject(apiError);
      },
    );
  }

  // --------------------------------------------------------------------------
  // Type-Safe HTTP Methods
  // --------------------------------------------------------------------------

  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.instance.get<ApiResponse<T>>(url, config);
    return response.data.data;
  }

  async post<T, D = unknown>(
    url: string,
    data?: D,
    config?: AxiosRequestConfig,
  ): Promise<T> {
    const response = await this.instance.post<ApiResponse<T>>(
      url,
      data,
      config,
    );
    return response.data.data;
  }

  async put<T, D = unknown>(
    url: string,
    data?: D,
    config?: AxiosRequestConfig,
  ): Promise<T> {
    const response = await this.instance.put<ApiResponse<T>>(url, data, config);
    return response.data.data;
  }

  async patch<T, D = unknown>(
    url: string,
    data?: D,
    config?: AxiosRequestConfig,
  ): Promise<T> {
    const response = await this.instance.patch<ApiResponse<T>>(
      url,
      data,
      config,
    );
    return response.data.data;
  }

  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.instance.delete<ApiResponse<T>>(url, config);
    return response.data.data;
  }

  /**
   * Raw request method for cases where you need the full AxiosResponse.
   */
  async raw<T>(config: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.instance.request<T>(config);
  }

  /**
   * Get the underlying Axios instance for advanced use cases.
   */
  getAxiosInstance(): AxiosInstance {
    return this.instance;
  }
}

// ============================================================================
// SERVICE CLIENT FACTORY
// ============================================================================

/** Cache of created service clients */
const serviceClientCache = new Map<ServiceName, ServiceClientClass>();

/**
 * Creates or retrieves a cached service client for the given service name.
 */
export function getServiceClient(serviceName: ServiceName): ServiceClientClass {
  // Return cached client if exists
  if (serviceClientCache.has(serviceName)) {
    return serviceClientCache.get(serviceName)!;
  }

  const config = getServiceConfig(serviceName);
  const baseURL = getServiceUrl(serviceName);

  const client = new ServiceClientClass({
    baseURL,
    timeout: 10000,
    injectContext: config.requiresContext,
  });

  serviceClientCache.set(serviceName, client);
  return client;
}

// ============================================================================
// API OBJECT - All Services
// ============================================================================

/**
 * Centralized API object providing typed access to all ERP services.
 *
 * @example
 * ```ts
 * import { api } from '@/lib/api/client';
 *
 * // Access Portal service
 * const profile = await api.portal.get<UserProfile>('/api/v1/users/me');
 *
 * // Access Inventory service
 * const units = await api.inventory.get<Unit[]>('unit/');
 *
 * // Access User Management service
 * const users = await api.userManagement.get<User[]>('user/');
 * ```
 */
export const api = {
  get portal() {
    return getServiceClient('portal');
  },
  get userManagement() {
    return getServiceClient('userManagement');
  },
  get erpAccessManagement() {
    return getServiceClient('erpAccessManagement');
  },
  get inventory() {
    return getServiceClient('inventory');
  },
  get manufacturing() {
    return getServiceClient('manufacturing');
  },
  get accountPayable() {
    return getServiceClient('accountPayable');
  },
  get accountReceivable() {
    return getServiceClient('accountReceivable');
  },
  get cashBank() {
    return getServiceClient('cashBank');
  },
  get hrm() {
    return getServiceClient('hrm');
  },
  get fixedAsset() {
    return getServiceClient('fixedAsset');
  },
  get purchasing() {
    return getServiceClient('purchasing');
  },
  get sales() {
    return getServiceClient('sales');
  },
  get generalSystem() {
    return getServiceClient('generalSystem');
  },
  get generalLedger() {
    return getServiceClient('generalLedger');
  },
  get scheduling() {
    return getServiceClient('scheduling');
  },
};

// ============================================================================
// LEGACY EXPORTS (Backward Compatibility)
// ============================================================================

/**
 * @deprecated Use `api.portal` instead.
 * Legacy singleton ApiClient for Portal service.
 */
class ApiClientClass extends ServiceClientClass {
  // No additional methods needed for mock
}

const getBaseUrl = (): string => {
  if (typeof window === 'undefined') {
    return (
      process.env.NEXT_PUBLIC_API_PORTAL_KONG ||
      process.env.NEXT_PUBLIC_API_LOCAL_PORTAL_MANAGEMENT ||
      'http://localhost:3502'
    );
  }

  const isProduction = process.env.NODE_ENV === 'production';
  return isProduction
    ? process.env.NEXT_PUBLIC_API_PORTAL_KONG || 'https://api.erplabiim.com'
    : process.env.NEXT_PUBLIC_API_LOCAL_PORTAL_MANAGEMENT ||
        'http://localhost:3502';
};

/**
 * @deprecated Use `api.portal` instead.
 */
export const apiClient = new ApiClientClass({
  baseURL: getBaseUrl(),
  timeout: 10000,
});

/**
 * Register refresh token function for 401 handling
 */
export const setRefreshTokenFn = (fn: RefreshTokenFn) => {
  refreshTokenFn = fn;
};

export default apiClient;
export { ServiceClientClass };
export type { ServiceName };
