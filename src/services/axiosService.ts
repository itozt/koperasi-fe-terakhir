/**
 * @deprecated This file is maintained for backward compatibility.
 * New code should use `import { api } from '@/lib/api/client'` instead.
 *
 * AxiosService now delegates to the new ServiceClientClass infrastructure,
 * providing automatic token refresh, X-Tenant-ID injection, and context headers.
 */
import { AxiosInstance } from 'axios';

import { getServiceClient } from '@/lib/api/client';

class AxiosService {
  static get AxiosServiceUserManagement(): AxiosInstance {
    return getServiceClient('userManagement').getAxiosInstance();
  }

  static get AxiosServiceERPAccessManagement(): AxiosInstance {
    return getServiceClient('erpAccessManagement').getAxiosInstance();
  }

  static get AxiosServiceInventory(): AxiosInstance {
    return getServiceClient('inventory').getAxiosInstance();
  }

  static get AxiosServiceManufacturing(): AxiosInstance {
    return getServiceClient('manufacturing').getAxiosInstance();
  }

  static get AxiosServiceAccountPayable(): AxiosInstance {
    return getServiceClient('accountPayable').getAxiosInstance();
  }

  static get AxiosServiceAccountReceivable(): AxiosInstance {
    return getServiceClient('accountReceivable').getAxiosInstance();
  }

  static get AxiosServiceCashBank(): AxiosInstance {
    return getServiceClient('cashBank').getAxiosInstance();
  }

  static get AxiosServiceHRM(): AxiosInstance {
    return getServiceClient('hrm').getAxiosInstance();
  }

  static get AxiosServiceFixedAsset(): AxiosInstance {
    return getServiceClient('fixedAsset').getAxiosInstance();
  }

  static get AxiosServicePurchasing(): AxiosInstance {
    return getServiceClient('purchasing').getAxiosInstance();
  }

  static get AxiosServiceSales(): AxiosInstance {
    return getServiceClient('sales').getAxiosInstance();
  }

  static get AxiosServiceGeneralSystem(): AxiosInstance {
    return getServiceClient('generalSystem').getAxiosInstance();
  }

  static get AxiosServiceGeneralLedger(): AxiosInstance {
    return getServiceClient('generalLedger').getAxiosInstance();
  }

  static get AxiosServiceScheduling(): AxiosInstance {
    return getServiceClient('scheduling').getAxiosInstance();
  }

  static get AxiosServiceTaxation(): AxiosInstance {
    return getServiceClient('taxation').getAxiosInstance();
  }
}

export default AxiosService;
