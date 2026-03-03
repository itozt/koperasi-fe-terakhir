import React from 'react';
import { useTranslation } from 'react-i18next';

import { Badge } from '@/components/ui/badge';

interface JournalStatusBadgeProps {
  postStatus: boolean;
}

const JournalStatusBadge: React.FC<JournalStatusBadgeProps> = ({
  postStatus,
}) => {
  const { t } = useTranslation();

  return (
    <Badge
      variant={postStatus ? 'default' : 'secondary'}
      className={
        postStatus
          ? 'bg-green-100 text-green-700 hover:bg-green-200 dark:bg-green-900/30 dark:text-green-400'
          : 'bg-stone-100 text-stone-700 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-400'
      }
    >
      {postStatus ? t('posted') : t('draft')}
    </Badge>
  );
};

export default JournalStatusBadge;
