import { Metadata } from 'next';

import ComponentReturnsReplacement from '@/components/apps/taxation/vat/output_invoice/returns_replacement/component-returns_replacement';

export const metadata: Metadata = {
  title: 'Returns & Replacement (e-Faktur Output)',
};

export default function ReturnsReplacementPage() {
  return <ComponentReturnsReplacement />;
}
