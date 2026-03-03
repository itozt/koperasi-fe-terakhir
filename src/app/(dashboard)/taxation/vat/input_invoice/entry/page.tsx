import { Metadata } from 'next';

import ComponentEntry from '@/components/apps/taxation/vat/input_invoice/entry/component-entry';

export const metadata: Metadata = {
  title: 'Tax VAT Input Invoice Entry',
};

export default function InvoiceEntryPage() {
  return <ComponentEntry />;
}
