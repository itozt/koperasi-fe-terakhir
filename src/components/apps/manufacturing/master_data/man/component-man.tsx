'use client';

import React from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { getTranslation } from '@/lib/lang/i18n';
import { useGenerateCSVManSkill } from '@/hooks/manufacturing/man/useGenerateCSVManSkill';
import { useGetAllManOnlyHeader } from '@/hooks/manufacturing/man/useGetAllManOnlyHeader';

import ManTable from '@/components/apps/manufacturing/master_data/man/_components/man-table';
import ModalMan from '@/components/apps/manufacturing/master_data/man/_components/modal-man';

import { IRootState } from '@/store';
import { setModalEdit, setModalForm } from '@/store/themeConfigSlice';

const ComponentsMan = () => {
  const { t } = getTranslation();

  const dispatch = useDispatch();

  const modalForm = useSelector(
    (state: IRootState) => state.themeConfig.modalForm,
  );
  const modalEdit = useSelector(
    (state: IRootState) => state.themeConfig.modalEdit,
  );
  const { data: listMan, isLoading, refetch } = useGetAllManOnlyHeader();
  const { generateCSV } = useGenerateCSVManSkill();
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
        {t('add')} {t('man_skill')} {t('new')}
      </button>
      <ModalMan
        modal={modalForm}
        modalEdit={modalEdit}
        setModal={handleSetModal}
        setModalEdit={handleSetModalEdit}
        refetch={refetch}
      />
      <div className='relative flex h-full flex-col gap-5'>
        <ManTable
          data={listMan}
          isLoading={isLoading}
          refetch={refetch}
          exportCSV={generateCSV}
        />
      </div>
    </div>
  );
};

export default ComponentsMan;
