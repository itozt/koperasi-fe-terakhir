import Flatpickr from 'react-flatpickr';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import Select from 'react-select';

import { useGetAllItem } from '@/hooks/inventory/items/item/useGetAllItem';

import { IRootState } from '@/store';

import { InventoryWarehouseProperty } from '@/helpers/utils/inventory/inventory_warehouse';

interface IInventoryWarehouseProperty {
  data: InventoryWarehouseProperty;
}
interface OptionSelect {
  pkid: string | number;
  name: string | number;
  code: string | number;
  number: string | number;
}
const InventoryWarehouseDetailComponent = ({
  data,
}: IInventoryWarehouseProperty) => {
  const isRtl =
    useSelector((state: IRootState) => state.themeConfig.rtlClass) === 'rtl';
  const { t } = useTranslation();
  const { data: listItem } = useGetAllItem();

  return (
    <div className='panel border-white-light h-full px-0'>
      <div className='p-5'>
        <div className='space-y-5'>
          <div className='grid grid-cols-2 gap-4'>
            <div>
              <label htmlFor='item_pkid'>
                {t('form_in_inventory_warehouse_item_name')}{' '}
                <span style={{ color: 'red' }}>*</span>
              </label>
              <Select
                id='item_pkid'
                placeholder='Choose Item'
                options={listItem?.map((item: OptionSelect) => ({
                  value: item.pkid,
                  label: item.name,
                }))}
                isSearchable={true}
                isClearable={true}
                className='basic-single'
                menuPortalTarget={document.body}
                value={
                  data.item_pkid
                    ? {
                        value: data.item_pkid ?? '',
                        label:
                          listItem?.find(
                            (item: OptionSelect) =>
                              item.pkid === data.item_pkid,
                          )?.name ?? '',
                      }
                    : null
                }
                styles={{
                  menuPortal: provided => ({
                    ...provided,
                    zIndex: 9999,
                  }),
                }}
              />
            </div>
            <div>
              <label htmlFor='quantity'>
                {t('form_in_inventory_warehouse_quantity')}{' '}
                <span style={{ color: 'red' }}>*</span>
              </label>
              <input
                id='quantity'
                name='quantity'
                type='text'
                placeholder='Item Quantity'
                className='form-input'
                value={data.quantity || ''}
              />
            </div>
          </div>
          <div className='grid grid-cols-2 gap-4'>
            <div>
              <label htmlFor='reorder_level'>
                {t('form_in_inventory_warehouse_reorder_level')}
              </label>
              <input
                id='reorder_level'
                name='reorder_level'
                type='text'
                placeholder='Reorder level'
                className='form-input'
                value={data.reorder_level || ''}
              />
            </div>
            <div>
              <label htmlFor='reorder_quantity'>
                {t('form_in_inventory_warehouse_reorder_quantity')}
              </label>
              <input
                id='reorder_quantity'
                name='reorder_quantity'
                type='text'
                placeholder='Reorder level'
                className='form-input'
                value={data.reorder_quantity || ''}
              />
            </div>
          </div>
          <div className='grid grid-cols-2 gap-4'>
            <div>
              <label htmlFor='last_restocked'>
                {t('form_in_inventory_warehouse_last_restocked')}
              </label>
              <Flatpickr
                id='last_restocked'
                name='last_restocked'
                placeholder='Select Date'
                options={{
                  dateFormat: 'Y-m-d',
                  position: isRtl ? 'auto right' : 'auto left',
                }}
                className='form-input'
                value={data.last_restocked || ''}
              />
            </div>
            <div>
              <label htmlFor='expiry_date'>
                {t('form_in_inventory_warehouse_expiry_date')}
              </label>
              <Flatpickr
                id='expiry_date'
                name='expiry_date'
                placeholder='Select Date'
                options={{
                  dateFormat: 'Y-m-d',
                  position: isRtl ? 'auto right' : 'auto left',
                }}
                className='form-input'
                value={data.expiry_date || ''}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InventoryWarehouseDetailComponent;
