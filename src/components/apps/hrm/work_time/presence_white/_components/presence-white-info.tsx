/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Select from 'react-select';

import { useGetAllEmployeeWhite } from '@/hooks/hrm/employee/useGetAllEmployee';
import { useGetMonthlyAttendanceSummary } from '@/hooks/hrm/presence_white/useGetMonthlyAttendanceSummary';

import ModalPresenceWhite from '@/components/apps/hrm/work_time/presence_white/_components/modal-presence-white';

import { IRootState } from '@/store';
import { setModalEdit, setModalForm } from '@/store/themeConfigSlice';

import { AttendanceSummaryResponse } from '@/helpers/utils/hrm/presence_white';

interface Option {
  value: number;
  label: string;
}

const months: Option[] = [
  { value: 1, label: 'Januari' },
  { value: 2, label: 'Februari' },
  { value: 3, label: 'Maret' },
  { value: 4, label: 'April' },
  { value: 5, label: 'Mei' },
  { value: 6, label: 'Juni' },
  { value: 7, label: 'Juli' },
  { value: 8, label: 'Agustus' },
  { value: 9, label: 'September' },
  { value: 10, label: 'Oktober' },
  { value: 11, label: 'November' },
  { value: 12, label: 'Desember' },
];

const currentYear = new Date().getFullYear();
const years = Array.from({ length: currentYear - 2022 }, (_, i) => ({
  value: 2023 + i,
  label: `${2023 + i}`,
}));

