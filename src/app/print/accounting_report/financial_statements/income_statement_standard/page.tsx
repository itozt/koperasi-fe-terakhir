import { Metadata } from 'next';

import ComponentIncomeStatementStandard from '@/components/apps/accounting_report/income_statement_standard/component-income-statement-standard';

export const metadata: Metadata = {
  title: 'Laporan Laba/Rugi Standar',
  description: 'Laporan Laba/Rugi Standar - Income Statement Standard Report',
};

const IncomeStatementStandardPage = () => {
  return <ComponentIncomeStatementStandard />;
};

export default IncomeStatementStandardPage;
