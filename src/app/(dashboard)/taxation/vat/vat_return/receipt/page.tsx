import { Metadata } from 'next';

import ComponentReceipt from '@/components/apps/taxation/vat/vat_return/receipt/component-receipt';

export const metadata: Metadata = {
  title: 'VAT Return Receipt',
};

export default function VatReturnReceiptPage() {
  return <ComponentReceipt />;
}
