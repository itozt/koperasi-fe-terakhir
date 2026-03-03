import {
  Calendar as IconCalendar,
  DollarSign as IconDollarSignCircle,
  Folder as IconFolder,
  Heart as IconHeart,
  Info as IconInfoCircle,
  Mail as IconMail,
  Phone as IconPhone,
  User as IconUser,
} from 'lucide-react';
import React from 'react';

import { InsuranceProperty } from '@/helpers/utils/hrm/insurance';

interface IInsuranceDetail {
  data: InsuranceProperty;
}

const InsuranceDetailComponent = ({ data }: IInsuranceDetail) => {
  // Helper function to render info cards
  const renderInfoCard = (
    label: string,
    value: string | number | null | undefined,
    icon: React.ReactNode,
    colorClass = 'text-blue-600',
  ) => {
    if (!value && value !== 0) return null;

    return (
      <div className='rounded-lg border border-gray-200 bg-white p-4 shadow-sm hover:shadow-md transition-shadow duration-200 dark:border-gray-700 dark:bg-gray-800'>
        <div className='flex items-center gap-3'>
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-lg bg-gray-50 ${colorClass} dark:bg-gray-600`}
          >
            {icon}
          </div>
          <div className='flex-1'>
            <p className='text-sm font-medium text-gray-500 dark:text-gray-400'>
              {label}
            </p>
            <p className='text-lg font-semibold text-gray-900 dark:text-gray-100 break-words'>
              {value}
            </p>
          </div>
        </div>
      </div>
    );
  };

  const renderTextAreaCard = (
    label: string,
    value: string | null | undefined,
    icon: React.ReactNode,
    colorClass = 'text-blue-600',
  ) => {
    if (!value) return null;

    return (
      <div className='rounded-lg border border-gray-200 bg-white p-4 shadow-sm hover:shadow-md transition-shadow duration-200 dark:border-gray-700 dark:bg-gray-800'>
        <div className='flex items-start gap-3'>
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-lg bg-gray-50 ${colorClass} dark:bg-gray-600 mt-1`}
          >
            {icon}
          </div>
          <div className='flex-1'>
            <p className='text-sm font-medium text-gray-500 dark:text-gray-400 mb-2'>
              {label}
            </p>
            <p className='text-gray-900 dark:text-gray-100 whitespace-pre-wrap'>
              {value}
            </p>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className='space-y-6'>
      {/* Modern Header */}
      <div className='panel border-white-light'>
        <div className='mb-6'>
          <div className='flex items-center gap-3 mb-2'>
            <div className='flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg'>
              <IconHeart className='h-6 w-6' />
            </div>
            <div>
              <h1 className='text-2xl font-bold text-gray-900 dark:text-white'>
                {data?.name || 'Insurance Details'}
              </h1>
              <p className='text-sm text-gray-600 dark:text-gray-400'>
                Comprehensive insurance plan information and coverage details
              </p>
            </div>
          </div>

          {/* Statistics Cards */}
          <div className='grid grid-cols-1 gap-4 sm:grid-cols-3 mt-6'>
            <div className='rounded-xl bg-gradient-to-r from-green-500 to-green-600 p-6 text-white shadow-lg'>
              <div className='flex items-center justify-between'>
                <div>
                  <p className='text-green-100'>Coverage Type</p>
                  <p className='text-2xl font-bold'>
                    {data?.contribution_type || 'N/A'}
                  </p>
                </div>
                <IconDollarSignCircle className='h-8 w-8 text-green-200' />
              </div>
            </div>

            <div className='rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 p-6 text-white shadow-lg'>
              <div className='flex items-center justify-between'>
                <div>
                  <p className='text-blue-100'>Effective Date</p>
                  <p className='text-2xl font-bold'>
                    {data?.effective_date
                      ? new Date(data.effective_date).toLocaleDateString()
                      : 'N/A'}
                  </p>
                </div>
                <IconCalendar className='h-8 w-8 text-blue-200' />
              </div>
            </div>

            <div className='rounded-xl bg-gradient-to-r from-purple-500 to-purple-600 p-6 text-white shadow-lg'>
              <div className='flex items-center justify-between'>
                <div>
                  <p className='text-purple-100'>Status</p>
                  <p className='text-2xl font-bold'>{data?.status || 'N/A'}</p>
                </div>
                <IconInfoCircle className='h-8 w-8 text-purple-200' />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Panel */}
      <div className='panel border-white-light h-full gap-5 space-y-5 px-5'>
        <div className='active pt-5'>
          {/* === Basic Information === */}
          <div className='mb-8'>
            <div className='rounded-xl bg-white dark:bg-[#1b2e4b] border border-white-light dark:border-[#191e3a] shadow-lg'>
              <div className='p-6 border-b border-white-light dark:border-[#191e3a]'>
                <div className='flex items-center gap-3 mb-2'>
                  <div className='flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-r from-blue-500 to-blue-600 text-white'>
                    <IconInfoCircle className='h-5 w-5' />
                  </div>
                  <div>
                    <h2 className='text-lg font-bold text-gray-900 dark:text-white'>
                      Basic Information
                    </h2>
                    <p className='text-sm text-gray-600 dark:text-gray-400'>
                      Key details and attributes of this insurance plan
                    </p>
                  </div>
                </div>
              </div>

              <div className='p-6'>
                {/* Basic Information Grid */}
                <div className='grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3'>
                  <div className='space-y-2'>
                    <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                      <IconFolder className='h-4 w-4 text-blue-500' />
                      Insurance Code
                    </label>
                    <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                      <span className='text-gray-900 dark:text-white font-medium'>
                        {data?.code || 'N/A'}
                      </span>
                    </div>
                  </div>

                  <div className='space-y-2'>
                    <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                      <IconHeart className='h-4 w-4 text-green-500' />
                      Insurance Name
                    </label>
                    <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                      <span className='text-gray-900 dark:text-white font-medium'>
                        {data?.name || 'N/A'}
                      </span>
                    </div>
                  </div>

                  <div className='space-y-2'>
                    <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                      <IconInfoCircle className='h-4 w-4 text-purple-500' />
                      Legal Name
                    </label>
                    <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                      <span className='text-gray-900 dark:text-white font-medium'>
                        {data?.legal_name || 'N/A'}
                      </span>
                    </div>
                  </div>

                  <div className='space-y-2'>
                    <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                      <IconInfoCircle className='h-4 w-4 text-indigo-500' />
                      Insurance Type
                    </label>
                    <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                      <span className='text-gray-900 dark:text-white font-medium'>
                        {data?.insurance_type || 'N/A'}
                      </span>
                    </div>
                  </div>

                  <div className='space-y-2'>
                    <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                      <IconUser className='h-4 w-4 text-orange-500' />
                      Provider Type
                    </label>
                    <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                      <span className='text-gray-900 dark:text-white font-medium'>
                        {data?.provider_type || 'N/A'}
                      </span>
                    </div>
                  </div>

                  <div className='space-y-2'>
                    <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                      <IconInfoCircle className='h-4 w-4 text-red-500' />
                      Status
                    </label>
                    <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          data?.status === 'ACTIVE'
                            ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                            : 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
                        }`}
                      >
                        {data?.status || 'N/A'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* === Financial Information === */}
          <div className='mb-8'>
            <div className='rounded-xl bg-white dark:bg-[#1b2e4b] border border-white-light dark:border-[#191e3a] shadow-lg'>
              <div className='p-6 border-b border-white-light dark:border-[#191e3a]'>
                <div className='flex items-center gap-3 mb-2'>
                  <div className='flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-r from-green-500 to-green-600 text-white'>
                    <IconDollarSignCircle className='h-5 w-5' />
                  </div>
                  <div>
                    <h2 className='text-lg font-bold text-gray-900 dark:text-white'>
                      Financial Information
                    </h2>
                    <p className='text-sm text-gray-600 dark:text-gray-400'>
                      Contribution details and financial arrangements
                    </p>
                  </div>
                </div>
              </div>

              <div className='p-6'>
                <div className='grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3'>
                  <div className='space-y-2'>
                    <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                      <IconDollarSignCircle className='h-4 w-4 text-green-500' />
                      Contribution Type
                    </label>
                    <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                      <span className='text-gray-900 dark:text-white font-medium'>
                        {data?.contribution_type || 'N/A'}
                      </span>
                    </div>
                  </div>

                  <div className='space-y-2'>
                    <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                      <IconDollarSignCircle className='h-4 w-4 text-blue-500' />
                      Fixed Amount
                    </label>
                    <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                      <span className='text-gray-900 dark:text-white font-medium'>
                        {data?.fixed_amount || 'N/A'}
                      </span>
                    </div>
                  </div>

                  <div className='space-y-2'>
                    <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                      <IconDollarSignCircle className='h-4 w-4 text-purple-500' />
                      Percentage Amount
                    </label>
                    <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                      <span className='text-gray-900 dark:text-white font-medium'>
                        {data?.percentage_amount
                          ? `${data.percentage_amount}%`
                          : 'N/A'}
                      </span>
                    </div>
                  </div>

                  <div className='space-y-2'>
                    <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                      <IconUser className='h-4 w-4 text-indigo-500' />
                      Employer Contribution
                    </label>
                    <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                      <span className='text-gray-900 dark:text-white font-medium'>
                        {data?.employer_contribution
                          ? `${data.employer_contribution}%`
                          : 'N/A'}
                      </span>
                    </div>
                  </div>

                  <div className='space-y-2'>
                    <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                      <IconUser className='h-4 w-4 text-orange-500' />
                      Employee Contribution
                    </label>
                    <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                      <span className='text-gray-900 dark:text-white font-medium'>
                        {data?.employee_contribution
                          ? `${data.employee_contribution}%`
                          : 'N/A'}
                      </span>
                    </div>
                  </div>

                  <div className='space-y-2'>
                    <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                      <IconDollarSignCircle className='h-4 w-4 text-red-500' />
                      Tax Deductible
                    </label>
                    <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          data?.tax_deductible
                            ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                            : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                        }`}
                      >
                        {data?.tax_deductible ? 'Yes' : 'No'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* === Contact Information === */}
          <div className='mb-8'>
            <div className='rounded-xl bg-white dark:bg-[#1b2e4b] border border-white-light dark:border-[#191e3a] shadow-lg'>
              <div className='p-6 border-b border-white-light dark:border-[#191e3a]'>
                <div className='flex items-center gap-3 mb-2'>
                  <div className='flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-r from-green-500 to-green-600 text-white'>
                    <IconPhone className='h-5 w-5' />
                  </div>
                  <div>
                    <h2 className='text-lg font-bold text-gray-900 dark:text-white'>
                      Contact Information
                    </h2>
                    <p className='text-sm text-gray-600 dark:text-gray-400'>
                      Communication details and contact methods
                    </p>
                  </div>
                </div>
              </div>

              <div className='p-6'>
                <div className='grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3'>
                  <div className='space-y-2'>
                    <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                      <IconPhone className='h-4 w-4 text-green-500' />
                      Phone
                    </label>
                    <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                      <span className='text-gray-900 dark:text-white font-medium'>
                        {data?.phone || 'N/A'}
                      </span>
                    </div>
                  </div>

                  <div className='space-y-2'>
                    <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                      <IconPhone className='h-4 w-4 text-blue-500' />
                      Alternative Phone
                    </label>
                    <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                      <span className='text-gray-900 dark:text-white font-medium'>
                        {data?.alternative_phone || 'N/A'}
                      </span>
                    </div>
                  </div>

                  <div className='space-y-2'>
                    <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                      <IconMail className='h-4 w-4 text-purple-500' />
                      Email
                    </label>
                    <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                      <span className='text-gray-900 dark:text-white font-medium'>
                        {data?.email || 'N/A'}
                      </span>
                    </div>
                  </div>

                  <div className='space-y-2'>
                    <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                      <IconInfoCircle className='h-4 w-4 text-indigo-500' />
                      Website
                    </label>
                    <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                      <span className='text-gray-900 dark:text-white font-medium'>
                        {data?.website || 'N/A'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Person In Charge Section */}
                <div className='mt-8'>
                  <h3 className='text-md font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2'>
                    <IconUser className='h-5 w-5 text-orange-600' />
                    Person In Charge (PIC)
                  </h3>
                  <div className='grid grid-cols-1 gap-6 md:grid-cols-3'>
                    <div className='space-y-2'>
                      <label className='text-sm font-medium text-gray-700 dark:text-gray-300'>
                        PIC Name
                      </label>
                      <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                        <span className='text-gray-900 dark:text-white font-medium'>
                          {data?.pic_name || 'N/A'}
                        </span>
                      </div>
                    </div>

                    <div className='space-y-2'>
                      <label className='text-sm font-medium text-gray-700 dark:text-gray-300'>
                        PIC Phone
                      </label>
                      <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                        <span className='text-gray-900 dark:text-white font-medium'>
                          {data?.pic_phone || 'N/A'}
                        </span>
                      </div>
                    </div>

                    <div className='space-y-2'>
                      <label className='text-sm font-medium text-gray-700 dark:text-gray-300'>
                        PIC Email
                      </label>
                      <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                        <span className='text-gray-900 dark:text-white font-medium'>
                          {data?.pic_email || 'N/A'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* === Provider Information === */}
          <div className='mb-8'>
            <div className='rounded-xl bg-white dark:bg-[#1b2e4b] border border-white-light dark:border-[#191e3a] shadow-lg'>
              <div className='p-6 border-b border-white-light dark:border-[#191e3a]'>
                <div className='flex items-center gap-3 mb-2'>
                  <div className='flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-r from-purple-500 to-purple-600 text-white'>
                    <IconFolder className='h-5 w-5' />
                  </div>
                  <div>
                    <h2 className='text-lg font-bold text-gray-900 dark:text-white'>
                      Provider Information
                    </h2>
                    <p className='text-sm text-gray-600 dark:text-gray-400'>
                      Insurance provider location and address details
                    </p>
                  </div>
                </div>
              </div>

              <div className='p-6'>
                <div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
                  <div className='space-y-2'>
                    <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                      <IconInfoCircle className='h-4 w-4 text-purple-500' />
                      Address
                    </label>
                    <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                      <span className='text-gray-900 dark:text-white font-medium'>
                        {data?.address || 'N/A'}
                      </span>
                    </div>
                  </div>

                  <div className='space-y-2'>
                    <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                      <IconInfoCircle className='h-4 w-4 text-blue-500' />
                      City
                    </label>
                    <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                      <span className='text-gray-900 dark:text-white font-medium'>
                        {data?.city || 'N/A'}
                      </span>
                    </div>
                  </div>

                  <div className='space-y-2'>
                    <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                      <IconInfoCircle className='h-4 w-4 text-green-500' />
                      Province
                    </label>
                    <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                      <span className='text-gray-900 dark:text-white font-medium'>
                        {data?.province || 'N/A'}
                      </span>
                    </div>
                  </div>

                  <div className='space-y-2'>
                    <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                      <IconInfoCircle className='h-4 w-4 text-orange-500' />
                      Postal Code
                    </label>
                    <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                      <span className='text-gray-900 dark:text-white font-medium'>
                        {data?.postal_code || 'N/A'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Financial Information Section */}
          <div className='rounded-lg bg-white p-6 shadow-lg border border-gray-200 dark:bg-gray-800 dark:border-gray-700'>
            <h3 className='flex items-center gap-2 text-xl font-bold text-gray-900 dark:text-gray-100 mb-6'>
              <IconDollarSignCircle className='h-6 w-6 text-green-600' />
              Financial Information
            </h3>
            <div className='grid grid-cols-1 gap-4'>
              {renderInfoCard(
                'Contribution Type',
                data?.contribution_type,
                <IconDollarSignCircle className='h-5 w-5' />,
                'text-green-600',
              )}
              {renderInfoCard(
                'Fixed Amount',
                data?.fixed_amount,
                <IconDollarSignCircle className='h-5 w-5' />,
                'text-green-600',
              )}
              {renderInfoCard(
                'Percentage Amount',
                data?.percentage_amount,
                <IconDollarSignCircle className='h-5 w-5' />,
                'text-green-600',
              )}
              {renderInfoCard(
                'Min Contribution',
                data?.min_contribution,
                <IconDollarSignCircle className='h-5 w-5' />,
                'text-green-600',
              )}
              {renderInfoCard(
                'Max Contribution',
                data?.max_contribution,
                <IconDollarSignCircle className='h-5 w-5' />,
                'text-green-600',
              )}
              {renderInfoCard(
                'Employer Contribution (%)',
                data?.employer_contribution,
                <IconUser className='h-5 w-5' />,
                'text-green-600',
              )}
              {renderInfoCard(
                'Employee Contribution (%)',
                data?.employee_contribution,
                <IconUser className='h-5 w-5' />,
                'text-green-600',
              )}
            </div>
          </div>

          {/* Banking Information Section */}
          <div className='rounded-lg bg-white p-6 shadow-lg border border-gray-200 dark:bg-gray-800 dark:border-gray-700'>
            <h3 className='flex items-center gap-2 text-xl font-bold text-gray-900 dark:text-gray-100 mb-6'>
              <IconDollarSignCircle className='h-6 w-6 text-yellow-600' />
              Banking Information
            </h3>
            <div className='grid grid-cols-1 gap-4'>
              {renderInfoCard(
                'Bank Name',
                data?.bank_name,
                <IconDollarSignCircle className='h-5 w-5' />,
                'text-yellow-600',
              )}
              {renderInfoCard(
                'Account Number',
                data?.bank_account_number,
                <IconDollarSignCircle className='h-5 w-5' />,
                'text-yellow-600',
              )}
              {renderInfoCard(
                'Account Name',
                data?.bank_account_name,
                <IconUser className='h-5 w-5' />,
                'text-yellow-600',
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Full Width Sections */}
      <div className='space-y-6'>
        {/* Policy Information Section */}
        <div className='rounded-lg bg-white p-6 shadow-lg border border-gray-200 dark:bg-gray-800 dark:border-gray-700'>
          <h3 className='flex items-center gap-2 text-xl font-bold text-gray-900 dark:text-gray-100 mb-6'>
            <IconCalendar className='h-6 w-6 text-blue-600' />
            Policy Information
          </h3>
          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4'>
            {renderInfoCard(
              'Policy Number',
              data?.policy_number,
              <IconInfoCircle className='h-5 w-5' />,
              'text-blue-600',
            )}
            {renderInfoCard(
              'Registration Number',
              data?.registration_number,
              <IconInfoCircle className='h-5 w-5' />,
              'text-blue-600',
            )}
            {renderInfoCard(
              'Effective Date',
              data?.effective_date
                ? new Date(data.effective_date).toLocaleDateString()
                : undefined,
              <IconCalendar className='h-5 w-5' />,
              'text-blue-600',
            )}
            {renderInfoCard(
              'End Date',
              data?.end_date
                ? new Date(data.end_date).toLocaleDateString()
                : undefined,
              <IconCalendar className='h-5 w-5' />,
              'text-red-600',
            )}
          </div>
        </div>

        {/* Coverage & Documentation Section */}
        <div className='rounded-lg bg-white p-6 shadow-lg border border-gray-200 dark:bg-gray-800 dark:border-gray-700'>
          <h3 className='flex items-center gap-2 text-xl font-bold text-gray-900 dark:text-gray-100 mb-6'>
            <IconFolder className='h-6 w-6 text-purple-600' />
            Coverage & Documentation
          </h3>
          <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
            {renderTextAreaCard(
              'Coverage Details',
              data?.coverage_details,
              <IconInfoCircle className='h-5 w-5' />,
              'text-purple-600',
            )}
            {renderTextAreaCard(
              'Claim Procedure',
              data?.claim_procedure,
              <IconInfoCircle className='h-5 w-5' />,
              'text-purple-600',
            )}
            {renderTextAreaCard(
              'Description',
              data?.description,
              <IconInfoCircle className='h-5 w-5' />,
              'text-gray-600',
            )}
            {renderTextAreaCard(
              'Notes',
              data?.notes,
              <IconInfoCircle className='h-5 w-5' />,
              'text-gray-600',
            )}
          </div>
        </div>

        {/* Status & Tax Information Section */}
        <div className='rounded-lg bg-white p-6 shadow-lg border border-gray-200 dark:bg-gray-800 dark:border-gray-700'>
          <h3 className='flex items-center gap-2 text-xl font-bold text-gray-900 dark:text-gray-100 mb-6'>
            <IconInfoCircle className='h-6 w-6 text-gray-600' />
            Status & Tax Information
          </h3>
          <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
            {renderInfoCard(
              'Status',
              data?.status,
              <IconInfoCircle className='h-5 w-5' />,
              data?.status === 'ACTIVE' ? 'text-green-600' : 'text-red-600',
            )}
            {renderInfoCard(
              'Tax Deductible',
              data?.tax_deductible ? 'Yes' : 'No',
              <IconDollarSignCircle className='h-5 w-5' />,
              data?.tax_deductible ? 'text-green-600' : 'text-red-600',
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default InsuranceDetailComponent;
