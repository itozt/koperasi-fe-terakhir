'use client';

import React, { useEffect, useState } from 'react';
import Flatpickr from 'react-flatpickr';

import { getTranslation } from '@/lib/lang/i18n';
import { useGetGLAccountById } from '@/hooks/general_ledger/new/gl_account/useGetGLAccountById';

import PriceInput from '@/components/commons/price-input';

import { CashAccount } from '@/helpers/utils/cash_bank/cash_account';

interface ICashAccountDetail {
  data: CashAccount;
}

const CashAccountDetailComponent = ({ data }: ICashAccountDetail) => {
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
        <h2 className='mb-4 border-b-[1px] text-xl font-bold'>
          General Information
        </h2>
        <div className='mb-5 flex flex-col gap-5 md:flex-row md:items-center'>
          <div className='w-full'>
            <label htmlFor='code'>{t('form_cb_cash_account_code')}</label>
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
              {t('form_cb_cash_account_currency_code')}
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
            <label htmlFor='coa_pkid'>{t('form_cb_cash_account_coa')}</label>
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
            <label htmlFor='coa_name'>{t('form_cb_cash_account_coa')}</label>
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
              {t('form_cb_cash_account_coa_number')}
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
        <h2 className='mb-4 border-b-[1px] text-xl font-bold'>
          Account Information
        </h2>
        <div className='mb-5 flex flex-col gap-5 md:flex-row md:items-center'>
          <div className='w-full'>
            <label htmlFor='cash_name'>
              {t('form_cb_cash_account_cash_name')}
            </label>
            <input
              id='cash_name'
              name='cash_name'
              type='text'
              placeholder='Cash Name'
              className='form-input w-full'
              value={data.cash_name || ''}
              disabled
              style={{ cursor: 'not-allowed' }}
            />
          </div>
          <div className='w-full'>
            <label htmlFor='account_name'>
              {t('form_cb_cash_account_account_name')}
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
              {t('form_cb_cash_account_account_type')}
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
            <label htmlFor='balance'>{t('form_cb_cash_account_balance')}</label>
            <PriceInput
              value={data.balance.toString()}
              currencyCode='IDR'
              isDisabled={true}
            />
          </div>
        </div>
      </div>

      <div className='mb-5 px-5'>
        <h2 className='mb-4 border-b-[1px] text-xl font-bold'>
          Additional Information
        </h2>
        <div className='mb-5 flex flex-col gap-5 md:flex-row md:items-center'>
          <div className='w-full'>
            <label htmlFor='status'>{t('form_cb_cash_account_status')}</label>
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
              {t('form_cb_cash_account_created_by')}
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
              {t('form_cb_cash_account_created_date')}
            </label>
            <Flatpickr
              id='disbursement_date'
              name='disbursement_date'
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
              {t('form_cb_cash_account_description')}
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

export default CashAccountDetailComponent;
