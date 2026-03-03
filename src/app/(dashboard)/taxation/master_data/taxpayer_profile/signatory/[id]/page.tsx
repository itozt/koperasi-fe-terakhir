import { Metadata } from 'next';

import ComponentSignatoryDetail from '@/components/apps/taxation/master_data/taxpayer_profile/signatory/component-signatory-detail';
export const metadata: Metadata = {
  title: 'Signatory Detail',
};

const SignatoryDetailPage = async (props: {
  params: Promise<{ id: string }>;
}) => {
  const params = await props.params;
  return <ComponentSignatoryDetail id={params.id} />;
};

export default SignatoryDetailPage;
