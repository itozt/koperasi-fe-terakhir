import Flatpickr from 'react-flatpickr';
import Select from 'react-select';

import { getTranslation } from '@/lib/lang/i18n';
import { useGetAllAsset } from '@/hooks/fixed_asset/asset_registration/useGetAllAsset';
import { useGetAllMachineStatusList } from '@/hooks/manufacturing/machine/useGetAllMachineStatusList';
import { useGetAllWorkCenter } from '@/hooks/manufacturing/work_centre/useGetAllWorkCenter';

import PriceInput from '@/components/commons/price-input';

import {
  isMachineActive,
  MachineProperty,
} from '@/helpers/utils/manufacturing/machine';
interface WorkCentreDetail {
  data: MachineProperty;
}
interface OptionSelect {
  value: string | null;
  pkid: string | number;
  name: string | number;
}
const MachineDetailComponent = ({ data }: WorkCentreDetail) => {
  const { t } = getTranslation();
  const { data: listAsset } = useGetAllAsset();
  const { data: listWorkCentre } = useGetAllWorkCenter();
  const { data: listStatus } = useGetAllMachineStatusList();
  return (
    <div className='panel border-white-light h-full px-0'>
      <div className='p-5'>
        <div className='space-y-5'>
          <div className='grid grid-cols-2 gap-4'>
            <div>
              <label htmlFor='asset_pkid'>
                {t('form_mf_machine_asset_name')}
              </label>
              <Select
                id='asset_pkid'
                name='asset_pkid'
                placeholder='Pilih Work Centre'
                className='basic-single'
                options={listAsset?.map((item: OptionSelect) => ({
                  value: item.pkid,
                  label: item.name,
                }))}
                isDisabled={true}
                isSearchable={true}
                isClearable={true}
                maxMenuHeight={150}
                menuPlacement='top'
                value={
                  data.asset_pkid
                    ? {
                        value: data.asset_pkid ?? '',
                        label:
                          listAsset?.find(
                            (item: OptionSelect) =>
                              item.pkid === data.asset_pkid,
                          )?.name ?? '',
                      }
                    : null
                }
              />
            </div>
            <div>
              <label htmlFor='work_centre_pkid'>
                {t('form_mf_machine_work_centre')}
              </label>
              <Select
                id='work_centre_pkid'
                name='work_centre_pkid'
                placeholder='Pilih Work Centre'
                className='basic-single'
                options={listWorkCentre?.map((item: OptionSelect) => ({
                  value: item.pkid,
                  label: item.name,
                }))}
                isDisabled={true}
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
          </div>

          <div className='grid grid-cols-2 gap-4'>
            <div>
              <label htmlFor='cost_per_hour'>Biaya Per Jam</label>
              <PriceInput
                currencyCode='IDR'
                placeholder='Biaya Pemakain Per Jam'
                value={data.cost_per_hour?.toString() ?? ''}
                isDisabled={true}
              />
            </div>
            <div className='grid grid-cols-2 gap-4'>
              <div>
                <label htmlFor='status'>{t('form_mf_machine_status')}</label>
                <Select
                  id='status'
                  name='status'
                  placeholder='Pilih Status'
                  className='basic-single'
                  isSearchable={true}
                  isClearable={true}
                  maxMenuHeight={150}
                  menuPlacement='top'
                  isDisabled={true}
                  value={
                    data.status
                      ? {
                          value: data.status ?? '',
                          label:
                            listStatus?.find(
                              (item: OptionSelect) => item.value == data.status,
                            )?.label ?? '',
                        }
                      : null
                  }
                />
              </div>
              <div>
                <label htmlFor='is_active'>
                  {t('form_mf_machine_is_active')}
                </label>
                <Select
                  id='is_active'
                  name='is_active'
                  isDisabled={true}
                  placeholder='Choose Bank Account is_active'
                  className='basic-single'
                  options={isMachineActive}
                  isSearchable={true}
                  maxMenuHeight={150}
                  menuPlacement='top'
                  value={
                    data.is_active !== undefined
                      ? {
                          value: String(data.is_active),
                          label:
                            isMachineActive.find(
                              (item: { value: string }) =>
                                item.value == String(data.is_active),
                            )?.label ?? '',
                        }
                      : null
                  }
                />
              </div>
            </div>
          </div>
          <div className='grid grid-cols-2 gap-4'>
            <div>
              <label htmlFor='last_used_date'>
                {t('form_mf_machine_last_used_date')}
              </label>
              <Flatpickr
                id='last_used_date'
                name='last_used_date'
                placeholder='Select Date'
                className='form-input'
                disabled
                value={data.last_used_date || ''}
              />
            </div>
            <div className='grid grid-cols-2 gap-4'>
              <div>
                <label htmlFor='waiting_time_hours'>
                  {t('form_mf_machine_waiting_time_hours')}
                </label>
                <input
                  id='waiting_time_hours'
                  name='waiting_time_hours'
                  type='number'
                  placeholder='Waktu Tunggu (Jam)'
                  className='form-input'
                  readOnly
                  value={data.waiting_time_hours || ''}
                />
              </div>
              <div>
                <label htmlFor='waiting_time_minutes'>
                  {t('form_mf_machine_waiting_time_minutes')}
                </label>
                <input
                  id='waiting_time_minutes'
                  name='waiting_time_minutes'
                  type='number'
                  placeholder='Waktu Tunggu (Menit)'
                  className='form-input'
                  readOnly
                  value={data.waiting_time_minutes || ''}
                />
              </div>
            </div>
          </div>
          <div>
            <label htmlFor='description'>
              {t('form_mf_machine_description')}
            </label>
            <textarea
              id='description'
              name='description'
              placeholder='Lokasi Work Centre'
              className='form-input'
              readOnly
              value={data.description || ''}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default MachineDetailComponent;
