'use client';

import { useGetTaxDocument } from '@/hooks/taxation/master_data/taxpayer_profile/tax_document/useGetTaxDocument';

import LoadingDetailPage from '@/components/commons/loading-detail-page';

import TaxDocumentDetailComponent from './_components/detail-page-tax-document';

interface ITaxDocumentDetailProps {
  id: string;
}

const ComponentTaxDocumentDetail = ({ id }: ITaxDocumentDetailProps) => {
  const { data: detail, isLoading } = useGetTaxDocument(id, {
    includeRelation: true,
    includeDeleted: true,
  });

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : detail ? (
          <TaxDocumentDetailComponent data={detail} />
        ) : null}
      </div>
    </div>
  );
};

export default ComponentTaxDocumentDetail;
