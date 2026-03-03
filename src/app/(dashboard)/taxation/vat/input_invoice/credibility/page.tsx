import { Metadata } from 'next';

import ComponentCredibility from '@/components/apps/taxation/vat/input_invoice/credibility/component-credibility';

export const metadata: Metadata = {
  title: 'Credibility Check (Input Invoice)',
};

export default function CredibilityPage() {
  return <ComponentCredibility />;
}
