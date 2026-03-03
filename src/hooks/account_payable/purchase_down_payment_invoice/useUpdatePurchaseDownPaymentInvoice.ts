import { useMutation } from '@tanstack/react-query';

import { PurchaseDownPaymentInvoiceUpdateProperty } from '@/helpers/utils/account_payable/purchase_down_payment_invoice';
import { generateCorrelationId } from '@/helpers/utils/common/uuid';
import AxiosService from '@/services/axiosService';

export const useUpdatePurchaseDownPaymentInvoice = () => {
  return useMutation({
    mutationKey: ['updatePurchaseDownPaymentInvoice'],
    mutationFn: async ({
      data,
      pkid,
    }: {
      data: Partial<PurchaseDownPaymentInvoiceUpdateProperty>;
      pkid: number | string;
    }) => {
      const response = await AxiosService.AxiosServiceAccountPayable.put(
        `purchaseDownPaymentInvoice/${pkid}`,
        data,
        {
          headers: {
            'x-request-id': generateCorrelationId(),
          },
        },
      );
      return response.data;
    },
  });
};
