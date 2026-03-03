'use client';

import React, { useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { getTranslation } from '@/lib/lang/i18n';
import type {
  TaxObjectCode,
  TaxObjectCodeForm,
} from '@/hooks/taxation/master_data/tax_rates_code/tax_object_code/types';
import { useGenerateCsvTaxObjectCode } from '@/hooks/taxation/master_data/tax_rates_code/tax_object_code/useGenerateCsvTaxObjectCode';
import { useGetAllTaxObjectCode } from '@/hooks/taxation/master_data/tax_rates_code/tax_object_code/useGetAllTaxObjectCode';
import { useHardDeleteTaxObjectCode } from '@/hooks/taxation/master_data/tax_rates_code/tax_object_code/useHardDeleteTaxObjectCode';
import { useRestoreTaxObjectCode } from '@/hooks/taxation/master_data/tax_rates_code/tax_object_code/useRestoreTaxObjectCode';
import { useSoftDeleteTaxObjectCode } from '@/hooks/taxation/master_data/tax_rates_code/tax_object_code/useSoftDeleteTaxObjectCode';

import DropdownFilter from '@/components/apps/taxation/dropdown-filter';

import { IRootState } from '@/store';
import { setModalEdit, setModalForm } from '@/store/themeConfigSlice';

import { getCanCreateAllByRouter } from '@/constant/access_helper';

import ModalBulkTaxObjectCode from './_components/modal-bulk-create-tax-object-code';
import ModalCreateTaxObjectCode from './_components/modal-create-tax-object-code';
import ModalUpdateTaxObjectCode from './_components/modal-update-tax-object-code';
import type { TaxObjectCodeRow } from './_components/tax-object-code-table';
import TaxObjectCodeTable from './_components/tax-object-code-table';

const ComponentTaxObjectCode = () => {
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
    TaxObjectCode | undefined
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

  const { data, isLoading, refetch } = useGetAllTaxObjectCode({
    includeDeleted,
    includeRelation: true,
    sortBy: 'updated_date',
    sortDir: 'DESC',
  });

  const normalizedApiList: TaxObjectCode[] = Array.isArray(data?.rows)
    ? data?.rows.map((row: TaxObjectCode) => ({
        ...row,
        id: row.id ?? '',
        is_deleted:
          typeof row.is_deleted === 'boolean' ? row.is_deleted : false,
      }))
    : [];

  let list: TaxObjectCode[] = normalizedApiList;
  if (onlyDeleted) {
    list = normalizedApiList.filter((item: TaxObjectCode) => item.is_deleted);
  }

  const generateCsvQuery = useGenerateCsvTaxObjectCode({
    includeDeleted,
    includeRelation: true,
    includeAudit: true,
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
      link.setAttribute('download', 'tax-object-codes.csv');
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

  const handleSetModalEdit = (isOpen: boolean, data?: TaxObjectCode) => {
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

  const handleEditRow = (data: TaxObjectCode) => {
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
              <title>${t('personal_tax_allowance')}</title>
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

  const selectedEditDataForm: TaxObjectCode | undefined = selectedEditData
    ? {
        ...selectedEditData,
        id: selectedEditData.id ?? '',
      }
    : undefined;

  const handleSetModalEditForm = (
    isOpen: boolean,
    data?: TaxObjectCodeForm,
  ) => {
    dispatch(setModalEdit(isOpen));
    if (isOpen && data) {
      setSelectedEditData({
        ...(selectedEditData as TaxObjectCode),
        ...(data as TaxObjectCode),
        id: selectedEditData?.id ?? '',
        is_deleted: false,
      });
    } else if (!isOpen) {
      setSelectedEditData(undefined);
    }
  };

  const { mutateAsync: softDeleteTaxObjectCode } = useSoftDeleteTaxObjectCode();
  const { mutateAsync: hardDeleteTaxObjectCode } = useHardDeleteTaxObjectCode();
  const { mutateAsync: restoreTaxObjectCode } = useRestoreTaxObjectCode();

  const handleSoftDelete = async (row: TaxObjectCode) => {
    await softDeleteTaxObjectCode({
      id: row.id as string,
    });
    refetch?.();
  };

  const handleHardDelete = async (row: TaxObjectCode) => {
    await hardDeleteTaxObjectCode(row.id as string);
    refetch?.();
  };

  const handleRestore = async (row: TaxObjectCode) => {
    await restoreTaxObjectCode({ id: row.id as string });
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
        {t('add')} {t('tax_object_code')} {t('new')}
      </button>
      <ModalCreateTaxObjectCode
        modal={modalForm}
        setModal={handleSetModal}
        refetch={refetch}
      />
      <ModalUpdateTaxObjectCode
        modalEdit={modalEdit}
        setModalEdit={handleSetModalEditForm}
        refetch={refetch}
        currentData={selectedEditDataForm}
      />
      <ModalBulkTaxObjectCode
        show={showBulkModal}
        onClose={() => setShowBulkModal(false)}
        refetch={refetch}
      />
      <div className='relative flex h-full flex-col gap-5'>
        <TaxObjectCodeTable
          data={list as unknown as TaxObjectCodeRow[]}
          isLoading={isLoading}
          refetch={refetch}
          exportCSV={handleExportCSV}
          onEditRow={row => handleEditRow(row as unknown as TaxObjectCode)}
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
          deleteFunc={row => handleSoftDelete(row as unknown as TaxObjectCode)}
          hardDeleteFunc={row =>
            handleHardDelete(row as unknown as TaxObjectCode)
          }
          restoreFunc={row => handleRestore(row as unknown as TaxObjectCode)}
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

export default ComponentTaxObjectCode;
