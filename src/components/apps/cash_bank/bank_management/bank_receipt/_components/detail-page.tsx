'use client';

import React from 'react';
import Flatpickr from 'react-flatpickr';

import PriceInput from '@/components/commons/price-input';

import {
  BankReceipt,
  BankReceiptDetailProperty,
} from '@/helpers/utils/cash_bank/bank_receipt';
import { formatCurrencyDisplay } from '@/helpers/utils/common/sanitazion';

interface IBankReceiptDetail {
  data: BankReceipt;
}

const BankReceiptDetailComponent = ({ data }: IBankReceiptDetail) => {
  return (
    <div className='panel border-white-light h-full px-0 pb-10'>
      <div className='mb-5 px-5'>
        <h2 className='mb-4 border-b-[1px] text-xl font-bold'>
          General Information
        </h2>
        <div className='mb-5 flex flex-col gap-5 md:flex-row md:items-center'>
          <div className='w-full'>
            <label htmlFor='code'>Receipt Code</label>
            <input
              id='code'
              name='code'
              type='text'
              placeholder='Receipt Code'
              className='form-input w-full'
              value={data.code}
              disabled
              style={{ cursor: 'not-allowed' }}
            />
          </div>
          <div className='w-full'>
            <label htmlFor='bank_account_pkid'>Bank Account Code</label>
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
            <label htmlFor='reference_code'>Reference Code</label>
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
            <label htmlFor='receipt_date'>Receipt Date</label>
            <Flatpickr
              id='created_date'
              name='created_date'
              placeholder='Pilih Tanggal'
              className='form-input'
              disabled
              value={data.receipt_date || ''}
            />
          </div>
        </div>
        <div className='mb-5 flex flex-col gap-5 md:flex-row md:items-center'>
          <div className='w-full'>
            <label htmlFor='payment_method'>Payment Method</label>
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
            <label htmlFor='payment_type'>Payment Type</label>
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
            <label htmlFor='payment_reference'>Payment Reference</label>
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
          Receipt Details
        </h2>
        <div className='flex flex-col gap-5 md:flex-row md:items-center'>
          <div className='w-full'>
            <label htmlFor='receipt_amount'>Receipt Amount</label>
            <PriceInput
              value={data.receipt_amount.toString()}
              currencyCode='IDR'
              isDisabled={true}
            />
          </div>
          <div className='w-full'>
            <label htmlFor='admin_fee'>Admin Fee</label>
            <PriceInput
              value={data?.admin_fee?.toString() || '0'}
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
          <label htmlFor='additional_notes'>Additional Notes</label>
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
        <h2 className='mb-4 border-b-[1px] text-xl font-bold'>
          Receipt Item Details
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
            {data.bankReceiptDetails.map(
              (detail: BankReceiptDetailProperty, index: number) => (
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

export default BankReceiptDetailComponent;
