'use client';

import React from 'react';
import { useDispatch } from 'react-redux';

import { useGetAllPerformance } from '@/hooks/hrm/performance/useGetAllPerformance';

import PerformanceTable from '@/components/apps/hrm/recruitment/performance/_components/performance-table';

// import ModalPerformance from '@/components/apps/hrm/recruitment/performance/_components/modal-performance'; // Uncomment when available
import { setModalForm } from '@/store/themeConfigSlice';

const ComponentPerformance = () => {
  const dispatch = useDispatch();
  // const modalForm = useSelector(
  //   (state: IRootState) => state.themeConfig.modalForm,
  // );
  const { data: listPerformance, isLoading, refetch } = useGetAllPerformance();
  // const handleSetModal = (isOpen: boolean) => {
  //   dispatch(setModalForm(isOpen));
  // };

  // For edit modal (future-proofing, like employee)
  // const [modalEdit, setModalEdit] = React.useState(false);
  // const [selectedPerformance, setSelectedPerformance] = React.useState(null);

  // For edit: const handleEditPerformance = (performance: any) => { setSelectedPerformance(performance); setModalEdit(true); };

  return (
    <div className='space-y-5'>
      <button
        type='button'
        className='btn btn-primary'
        onClick={() => dispatch(setModalForm(true))}
      >
        Add New Performance
      </button>
      {/* <ModalPerformance
        modal={modalForm}
        setModal={handleSetModal}
        refetch={refetch}
      /> */}
      {/* <ModalEditPerformance
        modal={modalEdit}
        setModal={setModalEdit}
        refetch={refetch}
        performanceData={selectedPerformance}
      /> */}
      <div className='relative flex h-full flex-col gap-5'>
        <PerformanceTable
          data={listPerformance?.data}
          isLoading={isLoading}
          refetch={refetch}
        />
      </div>
    </div>
  );
};

export default ComponentPerformance;
