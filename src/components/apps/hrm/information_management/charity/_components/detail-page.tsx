import {
  CreditCard,
  DollarSign,
  Heart,
  Home,
  Info,
  Mail,
  MapPin,
  Phone,
  User,
} from 'lucide-react';
import React from 'react';

import { CharityProperty } from '@/helpers/utils/hrm/charity';

interface ICharityDetail {
  data: CharityProperty;
}

const CharityDetailComponent = ({ data }: ICharityDetail) => {
  return (
    <div className='space-y-6'>
      <div className='panel border-white-light'>
        <div className='mb-6'>
          <div className='flex items-center gap-3 mb-2'>
            <div className='flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-r from-pink-500 to-red-500 text-white shadow-lg'>
              <Heart className='h-6 w-6' />
            </div>
            <div>
              <h1 className='text-2xl font-bold text-gray-900 dark:text-white'>
                {data?.name || 'Charity Details'}
              </h1>
              <p className='text-sm text-gray-600 dark:text-gray-400'>
                Comprehensive information and details for this charity
                organization
              </p>
            </div>
          </div>

          {/* Statistics Cards */}
          <div className='grid grid-cols-1 gap-4 sm:grid-cols-3 mt-6'>
            <div className='rounded-xl bg-gradient-to-r from-green-500 to-green-600 p-6 text-white shadow-lg'>
              <div className='flex items-center justify-between'>
                <div>
                  <p className='text-green-100'>Status</p>
                  <p className='text-2xl font-bold'>{data?.status || 'N/A'}</p>
                </div>
                <Info className='h-8 w-8 text-green-200' />
              </div>
            </div>

            <div className='rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 p-6 text-white shadow-lg'>
              <div className='flex items-center justify-between'>
                <div>
                  <p className='text-blue-100'>Organization Type</p>
                  <p className='text-lg font-bold'>
                    {data?.organization_type || 'N/A'}
                  </p>
                </div>
                <Home className='h-8 w-8 text-blue-200' />
              </div>
            </div>

            <div className='rounded-xl bg-gradient-to-r from-purple-500 to-purple-600 p-6 text-white shadow-lg'>
              <div className='flex items-center justify-between'>
                <div>
                  <p className='text-purple-100'>Tax Deductible</p>
                  <p className='text-2xl font-bold'>
                    {data?.tax_deduction ? 'Yes' : 'No'}
                  </p>
                </div>
                <DollarSign className='h-8 w-8 text-purple-200' />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Basic Information Section */}
      <div className='panel border-white-light'>
        <div className='rounded-xl bg-white dark:bg-[#1b2e4b] border border-white-light dark:border-[#191e3a] shadow-lg'>
          <div className='p-6 border-b border-white-light dark:border-[#191e3a]'>
            <div className='flex items-center gap-3 mb-2'>
              <div className='flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-r from-blue-500 to-blue-600 text-white'>
                <Info className='h-5 w-5' />
              </div>
              <div>
                <h2 className='text-lg font-bold text-gray-900 dark:text-white'>
                  Basic Information
                </h2>
                <p className='text-sm text-gray-600 dark:text-gray-400'>
                  Core details and organizational information
                </p>
              </div>
            </div>
          </div>

          <div className='p-6'>
            <div className='grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3'>
              <div className='space-y-2'>
                <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                  <Info className='h-4 w-4 text-blue-500' />
                  Code
                </label>
                <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                  <span className='text-gray-900 dark:text-white font-medium'>
                    {data?.code || 'N/A'}
                  </span>
                </div>
              </div>

              <div className='space-y-2'>
                <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                  <Heart className='h-4 w-4 text-pink-500' />
                  Name
                </label>
                <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                  <span className='text-gray-900 dark:text-white font-medium'>
                    {data?.name || 'N/A'}
                  </span>
                </div>
              </div>

              {data?.legal_name && (
                <div className='space-y-2'>
                  <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                    <Home className='h-4 w-4 text-purple-500' />
                    Legal Name
                  </label>
                  <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                    <span className='text-gray-900 dark:text-white font-medium'>
                      {data.legal_name}
                    </span>
                  </div>
                </div>
              )}

              <div className='space-y-2'>
                <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                  <Home className='h-4 w-4 text-indigo-500' />
                  Organization Type
                </label>
                <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                  <span className='text-gray-900 dark:text-white font-medium'>
                    {data?.organization_type || 'N/A'}
                  </span>
                </div>
              </div>

              <div className='space-y-2'>
                <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                  <Info className='h-4 w-4 text-green-500' />
                  Status
                </label>
                <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                  <span className='text-gray-900 dark:text-white font-medium'>
                    {data?.status || 'N/A'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Contact Information Section */}
      <div className='panel border-white-light'>
        <div className='rounded-xl bg-white dark:bg-[#1b2e4b] border border-white-light dark:border-[#191e3a] shadow-lg'>
          <div className='p-6 border-b border-white-light dark:border-[#191e3a]'>
            <div className='flex items-center gap-3 mb-2'>
              <div className='flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-r from-green-500 to-green-600 text-white'>
                <MapPin className='h-5 w-5' />
              </div>
              <div>
                <h2 className='text-lg font-bold text-gray-900 dark:text-white'>
                  Contact Information
                </h2>
                <p className='text-sm text-gray-600 dark:text-gray-400'>
                  Address, phone, email and website details
                </p>
              </div>
            </div>
          </div>

          <div className='p-6'>
            <div className='grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3'>
              <div className='space-y-2'>
                <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                  <MapPin className='h-4 w-4 text-blue-500' />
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
                  <MapPin className='h-4 w-4 text-green-500' />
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
                  <MapPin className='h-4 w-4 text-purple-500' />
                  Province
                </label>
                <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                  <span className='text-gray-900 dark:text-white font-medium'>
                    {data?.province || 'N/A'}
                  </span>
                </div>
              </div>

              {data?.postal_code && (
                <div className='space-y-2'>
                  <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                    <MapPin className='h-4 w-4 text-indigo-500' />
                    Postal Code
                  </label>
                  <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                    <span className='text-gray-900 dark:text-white font-medium'>
                      {data.postal_code}
                    </span>
                  </div>
                </div>
              )}

              <div className='space-y-2'>
                <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                  <Phone className='h-4 w-4 text-orange-500' />
                  Phone
                </label>
                <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                  <span className='text-gray-900 dark:text-white font-medium'>
                    {data?.phone || 'N/A'}
                  </span>
                </div>
              </div>

              {data?.alternative_phone && (
                <div className='space-y-2'>
                  <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                    <Phone className='h-4 w-4 text-red-500' />
                    Alternative Phone
                  </label>
                  <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                    <span className='text-gray-900 dark:text-white font-medium'>
                      {data.alternative_phone}
                    </span>
                  </div>
                </div>
              )}

              <div className='space-y-2'>
                <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                  <Mail className='h-4 w-4 text-blue-500' />
                  Email
                </label>
                <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                  <span className='text-gray-900 dark:text-white font-medium'>
                    {data?.email || 'N/A'}
                  </span>
                </div>
              </div>

              {data?.website && (
                <div className='space-y-2'>
                  <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                    <Info className='h-4 w-4 text-purple-500' />
                    Website
                  </label>
                  <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                    <span className='text-gray-900 dark:text-white font-medium'>
                      {data.website}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Person in Charge Section */}
      <div className='panel border-white-light'>
        <div className='rounded-xl bg-white dark:bg-[#1b2e4b] border border-white-light dark:border-[#191e3a] shadow-lg'>
          <div className='p-6 border-b border-white-light dark:border-[#191e3a]'>
            <div className='flex items-center gap-3 mb-2'>
              <div className='flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-r from-orange-500 to-orange-600 text-white'>
                <User className='h-5 w-5' />
              </div>
              <div>
                <h2 className='text-lg font-bold text-gray-900 dark:text-white'>
                  Person in Charge (PIC)
                </h2>
                <p className='text-sm text-gray-600 dark:text-gray-400'>
                  Contact person and responsible individual
                </p>
              </div>
            </div>
          </div>

          <div className='p-6'>
            <div className='grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3'>
              <div className='space-y-2'>
                <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                  <User className='h-4 w-4 text-blue-500' />
                  PIC Name
                </label>
                <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                  <span className='text-gray-900 dark:text-white font-medium'>
                    {data?.pic_name || 'N/A'}
                  </span>
                </div>
              </div>

              <div className='space-y-2'>
                <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                  <Phone className='h-4 w-4 text-green-500' />
                  PIC Phone
                </label>
                <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                  <span className='text-gray-900 dark:text-white font-medium'>
                    {data?.pic_phone || 'N/A'}
                  </span>
                </div>
              </div>

              {data?.pic_email && (
                <div className='space-y-2'>
                  <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                    <Mail className='h-4 w-4 text-purple-500' />
                    PIC Email
                  </label>
                  <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                    <span className='text-gray-900 dark:text-white font-medium'>
                      {data.pic_email}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bank Information Section */}
      <div className='panel border-white-light'>
        <div className='rounded-xl bg-white dark:bg-[#1b2e4b] border border-white-light dark:border-[#191e3a] shadow-lg'>
          <div className='p-6 border-b border-white-light dark:border-[#191e3a]'>
            <div className='flex items-center gap-3 mb-2'>
              <div className='flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-r from-teal-500 to-teal-600 text-white'>
                <CreditCard className='h-5 w-5' />
              </div>
              <div>
                <h2 className='text-lg font-bold text-gray-900 dark:text-white'>
                  Bank Information
                </h2>
                <p className='text-sm text-gray-600 dark:text-gray-400'>
                  Banking details and account information
                </p>
              </div>
            </div>
          </div>

          <div className='p-6'>
            <div className='grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3'>
              <div className='space-y-2'>
                <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                  <Home className='h-4 w-4 text-blue-500' />
                  Bank Name
                </label>
                <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                  <span className='text-gray-900 dark:text-white font-medium'>
                    {data?.bank_name || 'N/A'}
                  </span>
                </div>
              </div>

              <div className='space-y-2'>
                <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                  <CreditCard className='h-4 w-4 text-green-500' />
                  Bank Account Number
                </label>
                <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                  <span className='text-gray-900 dark:text-white font-medium'>
                    {data?.bank_account_number || 'N/A'}
                  </span>
                </div>
              </div>

              <div className='space-y-2'>
                <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                  <User className='h-4 w-4 text-purple-500' />
                  Bank Account Name
                </label>
                <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                  <span className='text-gray-900 dark:text-white font-medium'>
                    {data?.bank_account_name || 'N/A'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Contribution Details Section */}
      <div className='panel border-white-light'>
        <div className='rounded-xl bg-white dark:bg-[#1b2e4b] border border-white-light dark:border-[#191e3a] shadow-lg'>
          <div className='p-6 border-b border-white-light dark:border-[#191e3a]'>
            <div className='flex items-center gap-3 mb-2'>
              <div className='flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-r from-indigo-500 to-indigo-600 text-white'>
                <DollarSign className='h-5 w-5' />
              </div>
              <div>
                <h2 className='text-lg font-bold text-gray-900 dark:text-white'>
                  Contribution Details
                </h2>
                <p className='text-sm text-gray-600 dark:text-gray-400'>
                  Financial contribution settings and amounts
                </p>
              </div>
            </div>
          </div>

          <div className='p-6'>
            <div className='grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3'>
              <div className='space-y-2'>
                <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                  <Info className='h-4 w-4 text-blue-500' />
                  Contribution Type
                </label>
                <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                  <span className='text-gray-900 dark:text-white font-medium'>
                    {data?.contribution_type || 'N/A'}
                  </span>
                </div>
              </div>

              {data?.fixed_amount !== undefined && (
                <div className='space-y-2'>
                  <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                    <DollarSign className='h-4 w-4 text-green-500' />
                    Fixed Amount
                  </label>
                  <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                    <span className='text-gray-900 dark:text-white font-medium'>
                      {data.fixed_amount ?? 'N/A'}
                    </span>
                  </div>
                </div>
              )}

              {data?.percentage_amount !== undefined && (
                <div className='space-y-2'>
                  <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                    <DollarSign className='h-4 w-4 text-purple-500' />
                    Percentage Amount
                  </label>
                  <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                    <span className='text-gray-900 dark:text-white font-medium'>
                      {data.percentage_amount ?? 'N/A'}%
                    </span>
                  </div>
                </div>
              )}

              {data?.min_contribution !== undefined && (
                <div className='space-y-2'>
                  <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                    <DollarSign className='h-4 w-4 text-orange-500' />
                    Min Contribution
                  </label>
                  <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                    <span className='text-gray-900 dark:text-white font-medium'>
                      {data.min_contribution ?? 'N/A'}
                    </span>
                  </div>
                </div>
              )}

              {data?.max_contribution !== undefined && (
                <div className='space-y-2'>
                  <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                    <DollarSign className='h-4 w-4 text-red-500' />
                    Max Contribution
                  </label>
                  <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                    <span className='text-gray-900 dark:text-white font-medium'>
                      {data.max_contribution ?? 'N/A'}
                    </span>
                  </div>
                </div>
              )}

              <div className='space-y-2'>
                <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                  <DollarSign className='h-4 w-4 text-indigo-500' />
                  Tax Deductible
                </label>
                <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700'>
                  <span className='text-gray-900 dark:text-white font-medium'>
                    {data?.tax_deduction ? 'Yes' : 'No'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Additional Information Section */}
      <div className='panel border-white-light'>
        <div className='rounded-xl bg-white dark:bg-[#1b2e4b] border border-white-light dark:border-[#191e3a] shadow-lg'>
          <div className='p-6 border-b border-white-light dark:border-[#191e3a]'>
            <div className='flex items-center gap-3 mb-2'>
              <div className='flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-r from-gray-500 to-gray-600 text-white'>
                <Info className='h-5 w-5' />
              </div>
              <div>
                <h2 className='text-lg font-bold text-gray-900 dark:text-white'>
                  Additional Information
                </h2>
                <p className='text-sm text-gray-600 dark:text-gray-400'>
                  Description and notes about the charity organization
                </p>
              </div>
            </div>
          </div>

          <div className='p-6'>
            <div className='grid grid-cols-1 gap-6'>
              {data?.description && (
                <div className='space-y-2'>
                  <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                    <Info className='h-4 w-4 text-blue-500' />
                    Description
                  </label>
                  <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-4 border border-gray-200 dark:border-gray-700 min-h-[100px]'>
                    <span className='text-gray-900 dark:text-white'>
                      {data.description}
                    </span>
                  </div>
                </div>
              )}

              {data?.notes && (
                <div className='space-y-2'>
                  <label className='text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2'>
                    <Info className='h-4 w-4 text-purple-500' />
                    Notes
                  </label>
                  <div className='rounded-lg bg-gray-50 dark:bg-gray-800 p-4 border border-gray-200 dark:border-gray-700 min-h-[100px]'>
                    <span className='text-gray-900 dark:text-white'>
                      {data.notes}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CharityDetailComponent;
