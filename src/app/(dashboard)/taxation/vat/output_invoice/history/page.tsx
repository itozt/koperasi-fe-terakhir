import { Metadata } from 'next';

import ComponentHistory from '@/components/apps/taxation/vat/output_invoice/history/component-history';

export const metadata: Metadata = {
  title: 'e-Faktur Output — History',
};

export default function HistoryPage() {
  return <ComponentHistory />;
}
