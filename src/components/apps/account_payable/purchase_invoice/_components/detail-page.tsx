'use client';

import React from 'react';

import { PurchaseInvoiceDetail } from '@/helpers/utils/account_payable/purchase_invoice';
import {
  formatCurrencyDisplay,
  formatQuantityDisplay,
} from '@/helpers/utils/common/sanitazion';
interface IPurchaseInvoiceDetail {
  data: PurchaseInvoiceDetail;
}

const formatDateDisplay = (date: Date | null): string => {
  if (!date) return '';
  return new Date(date).toLocaleDateString('id-ID', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
};

const PurchaseInvoiceDetailComponent = ({ data }: IPurchaseInvoiceDetail) => {
  return (
    <div className='panel border-white-light h-full px-0 pb-10'>
      <div className='mb-5 px-5'>
        <h2 className='mb-4 text-xl font-bold'>General Information</h2>
        <div className='mb-5 flex flex-col gap-5 md:flex-row md:items-center'>
          <div className='w-full'>
            <label htmlFor='invoice_number'>Invoice Number</label>
            <input
              id='invoice_number'
              name='invoice_number'
              type='text'
              placeholder='Invoice Number'
              className='form-input w-full'
              value={data.invoice_number}
              disabled
              style={{ cursor: 'not-allowed' }}
            />
          </div>
          <div className='w-full'>
            <label htmlFor='purchase_order_code'>Purchase Order Code</label>
            <input
              id='purchase_order_code'
              name='purchase_order_code'
              type='text'
              placeholder='Purchase Order Code'
              className='form-input w-full'
              value={data.purchase_order_code}
              disabled
              style={{ cursor: 'not-allowed' }}
            />
          </div>
        </div>
        <div className='mb-5 flex flex-col gap-5 md:flex-row md:items-center'>
          <div className='w-full'>
            <label htmlFor='invoice_date'>Invoice Date</label>
            <input
              id='invoice_date'
              name='invoice_date'
              type='text'
              placeholder='Invoice Date'
              className='form-input w-full'
              value={formatDateDisplay(data.invoice_date)}
              disabled
              style={{ cursor: 'not-allowed' }}
            />
          </div>
          <div className='w-full'>
            <label htmlFor='due_date'>Due Date</label>
            <input
              id='due_date'
              name='due_date'
              type='text'
              placeholder='Due Date'
              className='form-input w-full'
              value={formatDateDisplay(data.due_date)}
              disabled
              style={{ cursor: 'not-allowed' }}
            />
          </div>
          <div className='w-full'>
            <label htmlFor='received_date'>Received Date</label>
            <input
              id='received_date'
              name='received_date'
              type='text'
              placeholder='Received Date'
              className='form-input w-full'
              value={formatDateDisplay(data.received_date)}
              disabled
              style={{ cursor: 'not-allowed' }}
            />
          </div>
        </div>
      </div>

      {data.purchaseOrder && (
        <div className='mb-5 px-5'>
          <h2 className='mb-4 text-xl font-bold'>Supplier Information</h2>
          <div className='mb-5 flex flex-col gap-5 md:flex-row md:items-center'>
            <div className='w-full'>
              <label htmlFor='supplier_name'>Supplier Name</label>
              <input
                id='supplier_name'
                name='supplier_name'
                type='text'
                placeholder='Supplier Name'
                className='form-input w-full'
                value={data.purchaseOrder.supplier.name}
                disabled
                style={{ cursor: 'not-allowed' }}
              />
            </div>
            <div className='w-full'>
              <label htmlFor='supplier_phone_number'>
                Supplier Phone Number
              </label>
              <input
                id='supplier_phone_number'
                name='supplier_phone_number'
                type='text'
                placeholder='Supplier Phone Number'
                className='form-input w-full'
                value={data.purchaseOrder.supplier.contact_number}
                disabled
                style={{ cursor: 'not-allowed' }}
              />
            </div>
          </div>
          <div className='mb-5 flex flex-col gap-5 md:flex-row md:items-center'>
            <div className='w-full'>
              <label htmlFor='supplier_address'>Supplier Address</label>
              <input
                id='supplier_address'
                name='supplier_address'
                type='text'
                placeholder='Supplier Address'
                className='form-input w-full'
                value={data.purchaseOrder.supplier.address}
                disabled
                style={{ cursor: 'not-allowed' }}
              />
            </div>
            <div className='w-full'>
              <label htmlFor='supplier_npwp'>Supplier NPWP</label>
              <input
                id='supplier_npwp'
                name='supplier_npwp'
                type='text'
                placeholder='Supplier NPWP'
                className='form-input w-full'
                value={data.purchaseOrder.supplier.npwp}
                disabled
                style={{ cursor: 'not-allowed' }}
              />
            </div>
          </div>
        </div>
      )}

      <div className='mb-5 px-5'>
        <h2 className='mb-4 text-xl font-bold'>Payment Information</h2>
        <div className='flex flex-col gap-5 md:flex-row md:items-center'>
          <div className='w-full'>
            <label htmlFor='total'>Total Amount</label>
            <input
              id='total'
              name='total'
              type='text'
              placeholder='Total Amount'
              className='form-input w-full'
              value={formatCurrencyDisplay(
                Number(data.total),
                data.currency_code,
              )}
              disabled
              style={{ cursor: 'not-allowed' }}
            />
          </div>
        </div>
        <div className='mb-5 mt-5'>
          <label
            htmlFor='description'
            className='block text-lg font-medium text-gray-700'
          >
            Description
          </label>
          <textarea
            id='description'
            name='description'
            rows={3}
            className='form-textarea mt-1 block w-full'
            value={data.description}
            disabled
            style={{ cursor: 'not-allowed' }}
          />
        </div>

        {data.purchaseOrder && (
          <div className=' mt-6'>
            <table className='table-striped'>
              <thead>
                <tr>
                  <th>S.NO</th>
                  <th>ITEM</th>
                  <th>UNIT</th>
                  <th>QTY</th>
                  <th>PRICE</th>
                  <th>AMOUNT</th>
                </tr>
              </thead>
              <tbody>
                {data.purchaseOrder.purchaseOrderDetails.map(
                  (detail, index) => (
                    <tr key={detail.pkid}>
                      <td>{index + 1}</td>
                      <td>{detail.item.name}</td>
                      <td>{detail.item.unit?.symbol ?? ''}</td>
                      <td className='text-right'>
                        {formatQuantityDisplay(detail.quantity)}
                      </td>
                      <td className='text-right'>
                        {formatCurrencyDisplay(
                          detail.price_per_item,
                          data.currency_code,
                        )}
                      </td>
                      <td className='text-right'>
                        {formatCurrencyDisplay(
                          detail.total_price,
                          data.currency_code,
                        )}
                      </td>
                    </tr>
                  ),
                )}
              </tbody>
            </table>
          </div>
        )}

        <div className='mt-6 grid grid-cols-1 gap-y-4 sm:grid-cols-2'>
          <div></div>
          <div className='space-y-2 ltr:text-right rtl:text-left'>
            <div className='flex items-center'>
              <div className='flex-1'>Subtotal</div>
              <div className='w-[37%]'>
                {formatCurrencyDisplay(
                  Number(data.sub_total),
                  data.currency_code,
                )}
              </div>
            </div>
            <div className='flex items-center'>
              <div className='flex-1'>Tax</div>
              <div className='w-[37%]'>
                {formatCurrencyDisplay(
                  Number(data.purchaseOrder.tax),
                  data.currency_code,
                )}
              </div>
            </div>
            <div className='flex items-center'>
              <div className='flex-1'>Discount</div>
              <div className='w-[37%]'>
                {formatCurrencyDisplay(
                  Number(data.purchaseOrder.discount_amount),
                  data.currency_code,
                )}
              </div>
            </div>
            <div className='flex items-center'>
              <div className='flex-1'>Delivery Cost</div>
              <div className='w-[37%]'>
                {formatCurrencyDisplay(
                  Number(data.purchaseOrder.delivery_cost ?? 0),
                  data.currency_code,
                )}
              </div>
            </div>
            {(() => {
              const dpInvoices =
                data.purchaseOrder.invoices?.filter(
                  (inv: { paid?: number | string }) =>
                    Number(inv.paid || 0) > 0,
                ) || [];
              const totalPaidDP = dpInvoices.reduce(
                (sum: number, inv: { paid?: number | string }) =>
                  sum + Number(inv.paid || 0),
                0,
              );

              if (totalPaidDP > 0) {
                return (
                  <>
                    <div className='flex items-center text-red-500'>
                      <div className='flex-1 text-stone-500'>
                        Less: Down Payment
                      </div>
                      <div className='w-[37%] font-bold'>
                        -{' '}
                        {formatCurrencyDisplay(totalPaidDP, data.currency_code)}
                      </div>
                    </div>
                    <div className='my-2 border-t border-stone-200 dark:border-stone-700' />
                    <div className='flex items-center text-lg font-semibold text-orange-600 dark:text-orange-500'>
                      <div className='flex-1'>Balance Due (Sisa Tagihan)</div>
                      <div className='w-[37%]'>
                        {formatCurrencyDisplay(
                          Number(data.purchaseOrder.total_amount || 0) -
                            totalPaidDP,
                          data.currency_code,
                        )}
                      </div>
                    </div>
                  </>
                );
              }
              return null;
            })()}
            <div className='my-2 border-t border-stone-200 dark:border-stone-700' />
            <div className='flex items-center text-lg font-semibold'>
              <div className='flex-1'>Grand Total</div>
              <div className='w-[37%]'>
                {formatCurrencyDisplay(Number(data.total), data.currency_code)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PurchaseInvoiceDetailComponent;
