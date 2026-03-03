'use client';
/* eslint-disable simple-import-sort/imports */

import React, { useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import DropdownFilter from '@/components/apps/taxation/dropdown-filter';
import { getTranslation } from '@/lib/lang/i18n';
import { IRootState } from '@/store';
import { setModalEdit, setModalForm } from '@/store/themeConfigSlice';

import type { SignatoryRow } from '@/hooks/taxation/master_data/taxpayer_profile/signatory/types';
import { useGenerateCsvSignatory } from '@/hooks/taxation/master_data/taxpayer_profile/signatory/useGenerateCsvSignatory';
import { useGetAllSignatory } from '@/hooks/taxation/master_data/taxpayer_profile/signatory/useGetAllSignatory';
import { useHardDeleteSignatory } from '@/hooks/taxation/master_data/taxpayer_profile/signatory/useHardDeleteSignatory';
import { useRestoreSignatory } from '@/hooks/taxation/master_data/taxpayer_profile/signatory/useRestoreSignatory';
import { useSoftDeleteSignatory } from '@/hooks/taxation/master_data/taxpayer_profile/signatory/useSoftDeleteSignatory';

import ModalBulkSignatory from './_components/modal-bulk-create-signatory';
import SignatoryTable from './_components/signatory-table';
import ModalCreateSignatory from '@/components/apps/taxation/master_data/taxpayer_profile/signatory/_components/modal-create-signatory';
import ModalUpdateSignatory from '@/components/apps/taxation/master_data/taxpayer_profile/signatory/_components/modal-update-signatory';

const ComponentsSignatory = () => {
  const { t } = getTranslation();

  const dispatch = useDispatch();

  const tablePrintRef = useRef<HTMLDivElement>(null);
  const [showBulkModal, setShowBulkModal] = useState(false);

  const modalForm = useSelector(
    (state: IRootState) => state.themeConfig.modalForm,
  );
  const modalEdit = useSelector(
    (state: IRootState) => state.themeConfig.modalEdit,
  );

  const [selectedEditData, setSelectedEditData] = useState<
    SignatoryRow | undefined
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
    data: apiList,
    isLoading,
    refetch,
  } = useGetAllSignatory({
    includeRelation: true,
    includeDeleted,
  });

  const listSignatory: SignatoryRow[] = Array.isArray(apiList)
    ? (apiList as SignatoryRow[])
    : ([] as SignatoryRow[]);

  const filteredList: SignatoryRow[] = onlyDeleted
    ? listSignatory.filter(item => item.is_deleted === true)
    : listSignatory;

  const { refetch: refetchExport } = useGenerateCsvSignatory({
    includeRelation: true,
    includeDeleted,
  });
  const { mutateAsync: softDelete } = useSoftDeleteSignatory();
  const { mutateAsync: hardDelete } = useHardDeleteSignatory();
  const { mutateAsync: restore } = useRestoreSignatory();

  const handleExportCSV = async () => {
    const result = await refetchExport();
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
      link.setAttribute('download', 'signatory.csv');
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

  const handleSetModalEdit = (isOpen: boolean, data?: SignatoryRow) => {
    dispatch(setModalEdit(isOpen));
    if (isOpen && data) {
      setSelectedEditData(data);
    } else if (!isOpen) {
      setSelectedEditData(undefined);
    }
  };

  const handleEditRow = (data: SignatoryRow) => {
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
              <title>${t('signatory')}</title>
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

  return (
    <div className='space-y-5'>
      <button
        type='button'
        className='btn btn-primary'
        onClick={() => dispatch(setModalForm(true))}
      >
        {t('add')} {t('signatory')} {t('new')}
      </button>
      <ModalCreateSignatory
        modal={modalForm}
        setModal={handleSetModal}
        refetch={refetch}
      />
      <ModalUpdateSignatory
        modalEdit={modalEdit}
        setModalEdit={(value, data) =>
          handleSetModalEdit(value, data as unknown as SignatoryRow)
        }
        refetch={refetch}
        currentData={selectedEditData}
      />
      <ModalBulkSignatory
        show={showBulkModal}
        onClose={() => setShowBulkModal(false)}
        refetch={refetch}
      />
      <div className='relative flex h-full flex-col gap-5'>
        <SignatoryTable
          data={filteredList as SignatoryRow[]}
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
          deleteFunc={async (row: SignatoryRow) => {
            await softDelete(row.id);
            refetch();
          }}
          hardDeleteFunc={async (row: SignatoryRow) => {
            await hardDelete(row.id);
            refetch();
          }}
          restoreFunc={async (row: SignatoryRow) => {
            await restore(row.id);
            refetch();
          }}
        />
      </div>
    </div>
  );
};

export default ComponentsSignatory;
