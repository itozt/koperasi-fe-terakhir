import { Metadata } from 'next';
import React from 'react';

import ComponentTransferRequest from '@/components/apps/hrm/recruitment/transfer_request/component-transfer-request';

export const metadata: Metadata = {
  title: 'Transfer Request',
};

const TransferRequestPage = () => {
  return <ComponentTransferRequest />;
};

export default TransferRequestPage;
