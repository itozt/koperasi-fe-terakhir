'use client';

import React from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { getTranslation } from '@/lib/lang/i18n';
import { useGenerateCSVRouting } from '@/hooks/manufacturing/routing/useGenerateCSVRouting';
import { useGetAllRoutingWithHierarchy } from '@/hooks/manufacturing/routing/useGetAllRoutingWithHierarchy';

import ModalRouting from '@/components/apps/manufacturing/master_data/routing/_components/modal-routing';
import RoutingTable from '@/components/apps/manufacturing/master_data/routing/_components/routing-table';

import { IRootState } from '@/store';
import { setModalEdit, setModalForm } from '@/store/themeConfigSlice';

const ComponentsRouting = () => {
  const { t } = getTranslation();

  const dispatch = useDispatch();

  const modalForm = useSelector(
    (state: IRootState) => state.themeConfig.modalForm,
  );
  const modalEdit = useSelector(
    (state: IRootState) => state.themeConfig.modalEdit,
  );
  const {
    data: listRouting,
    isLoading,
    refetch,
  } = useGetAllRoutingWithHierarchy();

  const { generateCSV } = useGenerateCSVRouting();

  const handleSetModal = (isOpen: boolean) => {
    dispatch(setModalForm(isOpen));
  };
  const handleSetModalEdit = (isOpen: boolean) => {
    dispatch(setModalEdit(isOpen));
  };
  return (
    <div className='space-y-5'>
      <button
        type='button'
        className='btn btn-primary'
        onClick={() => dispatch(setModalForm(true))}
      >
        {t('add')} {t('routing')} {t('new')}
      </button>
      <ModalRouting
        modal={modalForm}
        modalEdit={modalEdit}
        setModal={handleSetModal}
        setModalEdit={handleSetModalEdit}
        refetch={refetch}
      />
      <div className='relative flex h-full flex-col gap-5'>
        <RoutingTable
          data={listRouting}
          isLoading={isLoading}
          refetch={refetch}
          exportCSV={generateCSV}
        />
      </div>
    </div>
  );
};

export default ComponentsRouting;
