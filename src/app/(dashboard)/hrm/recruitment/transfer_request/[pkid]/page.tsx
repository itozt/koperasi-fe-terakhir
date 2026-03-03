import { Metadata } from 'next';
import React from 'react';

import ComponentTransferRequestDetail from '@/components/apps/hrm/recruitment/transfer_request/component-transfer-request-detail';

export const metadata: Metadata = {
  title: 'Transfer Request Detail',
};

const TransferRequestDetailPage = async (props: {
  params: Promise<{ pkid: number }>;
}) => {
  const params = await props.params;
  return <ComponentTransferRequestDetail pkid={params.pkid} />;
};

export default TransferRequestDetailPage;
