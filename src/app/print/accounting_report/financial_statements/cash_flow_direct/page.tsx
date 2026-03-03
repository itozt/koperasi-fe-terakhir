import { Metadata } from 'next';

import ComponentCashFlowDirect from '@/components/apps/accounting_report/cash_flow_direct/component-cash-flow-direct';

export const metadata: Metadata = {
  title: 'Laporan Arus Kas (Langsung)',
  description: 'Laporan Arus Kas Langsung - Direct Cash Flow Report',
};

const CashFlowDirectPage = () => {
  return <ComponentCashFlowDirect />;
};

export default CashFlowDirectPage;
