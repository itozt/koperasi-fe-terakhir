import { Metadata } from 'next';

import ComponentMatching from '@/components/apps/taxation/vat/input_invoice/matching/component-matching';

export const metadata: Metadata = {
  title: 'Match Invoice (e-Faktur Matching)',
};

export default function MatchingPage() {
  return <ComponentMatching />;
}
