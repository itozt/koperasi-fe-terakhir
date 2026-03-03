import { Tab } from '@headlessui/react';
import React, { Fragment } from 'react';
import Flatpickr from 'react-flatpickr';
import { useSelector } from 'react-redux';
import Select from 'react-select';

import { getTranslation } from '@/lib/lang/i18n';
import { useGetAllAssetCategory } from '@/hooks/fixed_asset/asset_category/useGetAllAssetCategory';
import { useGetAllFiscalType } from '@/hooks/fixed_asset/fiscal_type/useGetAllFiscalType';
import { useGetAllGroup } from '@/hooks/fixed_asset/group/useGetAllGroup';
import { useGetAllNumberGroup } from '@/hooks/fixed_asset/number_group/useGetAllNumberGroup';
import { GLAccount } from '@/hooks/general_ledger/new/gl_account/types';
import { useGetAllGLAccounts } from '@/hooks/general_ledger/new/gl_account/useGetAllGLAccounts';

import PriceInput from '@/components/commons/price-input';
import QuantityInput from '@/components/commons/quantity-input';

import { IRootState } from '@/store';

import { AssetDetail } from '@/helpers/utils/fixed_asset/asset_registration';
interface IAssetDetail {
  data: AssetDetail;
}

const typeOptions = [
  { value: 'Berwujud', label: 'Berwujud' },
  { value: 'Tidak Berwujud', label: 'Tidak Berwujud' },
];
const AssetDetailComponent = ({ data }: IAssetDetail) => {
  const { t } = getTranslation();
  const isRtl =
    useSelector((state: IRootState) => state.themeConfig.rtlClass) === 'rtl';
  const { data: listCategory } = useGetAllAssetCategory();
  const { data: listFiscalType } = useGetAllFiscalType();
  const { data: listGroup } = useGetAllGroup();
  const { data: listNumberGroup } = useGetAllNumberGroup();
  const { data: listGLAccounts } = useGetAllGLAccounts({ per_page: 'all' });

  return (
    <div className='panel border-white-light h-full gap-5 space-y-5  px-5 '>
      <Tab.Group>
        <Tab.List className='border-white-light flex flex-wrap border-b dark:border-[#191e3a]'>
          <Tab as={Fragment}>
            {({ selected }) => (
              <button
                type='button'
                className={`${
                  selected
                    ? '!border-white-light text-primary  !border-b-white !outline-none dark:!border-[#191e3a] dark:!border-b-black '
                    : ''
                } hover:text-primary -mb-[1px] block border border-transparent p-3.5 py-2 dark:hover:border-b-black`}
              >
                Information of Asset
              </button>
            )}
          </Tab>
          <Tab as={Fragment}>
            {({ selected }) => (
              <button
                type='button'
                className={`${
                  selected
                    ? '!border-white-light text-primary  !border-b-white !outline-none dark:!border-[#191e3a] dark:!border-b-black '
                    : ''
                }-mb-[1px] hover:text-primary block border border-transparent p-3.5 py-2 dark:hover:border-b-black`}
              >
                Purchasing Information
              </button>
            )}
          </Tab>
          <Tab as={Fragment}>
            {({ selected }) => (
              <button
                type='button'
                className={`${
                  selected
                    ? '!border-white-light text-primary  !border-b-white !outline-none dark:!border-[#191e3a] dark:!border-b-black '
                    : ''
                }-mb-[1px] hover:text-primary block border border-transparent p-3.5 py-2 dark:hover:border-b-black`}
              >
                Account Utilization
              </button>
            )}
          </Tab>
        </Tab.List>
        <Tab.Panels className='text-sm'>
          <Tab.Panel>
            <div className='active'>
              <div className='space-y-5'>
                <div>
                  <label htmlFor='name'>
                    {t('form_fa_asset_registration_name')}
                  </label>
                  <input
                    id='name'
                    name='name'
                    type='text'
                    placeholder='Nama Aset'
                    className='form-input'
                    value={data.name || ''}
                    disabled
                  />
                </div>
                <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
                  <div>
                    <label htmlFor='category_pkid'>
                      {t('form_fa_asset_registration_category_asset')}
                    </label>
                    <Select
                      id='category_pkid'
                      placeholder='Pilih Kategori Aset'
                      name='category_pkid'
                      className='basic-single'
                      isSearchable={true}
                      isClearable={true}
                      value={
                        data.category_id
                          ? {
                              value: data.category_id,
                              label:
                                listCategory?.data?.find(
                                  (item: { pkid: number; name: string }) =>
                                    item.pkid === data.category_id,
                                )?.name ?? '',
                            }
                          : null
                      }
                      isDisabled
                    />
                  </div>
                  <div>
                    <label htmlFor='type_of_asset'>
                      {t('form_fa_asset_registration_type_of_asset')}
                    </label>
                    <Select
                      id='type_of_asset'
                      placeholder='Pilih Tipe Aset'
                      name='type_of_asset'
                      className='basic-single'
                      options={typeOptions}
                      isSearchable={true}
                      isClearable={true}
                      value={
                        data.type_of_asset
                          ? {
                              value: data.type_of_asset ?? '',
                              label: data.type_of_asset ?? '',
                            }
                          : null
                      }
                      isDisabled
                    />
                  </div>
                </div>
                <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
                  <div>
                    <label htmlFor='group_pkid'>
                      {t('form_fa_asset_registration_group_of_asset')}
                    </label>
                    <Select
                      id='group_pkid'
                      placeholder='Pilih Kelompok Aset'
                      name='group_pkid'
                      className='basic-single'
                      options={listGroup?.map(
                        (item: { pkid: number; name: string }) => ({
                          value: item.pkid,
                          label: item.name,
                        }),
                      )}
                      isSearchable={true}
                      isClearable={true}
                      value={
                        data.group_id
                          ? {
                              value: data.group_id,
                              label:
                                listGroup?.find(
                                  (item: { pkid: number; name: string }) =>
                                    item.pkid === data.group_id,
                                )?.name ?? '',
                            }
                          : null
                      }
                      isDisabled
                    />
                  </div>
                  <div>
                    <label htmlFor='number_group_pkid'>
                      {t('form_fa_asset_registration_number_group_of_asset')}
                    </label>
                    <Select
                      id='number_group_pkid'
                      placeholder='Pilih Golongan Kelompok Aset'
                      name='number_group_pkid'
                      className='basic-single'
                      options={listNumberGroup?.map(
                        (item: { pkid: number; name: string }) => ({
                          value: item.pkid,
                          label: item.name,
                        }),
                      )}
                      isSearchable={true}
                      isClearable={true}
                      value={
                        data.number_group_id
                          ? {
                              value: data.number_group_id,
                              label:
                                listNumberGroup?.find(
                                  (item: { pkid: number; name: string }) =>
                                    item.pkid === data.number_group_id,
                                )?.name ?? '',
                            }
                          : null
                      }
                      isDisabled
                    />
                  </div>
                </div>
                <div>
                  <label className='mt-1 flex cursor-pointer items-center'>
                    <span className='text-white-dark mr-2'>
                      {t('form_fa_asset_registration_is_machine')}
                    </span>
                    <input
                      id='is_machine'
                      type='checkbox'
                      className='form-checkbox'
                      disabled
                      checked={data.is_machine ?? false}
                      value={data.is_machine ? 'true' : 'false'}
                    />
                  </label>
                </div>
                <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
                  <div>
                    <label htmlFor='actual_hours_per_day'>
                      {t('form_fa_asset_registration_actual_hours_per_day')}
                    </label>
                    <input
                      id='actual_hours_per_day'
                      name='actual_hours_per_day'
                      type='text'
                      disabled={!data.is_machine}
                      placeholder='Pilih Kategori Aset'
                      className='form-input'
                      value={data.actual_hours_per_day || ''}
                    />
                  </div>
                  <div>
                    <label htmlFor='actual_days_per_week'>
                      {t('form_fa_asset_registration_actual_days_per_week')}
                    </label>
                    <input
                      id='actual_days_per_week'
                      name='actual_days_per_week'
                      type='text'
                      disabled={!data.is_machine}
                      placeholder='Pilih Tipe Aset'
                      className='form-input'
                      value={data.actual_days_per_week || ''}
                    />
                  </div>
                </div>
                <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
                  <div>
                    <label htmlFor='fiscal_type_pkid'>
                      {t('form_fa_asset_registration_fiscal_type')}
                    </label>
                    <Select
                      id='fiscal_type_pkid'
                      placeholder='Pilih Jenis Pajak Aset'
                      name='fiscal_type_pkid'
                      className='basic-single'
                      isSearchable={true}
                      isClearable={true}
                      value={
                        data.fiscal_type_id
                          ? {
                              value: data.fiscal_type_id,
                              label:
                                listFiscalType?.data?.find(
                                  (item: { pkid: number; name: string }) =>
                                    item.pkid === data.fiscal_type_id,
                                )?.name ?? '',
                            }
                          : null
                      }
                      isDisabled
                    />
                  </div>
                  <div>
                    <label htmlFor='start_depreciation_date'>
                      {t('form_fa_asset_registration_start_depreciation_date')}
                    </label>
                    <Flatpickr
                      id='start_depreciation_date'
                      name='start_depreciation_date'
                      placeholder='Pilih Tanggal'
                      className='form-input'
                      disabled
                      value={data.start_depreciation_date || ''}
                    />
                  </div>
                </div>
                <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
                  <div>
                    <label htmlFor='address'>
                      {t('form_fa_asset_registration_address_of_asset')}
                    </label>
                    <textarea
                      id='address'
                      name='address'
                      rows={3}
                      className='form-textarea'
                      placeholder='Enter Address'
                      value={data.address || ''}
                      required
                      disabled
                    ></textarea>
                  </div>
                  <div>
                    <label htmlFor='description'>
                      {t('form_fa_asset_registration_description')}
                    </label>
                    <textarea
                      id='description'
                      name='description'
                      rows={3}
                      className='form-textarea'
                      placeholder='Enter Address'
                      value={data.description || ''}
                      required
                      disabled
                    ></textarea>
                  </div>
                </div>
              </div>
            </div>
          </Tab.Panel>
          <Tab.Panel>
            <div>
              <div className='flex items-start'>
                <div className='flex-auto'>
                  <div className='space-y-5'>
                    <div>
                      <label htmlFor='supplier'>
                        {t('form_fa_asset_registration_supplier_of_asset')}
                      </label>
                      <input
                        id='supplier'
                        type='text'
                        placeholder='Nilai Sisa Aset'
                        className='form-input'
                        value={data.supplier || ''}
                        disabled
                      />
                    </div>
                    <div>
                      <label htmlFor='purchase_date'>
                        {t('form_fa_asset_registration_purchase_date')}
                      </label>
                      <Flatpickr
                        id='purchase_date'
                        name='purchase_date'
                        placeholder='Pilih Tanggal'
                        options={{
                          dateFormat: 'Y-m-d',
                          position: isRtl ? 'auto right' : 'auto left',
                        }}
                        className='form-input'
                        disabled
                        value={data.purchase_date || ''}
                      />
                    </div>
                    <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
                      <div>
                        <label htmlFor='price'>
                          {t('form_fa_asset_registration_price_of_asset')}
                        </label>
                        <PriceInput
                          value={data?.price?.toString() || ''}
                          currencyCode='IDR'
                          isDisabled={true}
                        />
                      </div>
                      <div>
                        <label htmlFor='quantity'>
                          {t('form_fa_asset_registration_quantity_of_asset')}
                        </label>
                        <QuantityInput
                          quantityUnit='unit'
                          isDisabled={true}
                          placeholder='Kuantitas Registrasi Aset'
                          value={data.quantity?.toString() ?? ''}
                        />
                      </div>
                    </div>
                    <div className='grid grid-cols-2 gap-4'>
                      <div className='mb-5'>
                        <label htmlFor='total_price'>
                          {t('form_fa_asset_registration_total_price_of_asset')}
                        </label>
                        <PriceInput
                          value={data?.total_price?.toString() || ''}
                          currencyCode='IDR'
                          isDisabled={true}
                        />
                      </div>
                      <div>
                        <label htmlFor='residual_value'>
                          {t(
                            'form_fa_asset_registration_residual_value_of_asset',
                          )}
                        </label>
                        <PriceInput
                          value={data?.residual_value?.toString() || ''}
                          currencyCode='IDR'
                          isDisabled={true}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Tab.Panel>
          <Tab.Panel>
            <div className=''>
              <div className='space-y-5'>
                <div>
                  <label htmlFor='account_of_asset'>
                    {t('form_fa_asset_registration_account_of_asset')}
                  </label>
                  <Select
                    id='account_of_asset'
                    name='account_of_asset'
                    placeholder='Pilih Akun Aset'
                    className='basic-single'
                    isSearchable={true}
                    isClearable={true}
                    maxMenuHeight={150}
                    value={
                      data.account_of_asset
                        ? {
                            value: data.account_of_asset ?? '',
                            label:
                              data.account_of_asset_detail?.name ??
                              listGLAccounts?.data?.find(
                                (item: GLAccount) =>
                                  item.id === Number(data.account_of_asset),
                              )?.name ??
                              '',
                          }
                        : null
                    }
                    isDisabled
                  />
                </div>
                <div>
                  <label htmlFor='account_modal_asset'>
                    {t('form_fa_asset_registration_account_modal_asset')}
                  </label>
                  <Select
                    id='account_modal_asset'
                    name='account_modal_asset'
                    placeholder='Pilih Akun Modal Aset'
                    className='basic-single'
                    options={listGLAccounts?.data?.map((item: GLAccount) => ({
                      value: item.id,
                      label: item.name ?? '',
                    }))}
                    isSearchable={true}
                    isClearable={true}
                    maxMenuHeight={150}
                    value={
                      data.account_modal_asset
                        ? {
                            value: data.account_modal_asset ?? '',
                            label:
                              data.account_modal_asset_detail?.name ??
                              listGLAccounts?.data?.find(
                                (item: GLAccount) =>
                                  item.id === Number(data.account_modal_asset),
                              )?.name ??
                              '',
                          }
                        : null
                    }
                    isDisabled
                  />
                </div>
                <div>
                  <label htmlFor='account_depreciation_expense_asset'>
                    {t(
                      'form_fa_asset_registration_account_depreciation_expense_asset',
                    )}
                  </label>
                  <Select
                    id='account_depreciation_expense_asset'
                    name='account_depreciation_expense_asset'
                    placeholder='Pilih Akun Beban Penyusutan Aset'
                    className='basic-single'
                    options={listGLAccounts?.data?.map((item: GLAccount) => ({
                      value: item.id,
                      label: item.name ?? '',
                    }))}
                    isSearchable={true}
                    isClearable={true}
                    maxMenuHeight={150}
                    value={
                      data.account_depreciation_expense_asset
                        ? {
                            value:
                              data.account_depreciation_expense_asset ?? '',
                            label:
                              data.account_depreciation_expense_detail?.name ??
                              listGLAccounts?.data?.find(
                                (item: GLAccount) =>
                                  item.id ===
                                  Number(
                                    data.account_depreciation_expense_asset,
                                  ),
                              )?.name ??
                              '',
                          }
                        : null
                    }
                    isDisabled
                  />
                </div>
                <div>
                  <label htmlFor='account_accumulated_depreciation_asset'>
                    {t(
                      'form_fa_asset_registration_account_accumulated_depreciation_asset',
                    )}
                  </label>
                  <Select
                    id='account_accumulated_depreciation_asset'
                    name='account_accumulated_depreciation_asset'
                    placeholder='Pilih Akun Akumulasi Penyusutan Aset'
                    className='basic-single'
                    isSearchable={true}
                    isClearable={true}
                    menuPlacement='top'
                    maxMenuHeight={150}
                    value={
                      data.account_accumulated_depreciation_asset
                        ? {
                            value:
                              data.account_accumulated_depreciation_asset ?? '',
                            label:
                              data.account_accumulated_depreciation_detail
                                ?.name ??
                              listGLAccounts?.data?.find(
                                (item: GLAccount) =>
                                  item.id ===
                                  Number(
                                    data.account_accumulated_depreciation_asset,
                                  ),
                              )?.name ??
                              '',
                          }
                        : null
                    }
                    isDisabled
                  />
                </div>
              </div>
            </div>
          </Tab.Panel>
          <Tab.Panel>Disabled</Tab.Panel>
        </Tab.Panels>
      </Tab.Group>
    </div>
  );
};

export default AssetDetailComponent;
