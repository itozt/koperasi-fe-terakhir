'use client';

import React, { useEffect, useState } from 'react';
import Flatpickr from 'react-flatpickr';

import { getTranslation } from '@/lib/lang/i18n';
import { useGetGLAccountById } from '@/hooks/general_ledger/new/gl_account/useGetGLAccountById';

import PriceInput from '@/components/commons/price-input';

import { BankAccount } from '@/helpers/utils/cash_bank/bank_account';

interface IBankAccountDetail {
  data: BankAccount;
}

const BankAccountDetailComponent = ({ data }: IBankAccountDetail) => {
  const { t } = getTranslation();
  const { data: coaDetail } = useGetGLAccountById(Number(data.coa_pkid), {
    enabled: !!data.coa_pkid,
  });
  const [coaPkid, setCoaPkid] = useState<string>('');
  const [coaName, setCoaName] = useState<string>('');
  const [coaNumber, setCoaNumber] = useState<string>('');

  useEffect(() => {
    if (coaDetail) {
      setCoaPkid(String(coaDetail.id));
      setCoaName(coaDetail.name);
      setCoaNumber(coaDetail.account_no);
    }
  }, [coaDetail]);

  const getStatusClass = (status: string) => {
    return status === 'active' ? 'bg-green-100' : 'bg-gray-100';
  };

  return (
    <div className='panel border-white-light h-full px-0 pb-10'>
      <div className='mb-5 px-5'>
        <h2 className='mb-4 text-xl font-bold'>General Information</h2>
        <div className='mb-5 flex flex-col gap-5 md:flex-row md:items-center'>
          <div className='w-full'>
            <label htmlFor='code'>{t('form_cb_bank_account_code')}</label>
            <input
              id='code'
              name='code'
              type='text'
              placeholder='Account Code'
              className='form-input w-full'
              value={data.code || ''}
              disabled
              style={{ cursor: 'not-allowed' }}
            />
          </div>
          <div className='w-full'>
            <label htmlFor='currency_code'>
              {t('form_cb_bank_account_currency_code')}
            </label>
            <input
              id='currency_code'
              name='currency_code'
              type='text'
              placeholder='Currency Code'
              className='form-input w-full'
              value={data.currency_code || ''}
              disabled
              style={{ cursor: 'not-allowed' }}
            />
          </div>
        </div>
        <div className='mb-5 flex flex-col gap-5 md:flex-row md:items-center'>
          <div className='w-full'>
            <label htmlFor='coa_pkid'>COA ID</label>
            <input
              id='coa_pkid'
              name='coa_pkid'
              type='text'
              placeholder='COA ID'
              className='form-input w-full'
              value={coaPkid || ''}
              disabled
              style={{ cursor: 'not-allowed' }}
            />
          </div>
          <div className='w-full'>
            <label htmlFor='coa_name'>{t('form_cb_bank_account_coa')}</label>
            <input
              id='coa_name'
              name='coa_name'
              type='text'
              placeholder='COA Name'
              className='form-input w-full'
              value={coaName || ''}
              disabled
              style={{ cursor: 'not-allowed' }}
            />
          </div>
          <div className='w-full'>
            <label htmlFor='coa_number'>
              {t('form_cb_bank_account_coa_number')}
            </label>
            <input
              id='coa_number'
              name='coa_number'
              type='text'
              placeholder='COA Number'
              className='form-input w-full'
              value={coaNumber || ''}
              disabled
              style={{ cursor: 'not-allowed' }}
            />
          </div>
        </div>
      </div>

      <div className='mb-5 px-5'>
        <h2 className='mb-4 text-xl font-bold'>Account Information</h2>
        <div className='mb-5 flex flex-col gap-5 md:flex-row md:items-center'>
          <div className='w-full'>
            <label htmlFor='account_number'>
              {t('form_cb_bank_account_account_number')}
            </label>
            <input
              id='account_number'
              name='account_number'
              type='text'
              placeholder='Account Number'
              className='form-input w-full'
              value={data.account_number || ''}
              disabled
              style={{ cursor: 'not-allowed' }}
            />
          </div>
          <div className='w-full'>
            <label htmlFor='account_name'>
              {t('form_cb_bank_account_account_name')}
            </label>
            <input
              id='account_name'
              name='account_name'
              type='text'
              placeholder='Account Name'
              className='form-input w-full'
              value={data.account_name || ''}
              disabled
              style={{ cursor: 'not-allowed' }}
            />
          </div>
        </div>
        <div className='mb-5 flex flex-col gap-5 md:flex-row md:items-center'>
          <div className='w-full'>
            <label htmlFor='account_type'>
              {t('form_cb_bank_account_account_type')}
            </label>
            <input
              id='account_type'
              name='account_type'
              type='text'
              placeholder='Account Type'
              className='form-input w-full'
              value={data.account_type || ''}
              disabled
              style={{ cursor: 'not-allowed' }}
            />
          </div>
          <div className='w-full'>
            <label htmlFor='balance'>{t('form_cb_bank_account_balance')}</label>
            <PriceInput
              value={data.balance.toString()}
              currencyCode={data.currency_code}
              isDisabled={true}
            />
          </div>
        </div>
        <div className='mb-5 flex flex-col gap-5 md:flex-row md:items-center'>
          <div className='w-full'>
            <label htmlFor='bank_name'>
              {t('form_cb_bank_account_bank_name')}
            </label>
            <input
              id='bank_name'
              name='bank_name'
              type='text'
              placeholder='Bank Name'
              className='form-input w-full'
              value={data.bank_name || ''}
              disabled
              style={{ cursor: 'not-allowed' }}
            />
          </div>
          <div className='w-full'>
            <label htmlFor='bank_code'>
              {t('form_cb_bank_account_bank_code')}
            </label>
            <input
              id='bank_code'
              name='bank_code'
              type='text'
              placeholder='Bank Code'
              className='form-input w-full'
              value={data.bank_code || ''}
              disabled
              style={{ cursor: 'not-allowed' }}
            />
          </div>
          <div className='w-full'>
            <label htmlFor='bank_country'>
              {t('form_cb_bank_account_bank_country')}
            </label>
            <input
              id='bank_country'
              name='bank_country'
              type='text'
              placeholder='Bank Country'
              className='form-input w-full'
              value={data.bank_country || ''}
              disabled
              style={{ cursor: 'not-allowed' }}
            />
          </div>
        </div>
        <div className='mb-5 flex flex-col gap-5 md:flex-row md:items-center'>
          <div className='w-full'>
            <label htmlFor='branch_name'>
              {t('form_cb_bank_account_branch_name')}
            </label>
            <input
              id='branch_name'
              name='branch_name'
              type='text'
              placeholder='Branch Name'
              className='form-input w-full'
              value={data.branch_name || ''}
              disabled
              style={{ cursor: 'not-allowed' }}
            />
          </div>
        </div>
      </div>

      <div className='mb-5 px-5'>
        <h2 className='mb-4 text-xl font-bold'>Additional Information</h2>
        <div className='mb-5 flex flex-col gap-5 md:flex-row md:items-center'>
          <div className='w-full'>
            <label htmlFor='status'>{t('form_cb_bank_account_status')}</label>
            <input
              id='status'
              name='status'
              type='text'
              placeholder='Status'
              className={`form-input w-full ${getStatusClass(status)}`}
              value={data.status || ''}
              disabled
              style={{ cursor: 'not-allowed' }}
            />
          </div>
          <div className='w-full'>
            <label htmlFor='created_by'>
              {t('form_cb_bank_account_created_by')}
            </label>
            <input
              id='created_by'
              name='created_by'
              type='text'
              placeholder='Created By'
              className='form-input w-full'
              value={data.created_by || ''}
              disabled
              style={{ cursor: 'not-allowed' }}
            />
          </div>
          <div className='w-full'>
            <label htmlFor='created_date'>
              {t('form_cb_bank_account_created_date')}
            </label>
            <Flatpickr
              id='created_date'
              name='created_date'
              placeholder='Pilih Tanggal'
              className='form-input'
              disabled
              value={data.created_date || ''}
            />
          </div>
        </div>
        <div className='flex flex-col gap-5'>
          <div className='w-full'>
            <label htmlFor='description'>
              {t('form_cb_bank_account_description')}
            </label>
            <input
              id='description'
              name='description'
              type='text'
              placeholder='Description'
              className='form-input w-full'
              value={data.description || ''}
              disabled
              style={{ cursor: 'not-allowed' }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default BankAccountDetailComponent;
