'use client';

import React, { useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { getTranslation } from '@/lib/lang/i18n';
import type {
  TaxType,
  TaxTypeRow,
} from '@/hooks/taxation/master_data/tax_rates_code/tax_type/types';
import { TaxTypeForm } from '@/hooks/taxation/master_data/tax_rates_code/tax_type/types';
import { useGenerateCsvTaxType } from '@/hooks/taxation/master_data/tax_rates_code/tax_type/useGenerateCsvTaxType';
import { useGetAllTaxType } from '@/hooks/taxation/master_data/tax_rates_code/tax_type/useGetAllTaxType';
import { useHardDeleteTaxType } from '@/hooks/taxation/master_data/tax_rates_code/tax_type/useHardDeleteTaxType';
import { useRestoreTaxType } from '@/hooks/taxation/master_data/tax_rates_code/tax_type/useRestoreTaxType';
import { useSoftDeleteTaxType } from '@/hooks/taxation/master_data/tax_rates_code/tax_type/useSoftDeleteTaxType';

import DropdownFilter from '@/components/apps/taxation/dropdown-filter';
import ModalBulkTaxType from '@/components/apps/taxation/master_data/tax_rates_codes/tax_type/_components/modal-bulk-create-tax-type';
import ModalCreateTaxType from '@/components/apps/taxation/master_data/tax_rates_codes/tax_type/_components/modal-create-tax-type';
import ModalUpdateTaxType from '@/components/apps/taxation/master_data/tax_rates_codes/tax_type/_components/modal-update-tax-type';
import TaxTypeTable from '@/components/apps/taxation/master_data/tax_rates_codes/tax_type/_components/tax-type-table';

import { IRootState } from '@/store';
import { setModalEdit, setModalForm } from '@/store/themeConfigSlice';

import { getCanCreateAllByRouter } from '@/constant/access_helper';

const ComponentTaxType = () => {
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

  const [selectedEditData, setSelectedEditData] = useState<TaxType | undefined>(
    undefined,
  );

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
    data: apiListTaxTypeResp,
    isLoading,
    refetch,
  } = useGetAllTaxType({ includeDeleted, includeRelation: true });

  const normalizedApiListTaxType: TaxType[] = Array.isArray(apiListTaxTypeResp)
    ? apiListTaxTypeResp.map((row: TaxType) => ({
        ...row,
        id: row.id ?? '',
        is_deleted:
          typeof row.is_deleted === 'boolean' ? row.is_deleted : false,
      }))
    : [];

  let listTaxType: TaxType[] = normalizedApiListTaxType;
  if (onlyDeleted) {
    listTaxType = normalizedApiListTaxType.filter(
      (item: TaxType) => item.is_deleted === true,
    );
  }

  const generateCsvQuery = useGenerateCsvTaxType({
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
      link.setAttribute('download', 'tax-types.csv');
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

  const handleSetModalEdit = (isOpen: boolean, data?: TaxType) => {
    dispatch(setModalEdit(isOpen));
    if (isOpen && data) {
      setSelectedEditData({
        ...data,
        id: data.id ?? '',
      });
    } else if (!isOpen) {
      setSelectedEditData(undefined);
    }
  };

  const handleEditRow = (data: TaxType) => {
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
              <title>${t('tax_type')}</title>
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

  const selectedEditDataForm: TaxType | undefined = selectedEditData
    ? {
        ...selectedEditData,
        id: selectedEditData.id ?? '',
      }
    : undefined;

  const handleSetModalEditForm = (isOpen: boolean, data?: TaxTypeForm) => {
    dispatch(setModalEdit(isOpen));
    if (isOpen && data) {
      setSelectedEditData({
        ...(selectedEditData as TaxType),
        ...(data as TaxType),
        id: selectedEditData?.id ?? '',
        is_deleted: false,
      });
    } else if (!isOpen) {
      setSelectedEditData(undefined);
    }
  };

  const { mutateAsync: softDeleteTaxType } = useSoftDeleteTaxType();
  const { mutateAsync: hardDeleteTaxType } = useHardDeleteTaxType();
  const { mutateAsync: restoreTaxType } = useRestoreTaxType();

  const handleSoftDelete = async (row: TaxType) => {
    await softDeleteTaxType({
      id: row.id as string,
    });
    refetch?.();
  };

  const handleHardDelete = async (row: TaxType) => {
    await hardDeleteTaxType(row.id as string);
    refetch?.();
  };

  const handleRestore = async (row: TaxType) => {
    await restoreTaxType({ id: row.id as string });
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
        {t('add')} {t('tax_type')} {t('new')}
      </button>
      <ModalCreateTaxType
        modal={modalForm}
        setModal={handleSetModal}
        refetch={refetch}
      />
      <ModalUpdateTaxType
        modalEdit={modalEdit}
        setModalEdit={handleSetModalEditForm}
        refetch={refetch}
        currentData={selectedEditDataForm}
      />
      <ModalBulkTaxType
        show={showBulkModal}
        onClose={() => setShowBulkModal(false)}
        refetch={refetch}
      />
      <div className='relative flex h-full flex-col gap-5'>
        <TaxTypeTable
          data={listTaxType as TaxTypeRow[]}
          isLoading={isLoading}
          refetch={refetch}
          exportCSV={handleExportCSV}
          onEditRow={handleEditRow as (data: TaxTypeRow) => void}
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
          deleteFunc={
            handleSoftDelete as (row: TaxTypeRow) => void | Promise<void>
          }
          hardDeleteFunc={
            handleHardDelete as (row: TaxTypeRow) => void | Promise<void>
          }
          restoreFunc={
            handleRestore as (row: TaxTypeRow) => void | Promise<void>
          }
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

export default ComponentTaxType;
