'use client';
import React from 'react';
import Flatpickr from 'react-flatpickr';

import { getTranslation } from '@/lib/lang/i18n';

import PriceInput from '@/components/commons/price-input';

import {
  BankDisbursement,
  BankDisbursementDetailProperty,
} from '@/helpers/utils/cash_bank/bank_disbursement';
import { formatCurrencyDisplay } from '@/helpers/utils/common/sanitazion';

interface IBankDisbursementDetail {
  data: BankDisbursement;
}

const BankDisbursementDetailComponent = ({ data }: IBankDisbursementDetail) => {
  const { t } = getTranslation();
  return (
    <div className='panel border-white-light h-full px-0 pb-10'>
      <div className='mb-5 px-5'>
        <h2 className='mb-4 border-b-[1px] text-xl font-bold'>
          General Information
        </h2>
        <div className='mb-5 flex flex-col gap-5 md:flex-row md:items-center'>
          <div className='w-full'>
            <label htmlFor='code'>{t('form_cb_bank_disbursement_code')}</label>
            <input
              id='code'
              name='code'
              type='text'
              placeholder='Disbursement Code'
              className='form-input w-full'
              value={data.code}
              disabled
              style={{ cursor: 'not-allowed' }}
            />
          </div>
          <div className='w-full'>
            <label htmlFor='bank_account_pkid'>
              {t('form_cb_bank_disbursement_bank_account_code')}
            </label>
            <input
              id='bank_account_pkid'
              name='bank_account_pkid'
              type='text'
              placeholder='Bank Account Code'
              className='form-input w-full'
              value={data.bankAccount.code}
              disabled
              style={{ cursor: 'not-allowed' }}
            />
          </div>
        </div>
        <div className='mb-5 flex flex-col gap-5 md:flex-row md:items-center'>
          <div className='w-full'>
            <label htmlFor='reference_code'>
              {t('form_cb_bank_disbursement_reference_code')}
            </label>
            <input
              id='reference_code'
              name='reference_code'
              type='text'
              placeholder='Reference Code'
              className='form-input w-full'
              value={data.reference_code || ''}
              disabled
              style={{ cursor: 'not-allowed' }}
            />
          </div>
          <div className='w-full'>
            <label htmlFor='disbursement_date'>
              {t('form_cb_bank_disbursement_disbursement_date')}
            </label>
            <Flatpickr
              id='disbursement_date'
              name='disbursement_date'
              placeholder='Pilih Tanggal'
              className='form-input'
              disabled
              value={data.disbursement_date || ''}
            />
          </div>
        </div>
        <div className='mb-5 flex flex-col gap-5 md:flex-row md:items-center'>
          <div className='w-full'>
            <label htmlFor='payment_method'>
              {t('form_cb_bank_disbursement_payment_method')}
            </label>
            <input
              id='payment_method'
              name='payment_method'
              type='text'
              placeholder='Payment Method'
              className='form-input w-full'
              value={data.payment_method}
              disabled
              style={{ cursor: 'not-allowed' }}
            />
          </div>
          <div className='w-full'>
            <label htmlFor='payment_type'>
              {t('form_cb_bank_disbursement_payment_type')}
            </label>
            <input
              id='payment_type'
              name='payment_type'
              type='text'
              placeholder='Payment Type'
              className='form-input w-full'
              value={data.payment_type}
              disabled
              style={{ cursor: 'not-allowed' }}
            />
          </div>
          <div className='w-full'>
            <label htmlFor='payment_reference'>
              {t('form_cb_bank_disbursement_payment_reference')}
            </label>
            <input
              id='payment_reference'
              name='payment_reference'
              type='text'
              placeholder='Payment Reference'
              className='form-input w-full'
              value={data.payment_reference || ''}
              disabled
              style={{ cursor: 'not-allowed' }}
            />
          </div>
        </div>
      </div>

      <div className='mb-5 px-5'>
        <h2 className='mb-4 border-b-[1px] text-xl font-bold'>
          Disbursement Details
        </h2>
        <div className='flex flex-col gap-5 md:flex-row md:items-center'>
          <div className='w-full'>
            <label htmlFor='disbursement_amount'>
              {t('form_cb_bank_disbursement_disbursement_amount')}
            </label>
            <PriceInput
              value={data.disbursement_amount.toString()}
              currencyCode='IDR'
              isDisabled={true}
            />
          </div>
          <div className='w-full'>
            <label htmlFor='admin_fee'>Admin Fee</label>
            <PriceInput
              value={(data.admin_fee ?? '').toString()}
              currencyCode='IDR'
              isDisabled={true}
            />
          </div>
          <div className='w-full'>
            <label htmlFor='total'>Total</label>
            <PriceInput
              value={data.total.toString()}
              currencyCode='IDR'
              isDisabled={true}
            />
          </div>
        </div>
        <div className='mt-5'>
          <label htmlFor='additional_notes'>
            {t('form_cb_bank_disbursement_additional_notes')}
          </label>
          <textarea
            id='additional_notes'
            name='additional_notes'
            rows={3}
            className='form-textarea mt-1 block w-full'
            value={data.additional_notes || ''}
            disabled
            style={{ cursor: 'not-allowed' }}
          />
        </div>
      </div>

      <div className='mt-6 px-5'>
        <h2 className='mb-4 rounded-xl border-b-[1px] text-xl font-bold'>
          Disbursement Item Details
        </h2>
        <table className='table-striped'>
          <thead>
            <tr>
              <th>S.NO</th>
              <th>Account</th>
              <th>Account Name</th>
              <th>Account Value</th>
              <th>Account Tax</th>
              <th>Other Account Fees</th>
              <th>Total Amount</th>
            </tr>
          </thead>
          <tbody>
            {data.bankDisbursementDetails.map(
              (detail: BankDisbursementDetailProperty, index: number) => (
                <tr key={index}>
                  <td>{index + 1}</td>
                  <td>{detail.account}</td>
                  <td>{detail.account_name}</td>
                  <td>{formatCurrencyDisplay(detail.account_value, 'IDR')}</td>
                  <td>
                    {formatCurrencyDisplay(detail.account_tax || 0, 'IDR')}
                  </td>
                  <td>
                    {formatCurrencyDisplay(
                      detail.other_account_fees || 0,
                      'IDR',
                    )}
                  </td>
                  <td>{formatCurrencyDisplay(detail.total_amount, 'IDR')}</td>
                </tr>
              ),
            )}
          </tbody>
        </table>
      </div>

      <div className='mb-5 mt-5 px-5'>
        <h2 className='mb-4 border-b-[1px] text-xl font-bold'>
          Created Information
        </h2>
        <div className='flex flex-col gap-5 md:flex-row md:items-center'>
          <div className='w-full'>
            <label htmlFor='created_by'>Created By</label>
            <input
              id='created_by'
              name='created_by'
              type='text'
              placeholder='Created By'
              className='form-input w-full'
              value={data.created_by}
              disabled
              style={{ cursor: 'not-allowed' }}
            />
          </div>
          <div className='w-full'>
            <label htmlFor='created_date'>Created Date</label>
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
      </div>
    </div>
  );
};

export default BankDisbursementDetailComponent;
