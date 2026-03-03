import { Metadata } from 'next';

import ComponentDraft from '@/components/apps/taxation/vat/vat_return/draft/component-draft';

export const metadata: Metadata = {
  title: 'Draft VAT Return',
};

export default function VatReturnDraftPage() {
  return <ComponentDraft />;
}
