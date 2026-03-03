import { Metadata } from 'next';
import React from 'react';

import ComponentCharityDetail from '@/components/apps/hrm/information_management/charity/component-charity-detail';

export const metadata: Metadata = {
  title: 'Charity Detail',
};

interface PageProps {
  params: Promise<{ pkid: string }>;
}

const CharityDetailPage = async (props: PageProps) => {
  const params = await props.params;
  const pkid = Number(params.pkid);
  return <ComponentCharityDetail pkid={pkid} />;
};

export default CharityDetailPage;
