import Flatpickr from 'react-flatpickr';
import { useSelector } from 'react-redux';

import { getTranslation } from '@/lib/lang/i18n';

import QuantityInput from '@/components/commons/quantity-input';

import { IRootState } from '@/store';

import { ProductionOrderProperty } from '@/helpers/utils/manufacturing/production_order';

interface ProductionOrderDetail {
  data: ProductionOrderProperty;
}

const ProductionOrderDetailComponent = ({ data }: ProductionOrderDetail) => {
  const { t } = getTranslation();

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
              <label htmlFor='item_pkid'>
                {t('form_mf_production_order_item_name')}
              </label>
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
              <label htmlFor='warehouse_pkid'>
                {t('form_mf_production_order_warehouse')}
              </label>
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
              <label htmlFor='quantity'>
                {t('form_mf_production_order_quantity')}
              </label>
              <QuantityInput
                quantityUnit={data.item?.unit?.symbol ?? ''}
                isDisabled={true}
                placeholder='Quantity'
                value={data.quantity?.toString() ?? ''}
              />
            </div>
            <div>
              <label htmlFor='production_request_pkid'>
                {t('form_mf_production_request_code')}
              </label>
              <input
                type='text'
                id='production_request_pkid'
                name='production_request_pkid'
                className='form-input'
                value={data.productionRequest?.code?.toString() ?? ''}
                readOnly
              />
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
          <div>
            <label htmlFor='description'>
              {t('form_mf_production_order_description')}
            </label>
            <textarea
              id='description'
              name='description'
              className='form-input'
              value={data.description ?? ''}
              readOnly
            />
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

export default ProductionOrderDetailComponent;
