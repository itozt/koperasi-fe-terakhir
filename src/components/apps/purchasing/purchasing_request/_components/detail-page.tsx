import Flatpickr from 'react-flatpickr';
import { useSelector } from 'react-redux';
import Select from 'react-select';

import { getTranslation } from '@/lib/lang/i18n';
import { useGetAllCurrency } from '@/hooks/general_system/currency/useGetAllCurrency';

import { IRootState } from '@/store';

import {
  approvalStatus,
  priority,
  PurchaseRequestProperty,
} from '@/helpers/utils/purchasing/purchase_request';

import PurchaseRequestDetailDataComponent from './item-purchase-request';

interface IPurchaseRequestProperty {
  data: PurchaseRequestProperty;
}
interface OptionSelect {
  pkid: string | number;
  name: string | number;
  code: string | number;
  number: string | number;
}
const PurchaseRequestDetailComponent = ({ data }: IPurchaseRequestProperty) => {
  const { t } = getTranslation();
  const isRtl =
    useSelector((state: IRootState) => state.themeConfig.rtlClass) === 'rtl';
  const { data: listCurrency } = useGetAllCurrency();

  return (
    <div className='panel border-white-light h-full px-0'>
      <div className='p-5'>
        <div className='space-y-5'>
          <h2 className='-mt-5 border-b-[1px] text-xl font-bold'>
            General Information
          </h2>
          <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
            <div>
              <label htmlFor='code'>{t('form_pr_purchase_request_code')}</label>
              <input
                id='code'
                name='code'
                type='text'
                placeholder='code Name'
                className='form-input'
                value={data.code || ''}
                disabled
                style={{ cursor: 'not-allowed' }}
              />
            </div>
            <div>
              <label htmlFor='currency_code'>
                {t('form_pr_purchase_request_currency')}
              </label>
              <Select
                id='currency_code'
                name='currency_code'
                placeholder='Currency Code'
                className='basic-single'
                options={listCurrency?.map((item: OptionSelect) => ({
                  value: item.code,
                  label: item.name,
                }))}
                isSearchable={true}
                isClearable={true}
                value={
                  data.currency_code
                    ? {
                        value: data.currency_code ?? '',
                        label:
                          listCurrency?.find(
                            (item: OptionSelect) =>
                              item.code === data.currency_code,
                          )?.name ?? '',
                      }
                    : null
                }
                isDisabled
              />
            </div>
            <div>
              <label htmlFor='department'>
                {t('form_pr_purchase_request_department')}
              </label>
              <input
                id='department'
                name='department'
                type='text'
                placeholder='Department Name'
                className='form-input'
                value={data.department || ''}
                disabled
                style={{ cursor: 'not-allowed' }}
              />
            </div>
            <div>
              <label htmlFor='priority'>
                {t('form_pr_purchase_request_priority_level')}
              </label>
              <Select
                id='priority'
                name='priority'
                placeholder='Priority Level'
                className='basic-single'
                options={priority}
                isSearchable={true}
                isClearable={true}
                value={
                  data.priority
                    ? {
                        value: data.priority ?? '',
                        label:
                          priority.find(
                            (item: { label: string }) =>
                              item.label === data.priority,
                          )?.label ?? '',
                      }
                    : null
                }
                isDisabled
              />
            </div>
            <div>
              <label htmlFor='requested_date'>
                {t('form_pr_purchase_request_requested_date')}
              </label>
              <Flatpickr
                id='requested_date'
                name='requested_date'
                placeholder='Pilih Tanggal'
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
              <label htmlFor='approval_status'>
                {t('form_pr_purchase_request_approval_status')}
              </label>
              <Select
                id='approval_status'
                name='approval_status'
                placeholder='Approval Status'
                className='basic-single'
                options={approvalStatus}
                isSearchable={true}
                isClearable={true}
                value={
                  data.approval_status
                    ? {
                        value: data.approval_status ?? '',
                        label:
                          approvalStatus.find(
                            (item: { label: string }) =>
                              item.label === data.approval_status,
                          )?.label ?? '',
                      }
                    : null
                }
                isDisabled
              />
            </div>
          </div>
          <div>
            <label htmlFor='description'>
              {t('form_pr_purchase_request_description')}
            </label>
            <textarea
              id='description'
              name='description'
              rows={3}
              className='form-textarea'
              placeholder='Enter Description'
              value={data.description || ''}
              disabled
              style={{ cursor: 'not-allowed' }}
            ></textarea>
          </div>
          <h2 className='border-b-[1px] text-xl font-bold'>
            Purchase Request Item Detail
          </h2>
          {data.purchaseRequestDetails.map((item, index) => (
            <div className='mb-4' key={index}>
              <PurchaseRequestDetailDataComponent
                key={index}
                description={item.description}
                quantity={item.quantity}
                item_pkid={item.item_pkid}
                index={index}
                length={data.purchaseRequestDetails.length}
                isDelete={false}
                unit={item.item?.unit?.symbol ?? ''}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PurchaseRequestDetailComponent;
