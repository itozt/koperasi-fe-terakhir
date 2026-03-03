import Flatpickr from 'react-flatpickr';
import { useSelector } from 'react-redux';
import Select from 'react-select';

import { useGetPurchaseRequestForDropwdown } from '@/hooks/purchasing/purchase_request/useGetPurchaseRequestForDropwdown';
import { useGetSupplierForDropdown } from '@/hooks/purchasing/supplier/useGetSupplierForDropdown';

import { IRootState } from '@/store';

import {
  deliveryStatus,
  orderStatus,
  paymentStatus,
  PurchaseOrderProperty,
} from '@/helpers/utils/purchasing/purchase_order';

import PurchaseOrderDetailDataComponent from './item-purchase-order';

interface IPurchaseOrderProperty {
  data: PurchaseOrderProperty;
}
interface OptionSelect {
  pkid: number;
  name: string;
  code: string;
  number: string;
}
const PurchaseOrderDetailComponent = ({ data }: IPurchaseOrderProperty) => {
  const isRtl =
    useSelector((state: IRootState) => state.themeConfig.rtlClass) === 'rtl';
  const { data: listSupplier } = useGetSupplierForDropdown();
  const { data: listPurchaseRequest } = useGetPurchaseRequestForDropwdown();
  return (
    <div className='panel border-white-light h-full px-0'>
      <div className='p-5'>
        <div className='space-y-5'>
          <h2 className='-mt-5 border-b-[1px] text-xl font-bold'>
            General Information
          </h2>
          <div>
            <label htmlFor='purchase_request_pkid'>Purchase Order Code</label>
            <Select
              id='purchase_request_pkid'
              name='purchase_request_pkid'
              placeholder='Choose Purchase Request'
              className='basic-single dark:bg-[#121e32]'
              options={listPurchaseRequest?.map((item: OptionSelect) => ({
                value: item.pkid,
                label: item.code,
              }))}
              isSearchable={true}
              isClearable={true}
              maxMenuHeight={150}
              menuPlacement='top'
              value={
                data.purchase_request_pkid
                  ? {
                      value: Number(data.purchase_request_pkid),
                      label:
                        listPurchaseRequest?.find(
                          (item: OptionSelect) =>
                            Number(item.pkid) ===
                            Number(data.purchase_request_pkid),
                        )?.code ?? '',
                    }
                  : null
              }
              isDisabled
            />
          </div>
          <div>
            <label htmlFor='supplier_pkid'>Supplir Name</label>
            <Select
              id='supplier_pkid'
              name='supplier_pkid'
              placeholder='Choose Supplier'
              className='basic-single'
              options={listSupplier?.map((item: OptionSelect) => ({
                value: item.pkid,
                label: item.name,
              }))}
              isSearchable={true}
              isClearable={true}
              maxMenuHeight={150}
              menuPlacement='top'
              value={
                data.supplier_pkid
                  ? {
                      value: Number(data.supplier_pkid),
                      label:
                        listSupplier?.find(
                          (item: OptionSelect) =>
                            Number(item.pkid) === Number(data.supplier_pkid),
                        )?.name ?? '',
                    }
                  : null
              }
              isDisabled
            />
          </div>
          <div className='grid grid-cols-1 gap-4 sm:grid-cols-3'>
            <div>
              <label htmlFor='requested_date'>Request</label>
              <Flatpickr
                id='requested_date'
                name='requested_date'
                placeholder='Choose Date'
                options={{
                  dateFormat: 'Y-m-d',
                  position: isRtl ? 'auto right' : 'auto left',
                }}
                className='form-input'
                value={data.requested_date || ''}
                disabled
                style={{ cursor: 'not-allowed' }}
              />
            </div>
            <div>
              <label htmlFor='order_date'>Order</label>
              <Flatpickr
                id='order_date'
                name='order_date'
                placeholder='Choose Date'
                options={{
                  dateFormat: 'Y-m-d',
                  position: isRtl ? 'auto right' : 'auto left',
                }}
                className='form-input'
                value={data.order_date || ''}
                disabled
                style={{ cursor: 'not-allowed' }}
              />
            </div>
            <div>
              <label htmlFor='delivery_date'>Delivery</label>
              <Flatpickr
                id='delivery_date'
                name='delivery_date'
                placeholder='Choose Date'
                options={{
                  dateFormat: 'Y-m-d',
                  position: isRtl ? 'auto right' : 'auto left',
                }}
                className='form-input'
                value={data.delivery_date || ''}
                disabled
                style={{ cursor: 'not-allowed' }}
              />
            </div>
          </div>
          <div className='grid grid-cols-1 gap-4 sm:grid-cols-3'>
            <div>
              <label htmlFor='status'>Order Status</label>
              <Select
                id='status'
                name='status'
                placeholder='Choose Order Status'
                className='basic-single'
                options={orderStatus}
                isSearchable={true}
                isClearable={true}
                maxMenuHeight={150}
                menuPlacement='top'
                value={
                  data.status
                    ? {
                        value: String(data.status),
                        label:
                          orderStatus.find(
                            (item: { label: string }) =>
                              item.label === data.status,
                          )?.label ?? '',
                      }
                    : null
                }
                isDisabled
              />
            </div>
            <div>
              <label htmlFor='delivery_status'>Delivery Status</label>
              <Select
                id='delivery_status'
                name='delivery_status'
                placeholder='Choose Deliver Status'
                className='basic-single'
                options={deliveryStatus}
                isSearchable={true}
                isClearable={true}
                maxMenuHeight={150}
                menuPlacement='top'
                value={
                  data.delivery_status
                    ? {
                        value: String(data.delivery_status),
                        label:
                          deliveryStatus.find(
                            (item: { label: string }) =>
                              item.label === data.delivery_status,
                          )?.label ?? '',
                      }
                    : null
                }
                isDisabled
              />
            </div>
            <div>
              <label htmlFor='payment_status'>Payment Status</label>
              <Select
                id='payment_status'
                name='payment_status'
                placeholder='Choose Payment Status'
                className='basic-single'
                options={paymentStatus}
                isSearchable={true}
                isClearable={true}
                maxMenuHeight={150}
                menuPlacement='top'
                value={
                  data.payment_status
                    ? {
                        value: String(data.payment_status),
                        label:
                          paymentStatus.find(
                            (item: { label: string }) =>
                              item.label === data.payment_status,
                          )?.label ?? '',
                      }
                    : null
                }
                isDisabled
              />
            </div>
          </div>
          <div>
            <label htmlFor='description'></label>
            <textarea
              id='description'
              name='description'
              rows={3}
              className='form-textarea'
              placeholder='Enter Address'
              value={data.description || ''}
              required
              disabled
              style={{ cursor: 'not-allowed' }}
            ></textarea>
          </div>
          <h2 className='border-b-[1px] text-xl font-bold'>
            Purchase Order Item Detail
          </h2>
          {data.purchaseOrderDetails.map((item, index) => (
            <div className='mb-4' key={index}>
              <PurchaseOrderDetailDataComponent
                key={index}
                description={item.description}
                quantity={item.quantity}
                price={item.price ?? 0}
                total_price={item.total_price ?? 0}
                item_pkid={item.item_pkid}
                index={index}
                unit={item.item?.unit?.symbol ?? ''}
                isDelete={false}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PurchaseOrderDetailComponent;
