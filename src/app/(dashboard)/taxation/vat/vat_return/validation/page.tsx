import { Metadata } from 'next';

import ComponentValidation from '@/components/apps/taxation/vat/vat_return/validation/component-validation';

export const metadata: Metadata = {
  title: 'VAT Return Validation',
};

export default function VatReturnValidationPage() {
  return <ComponentValidation />;
}
