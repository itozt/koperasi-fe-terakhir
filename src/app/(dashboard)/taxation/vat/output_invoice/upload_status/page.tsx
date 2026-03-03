import { Metadata } from 'next';

import ComponentUploadStatus from '@/components/apps/taxation/vat/output_invoice/upload_status/component-upload-status';

export const metadata: Metadata = {
  title: 'Tax VAT Upload Status',
};

export default function UploadStatusPage() {
  return <ComponentUploadStatus />;
}
