import { Metadata } from 'next';

import ComponentSubmission from '@/components/apps/taxation/vat/vat_return/submission/component-submission';

export const metadata: Metadata = {
  title: 'VAT Return Submission',
};

export default function VatReturnSubmissionPage() {
  return <ComponentSubmission />;
}
