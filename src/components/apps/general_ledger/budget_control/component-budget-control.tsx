'use client';

import { ArrowLeftRight, BarChart3, Calculator } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

import BudgetMonitoringTab from './budget-monitoring-tab';
import BudgetTargetTab from './budget-target-tab';
import BudgetTransferTab from './budget-transfer-tab';

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const ComponentBudgetControl: React.FC = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('setup');

  return (
    <div className='flex flex-col space-y-4'>
      {/* Page Header */}
      <div className='flex flex-col gap-1 border-l-4 border-orange-500 pl-4 py-2 bg-stone-50 dark:bg-stone-900 rounded-r-md'>
        <h1 className='text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-100'>
          {t('budget_control')}
        </h1>
        <p className='text-sm text-stone-500 dark:text-stone-400'>
          {t('budget_control_description')}
        </p>
      </div>

      {/* Tabs Navigation */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className='w-full'>
        <TabsList className='grid w-full grid-cols-3 lg:w-[600px]'>
          <TabsTrigger value='setup' className='flex items-center gap-2'>
            <Calculator className='h-4 w-4' />
            <span className='hidden sm:inline'>{t('budget_setup')}</span>
            <span className='sm:hidden'>{t('setup')}</span>
          </TabsTrigger>
          <TabsTrigger value='transfer' className='flex items-center gap-2'>
            <ArrowLeftRight className='h-4 w-4' />
            <span className='hidden sm:inline'>{t('budget_transfer')}</span>
            <span className='sm:hidden'>{t('transfer')}</span>
          </TabsTrigger>
          <TabsTrigger value='monitoring' className='flex items-center gap-2'>
            <BarChart3 className='h-4 w-4' />
            <span className='hidden sm:inline'>{t('budget_monitoring')}</span>
            <span className='sm:hidden'>{t('monitoring')}</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value='setup' className='mt-4'>
          <BudgetTargetTab />
        </TabsContent>

        <TabsContent value='transfer' className='mt-4'>
          <BudgetTransferTab />
        </TabsContent>

        <TabsContent value='monitoring' className='mt-4'>
          <BudgetMonitoringTab />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ComponentBudgetControl;
