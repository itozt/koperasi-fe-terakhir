'use client';

import { useGetOutputInvoiceById } from '@/hooks/taxation/vat/output_invoice/draft/useGetOutputInvoiceById';

import LoadingDetailPage from '@/components/commons/loading-detail-page';

import DetailOutputTaxInvoice from './_components/detail-page-vat-output-draft';

interface OutputTaxInvoiceDetailPageProps {
  id: string;
}

const ComponentOutputTaxInvoiceDetail = ({
  id,
}: OutputTaxInvoiceDetailPageProps) => {
  const { data: detail, isLoading } = useGetOutputInvoiceById(id, true);

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : detail ? (
          <DetailOutputTaxInvoice data={detail} />
        ) : null}
      </div>
    </div>
  );
};
export default ComponentOutputTaxInvoiceDetail;
