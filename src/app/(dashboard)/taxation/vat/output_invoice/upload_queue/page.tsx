import { Metadata } from 'next';

import ComponentUploadQueue from '@/components/apps/taxation/vat/output_invoice/upload_queue/component-upload-queue';

export const metadata: Metadata = {
  title: 'Tax VAT Upload Queue',
};

const TaxVatUploadQueuePage = () => {
  return <ComponentUploadQueue />;
};

export default TaxVatUploadQueuePage;
