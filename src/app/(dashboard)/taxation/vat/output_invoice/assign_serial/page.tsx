import { Metadata } from 'next';

import ComponentAssignSerial from '@/components/apps/taxation/vat/output_invoice/assign_serial/component-assign-serial';

export const metadata: Metadata = {
  title: 'Assign Serial Number (NSFP)',
};

export default function AssignSerialPage() {
  return <ComponentAssignSerial />;
}
