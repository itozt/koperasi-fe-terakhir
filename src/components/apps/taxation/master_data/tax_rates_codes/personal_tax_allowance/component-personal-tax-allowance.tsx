'use client';

import React, { useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { getTranslation } from '@/lib/lang/i18n';
import type {
  PersonalTaxAllowance,
  PersonalTaxAllowanceForm,
  PersonalTaxAllowanceRow,
} from '@/hooks/taxation/master_data/tax_rates_code/personal-tax-allowance/types';
import { useGenerateCsvPersonalTaxAllowance } from '@/hooks/taxation/master_data/tax_rates_code/personal-tax-allowance/useGenerateCsvPersonalTaxAllowance';
import { useGetAllPersonalTaxAllowance } from '@/hooks/taxation/master_data/tax_rates_code/personal-tax-allowance/useGetAllPersonalTaxAllowance';
import { useHardDeletePersonalTaxAllowance } from '@/hooks/taxation/master_data/tax_rates_code/personal-tax-allowance/useHardDeletePersonalTaxAllowance';
import { useRestorePersonalTaxAllowance } from '@/hooks/taxation/master_data/tax_rates_code/personal-tax-allowance/useRestorePersonalTaxAllowance';
import { useSoftDeletePersonalTaxAllowance } from '@/hooks/taxation/master_data/tax_rates_code/personal-tax-allowance/useSoftDeletePersonalTaxAllowance';

import DropdownFilter from '@/components/apps/taxation/dropdown-filter';
import ModalBulkPersonalTaxAllowance from '@/components/apps/taxation/master_data/tax_rates_codes/personal_tax_allowance/_components/modal-bulk-create-personal-tax-allowance';
import ModalCreatePersonalTaxAllowance from '@/components/apps/taxation/master_data/tax_rates_codes/personal_tax_allowance/_components/modal-create-personal-tax-allowance';
import ModalUpdatePersonalTaxAllowance from '@/components/apps/taxation/master_data/tax_rates_codes/personal_tax_allowance/_components/modal-update-personal-tax-allowance';
import PersonalTaxAllowanceTable from '@/components/apps/taxation/master_data/tax_rates_codes/personal_tax_allowance/_components/personal-tax-allowance-table';

import { IRootState } from '@/store';
import { setModalEdit, setModalForm } from '@/store/themeConfigSlice';

import { getCanCreateAllByRouter } from '@/constant/access_helper';

const ComponentPersonalTaxAllowance = () => {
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
    PersonalTaxAllowance | undefined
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
    data: apiListTaxTypeResp,
    isLoading,
    refetch,
  } = useGetAllPersonalTaxAllowance({
    includeDeleted,
    includeRelation: true,
    page: 1,
    pageSize: 1000,
  });

  const normalizedApiListTaxType: PersonalTaxAllowance[] = Array.isArray(
    apiListTaxTypeResp,
  )
    ? apiListTaxTypeResp.map((row: PersonalTaxAllowance) => ({
        ...row,
        id: row.id ?? '',
        is_deleted:
          typeof row.is_deleted === 'boolean' ? row.is_deleted : false,
      }))
    : [];

  let listTaxType: PersonalTaxAllowance[] = normalizedApiListTaxType;
  if (onlyDeleted) {
    listTaxType = normalizedApiListTaxType.filter(
      (item: PersonalTaxAllowance) => item.is_deleted === true,
    );
  }

  const generateCsvQuery = useGenerateCsvPersonalTaxAllowance({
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
      link.setAttribute('download', 'personal-tax-allowances.csv');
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

  const handleSetModalEdit = (isOpen: boolean, data?: PersonalTaxAllowance) => {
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

  const handleEditRow = (data: PersonalTaxAllowance) => {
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

  const selectedEditDataForm: PersonalTaxAllowance | undefined =
    selectedEditData
      ? {
          ...selectedEditData,
          id: selectedEditData.id ?? '',
        }
      : undefined;

  const handleSetModalEditForm = (
    isOpen: boolean,
    data?: PersonalTaxAllowanceForm,
  ) => {
    dispatch(setModalEdit(isOpen));
    if (isOpen && data) {
      setSelectedEditData({
        ...(selectedEditData as PersonalTaxAllowance),
        ...(data as PersonalTaxAllowance),
        id: selectedEditData?.id ?? '',
        is_deleted: false,
      });
    } else if (!isOpen) {
      setSelectedEditData(undefined);
    }
  };

  const { mutateAsync: softDeletePersonalTaxAllowance } =
    useSoftDeletePersonalTaxAllowance();
  const { mutateAsync: hardDeletePersonalTaxAllowance } =
    useHardDeletePersonalTaxAllowance();
  const { mutateAsync: restorePersonalTaxAllowance } =
    useRestorePersonalTaxAllowance();

  const handleSoftDelete = async (row: PersonalTaxAllowance) => {
    await softDeletePersonalTaxAllowance({
      id: row.id as string,
    });
    refetch?.();
  };

  const handleHardDelete = async (row: PersonalTaxAllowance) => {
    await hardDeletePersonalTaxAllowance(row.id as string);
    refetch?.();
  };

  const handleRestore = async (row: PersonalTaxAllowance) => {
    await restorePersonalTaxAllowance({ id: row.id as string });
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
        {t('add')} {t('personal_tax_allowance')} {t('new')}
      </button>
      <ModalCreatePersonalTaxAllowance
        modal={modalForm}
        setModal={handleSetModal}
        refetch={refetch}
      />
      <ModalUpdatePersonalTaxAllowance
        modalEdit={modalEdit}
        setModalEdit={handleSetModalEditForm}
        refetch={refetch}
        currentData={selectedEditDataForm}
      />
      <ModalBulkPersonalTaxAllowance
        show={showBulkModal}
        onClose={() => setShowBulkModal(false)}
        refetch={refetch}
      />
      <div className='relative flex h-full flex-col gap-5'>
        <PersonalTaxAllowanceTable
          data={listTaxType as PersonalTaxAllowanceRow[]}
          isLoading={isLoading}
          refetch={refetch}
          exportCSV={handleExportCSV}
          onEditRow={handleEditRow as (data: PersonalTaxAllowanceRow) => void}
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
              row: PersonalTaxAllowanceRow,
            ) => void | Promise<void>
          }
          hardDeleteFunc={
            handleHardDelete as (
              row: PersonalTaxAllowanceRow,
            ) => void | Promise<void>
          }
          restoreFunc={
            handleRestore as (
              row: PersonalTaxAllowanceRow,
            ) => void | Promise<void>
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

export default ComponentPersonalTaxAllowance;
