import Select from 'react-select';

import { getTranslation } from '@/lib/lang/i18n';
import { useGetAllAsset } from '@/hooks/fixed_asset/asset_registration/useGetAllAsset';

import PriceInput from '@/components/commons/price-input';

import { ManProperty, ManSkillStatus } from '@/helpers/utils/manufacturing/man';
interface ManSkillDetail {
  data: ManProperty;
}
interface OptionSelect {
  pkid: string | number;
  name: string | number;
}
const ManSkillDetailComponent = ({ data }: ManSkillDetail) => {
  const { t } = getTranslation();
  const { data: listAsset } = useGetAllAsset();
  return (
    <div className='panel border-white-light h-full px-0'>
      <div className='p-5'>
        <div className='space-y-5'>
          <div className='grid grid-cols-2 gap-4'>
            <div>
              <label htmlFor='skill'>{t('form_mf_man_skill_skill_name')}</label>
              <input
                id='skill'
                name='skill'
                type='text'
                placeholder='Nama Skill'
                readOnly
                className='form-input'
                value={data.skill || ''}
              />
            </div>
            <div>
              <label htmlFor='position'>
                {t('form_mf_man_skill_position_name')}
              </label>
              <input
                id='position'
                name='position'
                type='text'
                readOnly
                placeholder='Nama position'
                className='form-input'
                value={data.position || ''}
              />
            </div>
          </div>
          <div className='grid grid-cols-2 gap-4'>
            <div>
              <label htmlFor='asset_pkid'>
                {t('form_mf_man_skill_related_asset')}
              </label>
              <Select
                id='asset_pkid'
                name='asset_pkid'
                placeholder='Pilih Asset'
                className='basic-single'
                isDisabled={true}
                isSearchable={true}
                isClearable={true}
                maxMenuHeight={150}
                menuPortalTarget={document.body}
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
            <div className='grid grid-cols-2 gap-4'>
              <div>
                <label htmlFor='cost_per_hour'>
                  {t('form_mf_man_skill_cost_per_hour')}
                </label>
                <PriceInput
                  currencyCode='IDR'
                  placeholder='Biaya Pemakain Per Jam'
                  value={data.cost_per_hour?.toString() ?? ''}
                  isDisabled={true}
                />
              </div>
              <div>
                <label htmlFor='status'>{t('form_mf_man_skill_status')}</label>
                <Select
                  id='status'
                  name='status'
                  placeholder='Choose Bank Account status'
                  className='basic-single'
                  isSearchable={true}
                  maxMenuHeight={150}
                  menuPlacement='top'
                  isDisabled={true}
                  value={
                    data.status !== undefined
                      ? {
                          value: String(data.status),
                          label:
                            ManSkillStatus.find(
                              (item: { value: string }) =>
                                item.value == String(data.status),
                            )?.label ?? '',
                        }
                      : null
                  }
                />
              </div>
            </div>
          </div>
          <div className='col-span-3'>
            <label htmlFor='description'>
              {t('form_mf_man_skill_description')}
            </label>
            <textarea
              id='description'
              className='form-textarea mt-1 block w-full'
              rows={3}
              readOnly
              placeholder='Description'
              maxLength={255}
              value={data.description || ''}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ManSkillDetailComponent;
