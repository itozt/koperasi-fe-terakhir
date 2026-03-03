import { Metadata } from 'next';

import ComponentHistory from '@/components/apps/taxation/vat/vat_return/history/component-history';

export const metadata: Metadata = {
  title: 'VAT Return History',
};

export default function VatReturnHistoryPage() {
  return <ComponentHistory />;
}
