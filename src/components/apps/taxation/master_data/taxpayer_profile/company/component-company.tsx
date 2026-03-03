'use client';

import React, { useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { getTranslation } from '@/lib/lang/i18n';
import type { TaxPayerRow } from '@/hooks/taxation/master_data/taxpayer_profile/company/types';
import {
  Taxpayer,
  TaxpayerForm,
} from '@/hooks/taxation/master_data/taxpayer_profile/company/types';
import { useGenerateCsvTaxPayer } from '@/hooks/taxation/master_data/taxpayer_profile/company/useGenerateCsvTaxPayer';
import { useGetAllTaxPayer } from '@/hooks/taxation/master_data/taxpayer_profile/company/useGetAllTaxPayer';
import { useHardDeleteTaxPayer } from '@/hooks/taxation/master_data/taxpayer_profile/company/useHardDeleteTaxPayer';
import { useRestoreTaxPayer } from '@/hooks/taxation/master_data/taxpayer_profile/company/useRestoreTaxPayer';
import { useSoftDeleteTaxPayer } from '@/hooks/taxation/master_data/taxpayer_profile/company/useSoftDeleteTaxPayer';

import DropdownFilter from '@/components/apps/taxation/dropdown-filter';
import ModalBulkTaxPayer from '@/components/apps/taxation/master_data/taxpayer_profile/company/_components/modal-bulk-create-tax-payer';
import ModalCreateTaxPayer from '@/components/apps/taxation/master_data/taxpayer_profile/company/_components/modal-create-tax-payer';
import ModalUpdateTaxPayer from '@/components/apps/taxation/master_data/taxpayer_profile/company/_components/modal-update-tax-payer';
import TaxPayerTable from '@/components/apps/taxation/master_data/taxpayer_profile/company/_components/tax-payer-table';

import { IRootState } from '@/store';
import { setModalEdit, setModalForm } from '@/store/themeConfigSlice';

import { getCanCreateAllByRouter } from '@/constant/access_helper';

const ComponentsTaxPayer = () => {
  const { t } = getTranslation();

  const dispatch = useDispatch();

  const [showBulkModal, setShowBulkModal] = useState(false);

  const tablePrintRef = useRef<HTMLDivElement>(null);

  const modalForm = useSelector(
    (state: IRootState) => state.themeConfig.modalForm,
  );
  const modalEdit = useSelector(
    (state: IRootState) => state.themeConfig.modalEdit,
  );

  const [selectedEditData, setSelectedEditData] = useState<
    TaxPayerRow | undefined
  >(undefined);

  const [includeDeleted, setIncludeDeleted] = useState(true);
  const [onlyDeleted, setOnlyDeleted] = useState(false);

  const handleSetIncludeDeleted = (v: boolean) => {
    setIncludeDeleted(v);
    if (!v) setOnlyDeleted(false);
  };

  const handleSetOnlyDeleted = (v: boolean) => {
    setOnlyDeleted(v);
    if (v) setIncludeDeleted(true);
  };

  const {
    data: apiListTaxPayerResp,
    isLoading,
    refetch,
  } = useGetAllTaxPayer({ includeDeleted, includeRelation: true });

  const extractTaxPayerRows = (api: Taxpayer[] | undefined): TaxPayerRow[] => {
    if (!api || !Array.isArray(api)) return [];
    return api.map((taxpayer: Taxpayer) => {
      const {
        taxpayerType,
        taxpayerStatus,
        industryCodeInfo,
        taxOfficeInfo,
        branches: _branches,
        signatories: _signatories,
        taxPeriods: _taxPeriods,
        taxSettings: _taxSettings,
        taxAccounts: _taxAccounts,
        ...rest
      } = taxpayer;
      const normalized: TaxPayerRow = {
        ...rest,
        id: taxpayer.id ?? '',
        is_deleted:
          typeof taxpayer.is_deleted === 'boolean'
            ? taxpayer.is_deleted
            : false,
        taxpayer_type_code:
          taxpayerType?.code ?? taxpayer.taxpayer_type_id ?? '',
        taxpayer_type_desc: taxpayerType?.description ?? '',
        taxpayer_status_code:
          taxpayerStatus?.code ?? taxpayer.taxpayer_status_id ?? '',
        taxpayer_status_desc: taxpayerStatus?.description ?? '',
        industry_code_desc: industryCodeInfo?.description ?? '',
        tax_office_name: taxOfficeInfo?.name ?? '',
        tax_office_city: taxOfficeInfo?.city ?? '',
      };
      if (taxpayerType?.code) {
        normalized.taxpayer_type_id = taxpayerType.code;
      }
      if (taxpayerStatus?.code) {
        normalized.taxpayer_status_id = taxpayerStatus.code;
      }
      if (industryCodeInfo?.code) {
        normalized.industry_code = industryCodeInfo.code;
      }
      if (taxOfficeInfo?.code) {
        normalized.tax_office_code = taxOfficeInfo.code;
      }
      return normalized;
    });
  };

  const normalizedApiListTaxPayer: TaxPayerRow[] =
    extractTaxPayerRows(apiListTaxPayerResp);

  let listTaxPayer: TaxPayerRow[] = normalizedApiListTaxPayer;
  if (onlyDeleted) {
    listTaxPayer = normalizedApiListTaxPayer.filter(
      (item: TaxPayerRow) => item.is_deleted === true,
    );
  }

  const generateCsvQuery = useGenerateCsvTaxPayer({
    includeDeleted,
  });

  const handleExportCSV = async () => {
    const result = await generateCsvQuery.refetch();
    if (result && result.data) {
      let blob: Blob;
      if (result.data instanceof Blob) {
        blob = result.data;
      } else if (typeof result.data === 'string') {
        blob = new Blob([result.data], { type: 'text/csv' });
      } else {
        blob = new Blob([JSON.stringify(result.data)], { type: 'text/csv' });
      }
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'tax-payers.csv');
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      setTimeout(() => window.URL.revokeObjectURL(url), 1000);
    }
  };

  const handleSetModal = (isOpen: boolean) => {
    dispatch(setModalForm(isOpen));
    if (!isOpen) setSelectedEditData(undefined);
  };

  const handleSetModalEdit = (isOpen: boolean, data?: TaxPayerRow) => {
    dispatch(setModalEdit(isOpen));
    if (isOpen && data) {
      const cleanedData: TaxPayerRow = Object.fromEntries(
        Object.entries({
          ...data,
          id: data.id ?? '',
        }).map(([k, v]) => [k, v === null ? undefined : v]),
      ) as TaxPayerRow;
      setSelectedEditData(cleanedData);
    } else if (!isOpen) {
      setSelectedEditData(undefined);
    }
  };

  const handleEditRow = (data: TaxPayerRow) => {
    handleSetModalEdit(true, data);
  };

  const handlePrintTable = () => {
    if (tablePrintRef.current) {
      const printContents = tablePrintRef.current.innerHTML;
      const win = window.open('', '', 'height=700,width=1200');
      if (win) {
        win.document.write(`
          <html>
            <head>
              <title>${t('taxpayer')}</title>
              <style>
                body { font-family: Arial, sans-serif; }
                table { border-collapse: collapse; width: 100%; }
                th, td { border: 1px solid #ccc; padding: 8px; }
                th { background: #f3f3f3; }
              </style>
            </head>
            <body>
              ${printContents}
            </body>
          </html>
        `);
        win.document.close();
        win.focus();
        setTimeout(() => {
          win.print();
          win.close();
        }, 500);
      }
    }
  };

  const selectedEditDataForm: Taxpayer | undefined = selectedEditData
    ? {
        ...selectedEditData,
        id: selectedEditData.id ?? '',
      }
    : undefined;

  const handleSetModalEditForm = (isOpen: boolean, data?: TaxpayerForm) => {
    dispatch(setModalEdit(isOpen));
    if (isOpen && data) {
      const merged = {
        ...(selectedEditData as TaxPayerRow),
        ...(data as TaxPayerRow),
        id: selectedEditData?.id ?? '',
        is_deleted: false,
      };
      const cleanedData: TaxPayerRow = Object.fromEntries(
        Object.entries(merged).map(([k, v]) => [k, v === null ? undefined : v]),
      ) as TaxPayerRow;
      setSelectedEditData(cleanedData);
    } else if (!isOpen) {
      setSelectedEditData(undefined);
    }
  };

  const { mutateAsync: softDeleteTaxPayer } = useSoftDeleteTaxPayer();
  const { mutateAsync: hardDeleteTaxPayer } = useHardDeleteTaxPayer();
  const { mutateAsync: restoreTaxPayer } = useRestoreTaxPayer();

  const handleSoftDelete = async (row: TaxPayerRow) => {
    await softDeleteTaxPayer(row.id as string);
    refetch?.();
  };

  const handleHardDelete = async (row: TaxPayerRow) => {
    await hardDeleteTaxPayer(row.id as string);
    refetch?.();
  };

  const handleRestore = async (row: TaxPayerRow) => {
    await restoreTaxPayer(row.id as string);
    refetch?.();
  };

  return (
    <div className='space-y-5'>
      <button
        type='button'
        className='btn btn-primary'
        onClick={() => dispatch(setModalForm(true))}
        disabled={!getCanCreateAllByRouter('erp.taxation')}
      >
        {t('add')} {t('taxpayer')} {t('new')}
      </button>
      <ModalCreateTaxPayer
        modal={modalForm}
        setModal={handleSetModal}
        refetch={refetch}
      />
      <ModalUpdateTaxPayer
        modalEdit={modalEdit}
        setModalEdit={handleSetModalEditForm}
        refetch={refetch}
        currentData={selectedEditDataForm}
      />
      <ModalBulkTaxPayer
        show={showBulkModal}
        onClose={() => setShowBulkModal(false)}
        refetch={refetch}
      />
      <div className='relative flex h-full flex-col gap-5'>
        <TaxPayerTable
          data={listTaxPayer}
          isLoading={isLoading}
          refetch={refetch}
          exportCSV={handleExportCSV}
          onEditRow={handleEditRow}
          onBulkInsert={() => setShowBulkModal(true)}
          onPrint={handlePrintTable}
          tableRef={tablePrintRef}
          filter={{
            includeDeleted,
            onlyDeleted,
            setIncludeDeleted: (v: boolean) => {
              handleSetIncludeDeleted(v);
              if (!v) refetch?.();
            },
            setOnlyDeleted: handleSetOnlyDeleted,
          }}
          deleteFunc={handleSoftDelete}
          hardDeleteFunc={handleHardDelete}
          restoreFunc={handleRestore}
          filterDropdown={
            <DropdownFilter
              includeDeleted={includeDeleted}
              onlyDeleted={onlyDeleted}
              setIncludeDeleted={(v: boolean) => {
                handleSetIncludeDeleted(v);
                if (!v) refetch?.();
              }}
              setOnlyDeleted={handleSetOnlyDeleted}
            />
          }
        />
      </div>
    </div>
  );
};

export default ComponentsTaxPayer;
