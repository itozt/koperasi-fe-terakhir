import { Metadata } from 'next';

import ComponentsDashboardTaxation from '@/components/dashboard/components-dashboard-taxation';

export const metadata: Metadata = {
  title: 'ERP Admin',
};

const TaxationDashboard = () => {
  return <ComponentsDashboardTaxation />;
};

export default TaxationDashboard;
