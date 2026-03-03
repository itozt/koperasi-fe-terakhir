'use client';

import React, { useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { getTranslation } from '@/lib/lang/i18n';
import type {
  TaxGroupStructure,
  TaxGroupStructureForm,
  TaxGroupStructureRow,
} from '@/hooks/taxation/master_data/taxpayer_profile/tax_group_structure/types';
import { useGenerateCsvTaxGroupStructure } from '@/hooks/taxation/master_data/taxpayer_profile/tax_group_structure/useGenerateCsvTaxGroupStructure';
import { useGetAllTaxGroupStructure } from '@/hooks/taxation/master_data/taxpayer_profile/tax_group_structure/useGetAllTaxGroupStructure';
import { useHardDeleteTaxGroupStructure } from '@/hooks/taxation/master_data/taxpayer_profile/tax_group_structure/useHardDeleteTaxGroupStructure';
import { useRestoreTaxGroupStructure } from '@/hooks/taxation/master_data/taxpayer_profile/tax_group_structure/useRestoreTaxGroupStructure';
import { useSoftDeleteTaxGroupStructure } from '@/hooks/taxation/master_data/taxpayer_profile/tax_group_structure/useSoftDeleteTaxGroupStructure';

import DropdownFilter from '@/components/apps/taxation/dropdown-filter';
import ModalBulkTaxGroupStructure from '@/components/apps/taxation/master_data/taxpayer_profile/tax_group_structure/_components/modal-bulk-create-tax-group-structure';
import ModalCreateTaxGroupStructure from '@/components/apps/taxation/master_data/taxpayer_profile/tax_group_structure/_components/modal-create-tax-group-structure';
import ModalUpdateTaxGroupStructure from '@/components/apps/taxation/master_data/taxpayer_profile/tax_group_structure/_components/modal-update-tax-group-structure';
import TaxGroupStructureTable from '@/components/apps/taxation/master_data/taxpayer_profile/tax_group_structure/_components/tax-group-structure-table';

import { IRootState } from '@/store';
import { setModalEdit, setModalForm } from '@/store/themeConfigSlice';

import { getCanCreateAllByRouter } from '@/constant/access_helper';

const ComponentTaxGroupStructure = () => {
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
    TaxGroupStructure | undefined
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

  const { data, isLoading, refetch } = useGetAllTaxGroupStructure({
    includeDeleted,
    includeRelations: true,
  });

  const normalizedApiList: TaxGroupStructure[] = Array.isArray(data?.rows)
    ? data?.rows.map((row: TaxGroupStructure) => ({
        ...row,
        id: row.id ?? '',
        is_deleted:
          typeof row.is_deleted === 'boolean' ? row.is_deleted : false,
      }))
    : [];

  let list: TaxGroupStructure[] = normalizedApiList;
  if (onlyDeleted) {
    list = normalizedApiList.filter(
      (item: TaxGroupStructure) => item.is_deleted === true,
    );
  }

  const generateCsvQuery = useGenerateCsvTaxGroupStructure({
    includeDeleted,
    includeRelations: true,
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
      link.setAttribute('download', 'tax-group-structures.csv');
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

  const handleSetModalEdit = (isOpen: boolean, data?: TaxGroupStructure) => {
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

  const handleEditRow = (data: TaxGroupStructure) => {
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

  const selectedEditDataForm: TaxGroupStructure | undefined = selectedEditData
    ? {
        ...selectedEditData,
        id: selectedEditData.id ?? '',
      }
    : undefined;

  const handleSetModalEditForm = (
    isOpen: boolean,
    data?: TaxGroupStructureForm,
  ) => {
    dispatch(setModalEdit(isOpen));
    if (isOpen && data) {
      setSelectedEditData({
        ...(selectedEditData as TaxGroupStructure),
        ...(data as TaxGroupStructure),
        id: selectedEditData?.id ?? '',
        is_deleted: false,
      });
    } else if (!isOpen) {
      setSelectedEditData(undefined);
    }
  };

  const { mutateAsync: softDeleteTaxGroupStructure } =
    useSoftDeleteTaxGroupStructure();
  const { mutateAsync: hardDeleteTaxGroupStructure } =
    useHardDeleteTaxGroupStructure();
  const { mutateAsync: restoreTaxGroupStructure } =
    useRestoreTaxGroupStructure();

  const handleSoftDelete = async (row: TaxGroupStructure) => {
    await softDeleteTaxGroupStructure({
      id: row.id as string,
    });
    refetch?.();
  };

  const handleHardDelete = async (row: TaxGroupStructure) => {
    await hardDeleteTaxGroupStructure(row.id as string);
    refetch?.();
  };

  const handleRestore = async (row: TaxGroupStructure) => {
    await restoreTaxGroupStructure({ id: row.id as string });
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
        {t('add')} {t('tax_group_structure')} {t('new')}
      </button>
      <ModalCreateTaxGroupStructure
        modal={modalForm}
        setModal={handleSetModal}
        refetch={refetch}
      />
      <ModalUpdateTaxGroupStructure
        modalEdit={modalEdit}
        setModalEdit={handleSetModalEditForm}
        refetch={refetch}
        currentData={selectedEditDataForm}
      />
      <ModalBulkTaxGroupStructure
        show={showBulkModal}
        onClose={() => setShowBulkModal(false)}
        refetch={refetch}
      />
      <div className='relative flex h-full flex-col gap-5'>
        <TaxGroupStructureTable
          data={list as TaxGroupStructureRow[]}
          isLoading={isLoading}
          refetch={refetch}
          exportCSV={handleExportCSV}
          onEditRow={handleEditRow as (data: TaxGroupStructureRow) => void}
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
            handleSoftDelete as (
              row: TaxGroupStructureRow,
            ) => void | Promise<void>
          }
          hardDeleteFunc={
            handleHardDelete as (
              row: TaxGroupStructureRow,
            ) => void | Promise<void>
          }
          restoreFunc={
            handleRestore as (row: TaxGroupStructureRow) => void | Promise<void>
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

export default ComponentTaxGroupStructure;
