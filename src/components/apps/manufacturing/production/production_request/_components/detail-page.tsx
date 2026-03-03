import { useEffect, useState } from 'react';
import Flatpickr from 'react-flatpickr';
import { useSelector } from 'react-redux';
import Select from 'react-select';

import { getTranslation } from '@/lib/lang/i18n';

import QuantityInput from '@/components/commons/quantity-input';

import { IRootState } from '@/store';

import { ProductionRequestProperty } from '@/helpers/utils/manufacturing/production_request';

interface ProductionRequestDetail {
  data: ProductionRequestProperty;
}
const productiontypeOptions = [
  { value: 'make_to_stock', label: 'Make To Stock' },
  { value: 'make_to_order', label: 'Make To Order' },
];

const ProductionRequestDetailComponent = ({
  data,
}: ProductionRequestDetail) => {
  const { t } = getTranslation();
  const [productionType, setProductionType] = useState<string>('make_to_stock');

  useEffect(() => {
    if (data.sales_order_pkid) {
      setProductionType('make_to_order');
    }
  }, [data.sales_order_pkid]);
  const isRtl =
    useSelector((state: IRootState) => state.themeConfig.rtlClass) === 'rtl';
  return (
    <div className='panel border-white-light h-full px-0'>
      <div className='p-5'>
        <div className='space-y-5'>
          <div>
            <h1 className='text-xl font-semibold'>
              Detail Permintaan Produksi : {data.code}
            </h1>
          </div>
          <div className='grid grid-cols-2 gap-4'>
            <div>
              <label htmlFor='item_pkid'>Nama Item</label>
              <input
                type='text'
                id='item_pkid'
                name='item_pkid'
                className='form-input'
                value={data.item?.name ?? ''}
                readOnly
              />
            </div>
            <div>
              <label htmlFor='warehouse_pkid'>Nama Warehouse</label>
              <input
                type='text'
                id='item_pkid'
                name='item_pkid'
                className='form-input'
                value={data.warehouse?.name ?? ''}
                readOnly
              />
            </div>
          </div>
          <div className='grid grid-cols-2 gap-4'>
            <div>
              <label htmlFor='quantity'>Quantity</label>
              <QuantityInput
                quantityUnit={data.item?.unit?.symbol ?? ''}
                isDisabled={true}
                placeholder='Quantity'
                value={data.quantity?.toString() ?? ''}
              />
            </div>

            <div
              className={`${
                productionType == 'make_to_order'
                  ? 'grid grid-cols-2 gap-4'
                  : ''
              }`}
            >
              <span data-tooltip-id='is_auto_generate'>
                <div>
                  <label htmlFor='productionType'>Tipe Produksi</label>
                  <Select
                    id='productionType'
                    placeholder='Pilih Tipe Produksi'
                    name='productionType'
                    className='basic-single'
                    options={productiontypeOptions}
                    isSearchable={true}
                    isClearable={true}
                    isDisabled
                    value={
                      productionType
                        ? {
                            value: productionType ?? '',
                            label:
                              productiontypeOptions.find(
                                item => item.value === productionType,
                              )?.label ?? '',
                          }
                        : null
                    }
                  />
                </div>
              </span>
              {productionType == 'make_to_order' && (
                <div>
                  <label htmlFor='sales_order_pkid'>
                    {t('form_ar_sales_invoice_purchase_order_code')}{' '}
                  </label>
                  <input
                    type='text'
                    id='sales_order_pkid'
                    name='sales_order_pkid'
                    className='form-input'
                    value={data.salesOrder?.code ?? ''}
                    readOnly
                  />
                </div>
              )}
            </div>
          </div>
          <div className='grid grid-cols-3 gap-4'>
            <div>
              <label htmlFor='start_date'>Tanggal Mulai Produksi</label>
              <Flatpickr
                // value={date1}
                id='start_date'
                name='start_date'
                placeholder='Pilih Tanggal'
                options={{
                  enableTime: true,
                  dateFormat: 'Y-m-d',
                  position: isRtl ? 'auto right' : 'auto left',
                }}
                className='form-input'
                value={data.start_date || ''}
                disabled
              />
            </div>
            <div>
              <label htmlFor='start_date'>Tanggal Mulai Produksi</label>
              <Flatpickr
                // value={date1}
                id='start_date'
                name='start_date'
                placeholder='Pilih Tanggal'
                options={{
                  enableTime: true,
                  dateFormat: 'Y-m-d',
                  position: isRtl ? 'auto right' : 'auto left',
                }}
                className='form-input'
                value={data.start_date || ''}
                disabled
              />
            </div>
            <div>
              <label htmlFor='status'>
                {t('form_mf_production_request_status')}
              </label>
              <input
                type='text'
                id='status'
                name='status'
                className='form-input'
                value={data.status ?? ''}
                readOnly
              />
            </div>
          </div>
          {/* <div>
            <div className='w-full bg-red-200'>
              <button
                onClick={handleOpenPredict}
                type='button'
                className='btn btn-primary w-full'
                disabled={!data.item_pkid || !data.quantity}
              >
                Prediksi Penjadwalan Produksi
              </button>
            </div>
          </div> */}
          {/* <PredictTimeline data={listPredict} /> */}
        </div>
      </div>
    </div>
  );
};

export default ProductionRequestDetailComponent;
