'use client';

import React, { useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { getTranslation } from '@/lib/lang/i18n';
import {
  TaxOffice,
  TaxOfficeForm,
} from '@/hooks/taxation/master_data/tax_references/tax_office/types';
import { useGenerateTaxOfficeCsv } from '@/hooks/taxation/master_data/tax_references/tax_office/useGenerateCsvTaxOffice';
import { useGetAllTaxOffice } from '@/hooks/taxation/master_data/tax_references/tax_office/useGetAllTaxOffice';
import { useHardDeleteTaxOffice } from '@/hooks/taxation/master_data/tax_references/tax_office/useHardDeleteTaxOffice';
import { useRestoreTaxOffice } from '@/hooks/taxation/master_data/tax_references/tax_office/useRestoreTaxOffice';
import { useSoftDeleteTaxOffice } from '@/hooks/taxation/master_data/tax_references/tax_office/useSoftDeleteTaxOffice';

import DropdownFilter from '@/components/apps/taxation/dropdown-filter';
import ModalBulkTaxOffice from '@/components/apps/taxation/master_data/tax_references/tax_office/_components/modal-bulk-create-tax-office';
import ModalCreateTaxOffice from '@/components/apps/taxation/master_data/tax_references/tax_office/_components/modal-create-tax-office';
import ModalUpdateTaxOffice from '@/components/apps/taxation/master_data/tax_references/tax_office/_components/modal-update-tax-office';
import TaxOfficeTable, {
  TaxOfficeRow,
} from '@/components/apps/taxation/master_data/tax_references/tax_office/_components/tax-office-table';

import { IRootState } from '@/store';
import { setModalEdit, setModalForm } from '@/store/themeConfigSlice';

import { getCanCreateAllByRouter } from '@/constant/access_helper';

const ComponentsTaxOffice = () => {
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
    TaxOfficeRow | undefined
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
    data: apiListTaxOffice,
    isLoading,
    refetch,
  } = useGetAllTaxOffice({ includeDeleted });

  const { mutateAsync: softDeleteTaxOffice } = useSoftDeleteTaxOffice();
  const { mutateAsync: hardDeleteTaxOffice } = useHardDeleteTaxOffice();
  const { mutateAsync: restoreTaxOffice } = useRestoreTaxOffice();

  const normalizeTaxOffice = (item: unknown): TaxOfficeRow => {
    const normalized: Record<
      string,
      string | number | boolean | undefined | null
    > = {};
    if (typeof item === 'object' && item !== null) {
      for (const key in item) {
        const value = (item as Record<string, unknown>)[key];
        normalized[key] =
          value === null
            ? undefined
            : (value as string | number | boolean | undefined | null);
      }
    }
    return normalized as TaxOfficeRow;
  };

  const normalizedApiListTaxOffice: TaxOfficeRow[] = Array.isArray(
    apiListTaxOffice,
  )
    ? apiListTaxOffice.map(normalizeTaxOffice)
    : [];

  const listTaxOffice = onlyDeleted
    ? normalizedApiListTaxOffice.filter((item: TaxOfficeRow) => item.is_deleted)
    : normalizedApiListTaxOffice;

  const generateCsvQuery = useGenerateTaxOfficeCsv({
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
      link.setAttribute('download', 'tax-offices.csv');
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

  const handleSetModalEdit = (isOpen: boolean, data?: TaxOfficeRow) => {
    dispatch(setModalEdit(isOpen));
    if (isOpen && data) {
      setSelectedEditData({
        ...data,
      });
    } else if (!isOpen) {
      setSelectedEditData(undefined);
    }
  };

  const handleEditRow = (data: TaxOfficeRow) => {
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
              <title>${t('tax_office')}</title>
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

  const selectedEditDataForm: TaxOffice | undefined = selectedEditData
    ? {
        code: selectedEditData.code ?? '',
        name: selectedEditData.name ?? '',
        office_type: selectedEditData.office_type ?? '',
        parent_office_code: selectedEditData.parent_office_code ?? '',
        is_head_office: selectedEditData.is_head_office ?? false,
        address: selectedEditData.address ?? '',
        city: selectedEditData.city ?? '',
        state_province: selectedEditData.state_province ?? '',
        postal_code: selectedEditData.postal_code ?? '',
        phone: selectedEditData.phone ?? '',
        email: selectedEditData.email ?? '',
      }
    : undefined;

  const handleSetModalEditForm = (isOpen: boolean, data?: TaxOfficeForm) => {
    dispatch(setModalEdit(isOpen));
    if (isOpen && data) {
      setSelectedEditData({
        code: selectedEditData?.code ?? '',
        name: data.name ?? '',
        office_type: data.office_type ?? '',
        parent_office_code: data.parent_office_code ?? '',
        is_head_office: data.is_head_office ?? false,
        address: data.address ?? '',
        city: data.city ?? '',
        state_province: data.state_province ?? '',
        postal_code: data.postal_code ?? '',
        phone: data.phone ?? '',
        email: data.email ?? '',
        is_deleted: false,
      });
    } else if (!isOpen) {
      setSelectedEditData(undefined);
    }
  };

  const handleSoftDelete = async (row: TaxOfficeRow) => {
    await softDeleteTaxOffice(row.code as string);
    refetch?.();
  };

  const handleHardDelete = async (row: TaxOfficeRow) => {
    await hardDeleteTaxOffice(row.code as string);
    refetch?.();
  };

  const handleRestore = async (row: TaxOfficeRow) => {
    await restoreTaxOffice(row.code as string);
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
        {t('add')} {t('tax_office')} {t('new')}
      </button>
      <ModalCreateTaxOffice
        modal={modalForm}
        setModal={handleSetModal}
        refetch={refetch}
      />
      <ModalUpdateTaxOffice
        modalEdit={modalEdit}
        setModalEdit={handleSetModalEditForm}
        refetch={refetch}
        currentData={selectedEditDataForm}
      />
      <ModalBulkTaxOffice
        show={showBulkModal}
        onClose={() => setShowBulkModal(false)}
        refetch={refetch}
      />
      <div className='relative flex h-full flex-col gap-5'>
        <TaxOfficeTable
          data={listTaxOffice}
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

export default ComponentsTaxOffice;