const PresenceWhiteInfo = () => {
  const dispatch = useDispatch();

  const { data: employeeData, isLoading } = useGetAllEmployeeWhite();

  const modalForm = useSelector(
    (state: IRootState) => state.themeConfig.modalForm,
  );
  const modalEdit = useSelector(
    (state: IRootState) => state.themeConfig.modalEdit,
  );
  const pkid = useSelector((state: IRootState) => state.themeConfig.pkid);
  const [selectedEmployee, setSelectedEmployee] = useState<number | null>(null);
  const [selectedMonth, setSelectedMonth] = useState<number>(
    new Date().getMonth() + 1,
  );
  const [selectedYear, setSelectedYear] = useState<number>(
    new Date().getFullYear(),
  );

  // Use the new attendance summary hook - only fetch when employee is selected
  const {
    data: attendanceSummary,
    isLoading: isSummaryLoading,
    refetch,
  } = useGetMonthlyAttendanceSummary({
    employeeId: selectedEmployee ?? 0,
    month: selectedMonth,
    year: selectedYear,
  });

  const summary: AttendanceSummaryResponse | null = useMemo(() => {
    // Only return summary if an employee is actually selected
    if (!selectedEmployee) return null;
    return attendanceSummary?.data || null;
  }, [attendanceSummary, selectedEmployee]);

  const employeeOptions =
    employeeData?.data.map((employee: { pkid: number; fullname: string }) => ({
      value: employee.pkid,
      label: employee.fullname,
    })) || [];

  const handleSelectChange = (
    value: Option | null,
    field: 'employee' | 'month' | 'year',
  ) => {
    if (field === 'employee') {
      setSelectedEmployee(value?.value || null);
    } else if (field === 'month') {
      setSelectedMonth(value?.value || new Date().getMonth() + 1);
    } else if (field === 'year') {
      setSelectedYear(value?.value || new Date().getFullYear());
    }
  };

  const handleSetModal = (isOpen: boolean) => {
    dispatch(setModalForm(isOpen));
  };
  const handleSetModalEdit = (isOpen: boolean) => {
    dispatch(setModalEdit(isOpen));
  };

  return (
    <>
      {(isLoading || isSummaryLoading) && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50'>
          <div role='status'>
            <svg
              aria-hidden='true'
              className='h-8 w-8 animate-spin fill-blue-600 text-gray-200 dark:text-gray-600'
              viewBox='0 0 100 101'
              fill='none'
              xmlns='http://www.w3.org/2000/svg'
            >
              <path
                d='M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z'
                fill='currentColor'
              />
              <path
                d='M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z'
                fill='currentFill'
              />
            </svg>
            <span className='sr-only'>Loading...</span>
          </div>
        </div>
      )}
      <div className='mx-auto p-6'>
        <h2 className='mb-4 text-2xl font-bold'>
          Presensi Karyawan Kerah Putih
        </h2>
        <div className='flex w-full space-x-4'>
          <div className='mb-4 w-[33.33%]'>
            <label className='mb-1 block'>Karyawan</label>
            <Select
              value={
                selectedEmployee
                  ? {
                      value: selectedEmployee,
                      label:
                        employeeData?.data.find(
                          (item: { pkid: number }) =>
                            item.pkid === selectedEmployee,
                        )?.fullname ?? '',
                    }
                  : null
              }
              placeholder='Pilih karyawan'
              onChange={selectedOption =>
                handleSelectChange(selectedOption, 'employee')
              }
              options={employeeOptions}
              isLoading={isLoading}
              className='w-full'
            />
          </div>
          <div className='mb-4 w-[33.33%]'>
            <label className='mb-1 block'>Bulan</label>
            <Select
              value={
                selectedMonth
                  ? {
                      value: selectedMonth,
                      label:
                        months?.find(
                          (item: { value: number }) =>
                            item.value === selectedMonth,
                        )?.label ?? '',
                    }
                  : null
              }
              onChange={selectedOption =>
                handleSelectChange(selectedOption, 'month')
              }
              options={months}
              className='w-full'
            />
          </div>
          <div className='mb-4 w-[33.33%]'>
            <label className='mb-1 block'>Tahun</label>
            <Select
              value={
                selectedYear
                  ? {
                      value: selectedYear,
                      label:
                        years?.find(
                          (item: { value: number }) =>
                            item.value === selectedYear,
                        )?.label ?? '',
                    }
                  : null
              }
              onChange={selectedOption =>
                handleSelectChange(selectedOption, 'year')
              }
              options={years}
              className='w-full'
            />
          </div>
        </div>{' '}
        {!selectedEmployee && (
          <div className='mb-5 rounded bg-white p-4 shadow-lg'>
            <div className='text-center text-gray-600'>
              <p className='text-lg font-semibold'>
                Pilih Karyawan untuk Melihat Data
              </p>
              <p className='mt-2'>
                Silakan pilih karyawan, bulan, dan tahun untuk melihat rekap
                presensi.
              </p>
            </div>
          </div>
        )}
        {selectedEmployee && !summary && !isSummaryLoading && (
          <div className='mb-5 rounded bg-white p-4 shadow-lg'>
            <div className='text-center text-gray-600'>
              <p className='text-lg font-semibold'>Tidak Ada Data</p>
              <p className='mt-2'>
                Tidak ada data presensi untuk karyawan, bulan, dan tahun yang
                dipilih.
              </p>
            </div>
          </div>
        )}
        {selectedEmployee && summary && (
          <>
            <div className='mb-5 rounded bg-white p-4 shadow-lg'>
              <label className='mb-2.5 block text-lg font-bold'>
                Rekap Total Presensi Per Bulan
              </label>
              <div className='space-y-1'>
                <div>Total Hari Kerja: {summary.total_working_days} hari</div>
                <div>Total Hadir: {summary.total_present} hari</div>
                <div>Total Cuti: {summary.total_leave} hari</div>
                <div>Total Tidak Hadir: {summary.total_absent} hari</div>
                <div>Total Terlambat: {summary.total_late} kali</div>
                <div>Total Hari Lembur: {summary.total_overtime_days} hari</div>
              </div>

              {summary.breakdown && (
                <div className='mt-4'>
                  <div className='mb-2 font-semibold'>
                    Rincian Status Kehadiran:
                  </div>
                  <div className='space-y-1 pl-4'>
                    {Object.entries(summary.breakdown.presence_by_status).map(
                      ([status, count]) => (
                        <div key={status}>
                          {status}: {count}
                        </div>
                      ),
                    )}
                  </div>

                  {Object.keys(summary.breakdown.leave_by_type).length > 0 && (
                    <>
                      <div className='mb-2 mt-3 font-semibold'>
                        Rincian Jenis Cuti:
                      </div>
                      <div className='space-y-1 pl-4'>
                        {Object.entries(summary.breakdown.leave_by_type).map(
                          ([type, count]) => (
                            <div key={type}>
                              {type}: {count} hari
                            </div>
                          ),
                        )}
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>

            <div>
              {employeeData?.headers['can_create'] === 'true' && (
                <button
                  className='btn btn-primary'
                  onClick={() => dispatch(setModalForm(true))}
                >
                  Buat Presensi Baru
                </button>
              )}
            </div>

            <ModalPresenceWhite
              modal={modalForm}
              modalEdit={modalEdit}
              pkid={typeof pkid === 'string' ? Number(pkid) : pkid}
              setModal={handleSetModal}
              setModalEdit={handleSetModalEdit}
              refetch={refetch}
              refetchCount={refetch}
            />

            {summary.details &&
              summary.details.presences &&
              summary.details.presences.length > 0 && (
                <div className='mt-6 grid grid-cols-3 gap-4'>
                  {summary.details.presences.map((item: any, index: number) => (
                    <div
                      key={index}
                      className='flex-col rounded bg-white p-4 shadow-lg'
                    >
                      <label className='block text-lg font-bold'>
                        Presensi Ke-{index + 1}
                      </label>
                      <div className='space-y-1'>
                        <div className='font-bold'>
                          {item.is_holiday
                            ? `Hari Libur${
                                item.holiday_type
                                  ? ` (${item.holiday_type})`
                                  : ''
                              }`
                            : ''}
                        </div>
                        <div>Status: {item.status}</div>
                        <div>
                          Tanggal:{' '}
                          {new Date(item.presence_date).toLocaleDateString(
                            'id-ID',
                          )}
                        </div>
                        <div>
                          Check In:{' '}
                          {item.actual_in
                            ? new Date(item.actual_in).toLocaleTimeString(
                                'id-ID',
                              )
                            : '-'}
                        </div>
                        <div>
                          Check Out:{' '}
                          {item.actual_out
                            ? new Date(item.actual_out).toLocaleTimeString(
                                'id-ID',
                              )
                            : '-'}
                        </div>
                        {item.late_duration > 0 && (
                          <div className='text-red-600'>
                            Terlambat: {item.late_duration} menit
                          </div>
                        )}
                        {item.overtime_duration > 0 && (
                          <div className='text-blue-600'>
                            Lembur: {item.overtime_duration} menit
                          </div>
                        )}
                        {item.notes && <div>Catatan: {item.notes}</div>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
          </>
        )}
      </div>
    </>
  );
};

export default PresenceWhiteInfo;
