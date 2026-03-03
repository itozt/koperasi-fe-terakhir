import { Metadata } from 'next';

import ComponentValidation from '@/components/apps/taxation/vat/input_invoice/validation/component-validation';

export const metadata: Metadata = {
  title: 'Validation Invoice (e-Faktur Input)',
};

export default function ValidationPage() {
  return <ComponentValidation />;
}
