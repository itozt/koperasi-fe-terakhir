import { Metadata } from 'next';
import React from 'react';

import ComponentRecruitmentRequestDetail from '@/components/apps/hrm/recruitment/recruitment_request/component-recruitment-requst-detail';

export const metadata: Metadata = {
  title: 'Recruitment Request',
};
const RecruitmentRequestDetailPage = async (props: {
  params: Promise<{ pkid: number }>;
}) => {
  const params = await props.params;
  return <ComponentRecruitmentRequestDetail pkid={params.pkid} />;
};

export default RecruitmentRequestDetailPage;
