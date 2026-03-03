import { Metadata } from 'next';

import ComponentGenerateXml from '@/components/apps/taxation/vat/output_invoice/generate_xml/component-generate-xml';

export const metadata: Metadata = {
  title: 'Tax VAT — Generate XML',
};

export default function GenerateXmlPage() {
  return <ComponentGenerateXml />;
}
