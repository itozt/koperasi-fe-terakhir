import Flatpickr from 'react-flatpickr';
import { useSelector } from 'react-redux';
import Select from 'react-select';

import { getTranslation } from '@/lib/lang/i18n';
import { useGetAllItemForDropdown } from '@/hooks/inventory/items/item/useGetAllItemForDropdown';
import { useGetAllMachine } from '@/hooks/manufacturing/machine/useGetAllMachine';
import { useGetAllMan } from '@/hooks/manufacturing/man/useGetAllMan';
import { useGetAllWorkCenter } from '@/hooks/manufacturing/work_centre/useGetAllWorkCenter';

import QuantityInput from '@/components/commons/quantity-input';

import { IRootState } from '@/store';

import { OperationProperty } from '@/helpers/utils/manufacturing/operation';

interface OperationDetail {
  data: OperationProperty;
}
interface OptionSelect {
  pkid: string | number;
  name: string | number;
  description?: string | number;
  skill?: string | number;
}
const OperationDetailComponent = ({ data }: OperationDetail) => {
  const { t } = getTranslation();
  const isRtl =
    useSelector((state: IRootState) => state.themeConfig.rtlClass) === 'rtl';
  const { data: listItem } = useGetAllItemForDropdown();
  const { data: listManSkill } = useGetAllMan();
  const { data: listMachine } = useGetAllMachine();
  const { data: listWorkCentre } = useGetAllWorkCenter();
  return (
    <div className='panel border-white-light h-full px-0'>
      <div className='p-5'>
        <div className='space-y-5'>
          <div>
            <label htmlFor='name'>{t('form_mf_operation_name')}</label>
            <input
              id='name'
              name='name'
              type='text'
              placeholder='Nama Operasi'
              className='form-input'
              readOnly
              value={data.name || ''}
            />
          </div>
          <div>
            <label htmlFor='item_pkid'>{t('form_mf_operation_item')}</label>
            <Select
              id='item_pkid'
              name='item_pkid'
              placeholder='Pilih Item'
              className='basic-single'
              options={listItem?.map((item: OptionSelect) => ({
                value: item.pkid,
                label: item.name,
              }))}
              isDisabled={true}
              isSearchable={true}
              isClearable={true}
              maxMenuHeight={150}
              menuPlacement='top'
              value={
                data.item_pkid
                  ? {
                      value: data.item_pkid ?? '',
                      label:
                        listItem?.find(
                          (item: OptionSelect) => item.pkid === data.item_pkid,
                        )?.name ?? '',
                    }
                  : null
              }
            />
          </div>
          <div className='grid grid-cols-2 gap-4'>
            <div>
              <label htmlFor='item_max'>
                {t('form_mf_operation_max_quantity')}
              </label>
              <QuantityInput
                quantityUnit={data?.item?.unit?.symbol}
                isDisabled={true}
                placeholder='Kuantitas Hasil Produksi'
                value={data.item_max?.toString() ?? ''}
              />
            </div>
            <div>
              <label htmlFor='man_skill_quantity'>Banyak Pekerja</label>
              <QuantityInput
                quantityUnit='orang'
                isDisabled={true}
                placeholder='Kuantitas Pekerja'
                value={data.man_skill_quantity?.toString() ?? ''}
              />
            </div>
          </div>
          <div className='grid grid-cols-3 gap-4'>
            <div>
              <label htmlFor='work_centre_pkid'>
                {t('form_mf_operation_work_centre')}
              </label>
              <Select
                id='work_centre_pkid'
                name='work_centre_pkid'
                placeholder='Pilih Work Centre'
                className='basic-single'
                isDisabled={true}
                options={listWorkCentre?.map((item: OptionSelect) => ({
                  value: item.pkid,
                  label: item.name,
                }))}
                isSearchable={true}
                isClearable={true}
                maxMenuHeight={150}
                menuPlacement='top'
                value={
                  data.work_centre_pkid
                    ? {
                        value: data.work_centre_pkid ?? '',
                        label:
                          listWorkCentre?.find(
                            (item: OptionSelect) =>
                              item.pkid === data.work_centre_pkid,
                          )?.name ?? '',
                      }
                    : null
                }
              />
            </div>
            <div>
              <label htmlFor='machine_pkid'>
                {t('form_mf_operation_machine')}
              </label>
              <Select
                id='machine_pkid'
                name='machine_pkid'
                placeholder='Pilih Mesin'
                className='basic-single'
                options={listMachine?.map((item: OptionSelect) => ({
                  value: item.pkid,
                  label: item?.name ?? '',
                }))}
                isDisabled={true}
                isSearchable={true}
                isClearable={true}
                maxMenuHeight={150}
                menuPlacement='top'
                value={
                  data.machine_pkid
                    ? {
                        value: data.machine_pkid ?? '',
                        label:
                          listMachine?.find(
                            (item: OptionSelect) =>
                              item.pkid === data.machine_pkid,
                          )?.name ?? '',
                      }
                    : null
                }
              />
            </div>
            <div>
              <label htmlFor='man_skill_pkid'>
                {t('form_mf_operation_man_skill')}
              </label>
              <Select
                id='man_skill_pkid'
                name='man_skill_pkid'
                placeholder='Pilih Item'
                className='basic-single'
                options={listManSkill?.map((item: OptionSelect) => ({
                  value: item.pkid,
                  label: item.skill,
                }))}
                isDisabled={true}
                isSearchable={true}
                isClearable={true}
                maxMenuHeight={150}
                menuPlacement='top'
                value={
                  data.man_skill_pkid
                    ? {
                        value: data.man_skill_pkid ?? '',
                        label:
                          listManSkill?.find(
                            (item: OptionSelect) =>
                              item.pkid === data.man_skill_pkid,
                          )?.skill ?? '',
                      }
                    : null
                }
              />
            </div>
          </div>
          <div>
            <label htmlFor='machine_hour'>
              {t('form_mf_operation_machine_hour')}
            </label>
            <Flatpickr
              placeholder='Pilih Waktu'
              options={{
                noCalendar: true,
                enableTime: true,
                dateFormat: 'H:i',
                time_24hr: true,
                position: isRtl ? 'auto right' : 'auto left',
              }}
              disabled
              value={data.machine_hour || ''}
              className='form-input'
            />
          </div>
          <div>
            <label htmlFor='description'>
              {t('form_mf_operation_description')}
            </label>
            <textarea
              id='description'
              name='description'
              placeholder='Lokasi Work Centre'
              className='form-input'
              value={data.description || ''}
              readOnly
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default OperationDetailComponent;
