/* eslint-disable @typescript-eslint/no-explicit-any */
import axios from 'axios';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import Swal from 'sweetalert2';

import { useApproveTransferRequest } from '@/hooks/hrm/transfer_request/useApproveTransferRequest';
import { useRejectTransferRequest } from '@/hooks/hrm/transfer_request/useRejectTransferRequest';

import { TransferRequestProperty } from '@/helpers/utils/hrm/transfer_request';

interface TransferRequestDetailProps {
  data: TransferRequestProperty | undefined;
}

const TransferRequestDetail = ({ data }: TransferRequestDetailProps) => {
  const router = useRouter();
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectInput, setShowRejectInput] = useState(false);

  const { mutateAsync: approveTransfer, isPending: isApproving } =
    useApproveTransferRequest();
  const { mutateAsync: rejectTransfer, isPending: isRejecting } =
    useRejectTransferRequest();

  // TODO: Get current user ID from authentication context/store
  const currentUserId = 1;

  const handleApprove = async () => {
    if (!data?.pkid) return;

    Swal.fire({
      title: 'Konfirmasi Persetujuan',
      text: 'Apakah Anda yakin ingin menyetujui permintaan transfer ini?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Ya, Setujui',
      cancelButtonText: 'Batal',
    }).then(async result => {
      if (result.isConfirmed) {
        try {
          await approveTransfer({
            pkid: data.pkid,
            approver_pkid: currentUserId,
          });
          Swal.fire({
            title: 'Disetujui!',
            text: 'Permintaan transfer telah disetujui.',
            icon: 'success',
          }).then(() => {
            router.push('/hrm/recruitment/transfer_request');
          });
        } catch (error) {
          if (axios.isAxiosError(error)) {
            Swal.fire('Error!', error?.response?.data?.message, 'error');
          } else {
            Swal.fire(
              'Error!',
              'Terjadi kesalahan yang tidak terduga',
              'error',
            );
          }
        }
      }
    });
  };

  const handleReject = async () => {
    if (!data?.pkid) return;

    if (!rejectionReason.trim()) {
      Swal.fire('Perhatian!', 'Mohon isi alasan penolakan', 'warning');
      return;
    }

    Swal.fire({
      title: 'Konfirmasi Penolakan',
      text: 'Apakah Anda yakin ingin menolak permintaan transfer ini?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Ya, Tolak',
      cancelButtonText: 'Batal',
    }).then(async result => {
      if (result.isConfirmed) {
        try {
          await rejectTransfer({
            pkid: data.pkid!,
            approver_pkid: currentUserId,
            rejection_reason: rejectionReason,
          });
          Swal.fire({
            title: 'Ditolak!',
            text: 'Permintaan transfer telah ditolak.',
            icon: 'success',
          }).then(() => {
            router.push('/hrm/recruitment/transfer_request');
          });
        } catch (error) {
          if (axios.isAxiosError(error)) {
            Swal.fire('Error!', error?.response?.data?.message, 'error');
          } else {
            Swal.fire(
              'Error!',
              'Terjadi kesalahan yang tidak terduga',
              'error',
            );
          }
        }
      }
    });
  };

  if (!data) return null;

  const isPending = data.approval_status === 'PENDING';
  const dataWithNames = data as any;

  return (
    <div className='panel border-white-light h-full gap-5 space-y-5 px-5'>
      <div className='space-y-5 pt-5'>
        {/* Status Badge */}
        <div className='flex items-center justify-between rounded-lg bg-gray-50 p-4 dark:bg-gray-800'>
          <h3 className='text-xl font-bold'>Status Transfer</h3>
          <span
            className={`rounded px-4 py-2 text-sm font-semibold ${
              data.approval_status === 'PENDING'
                ? 'bg-yellow-100 text-yellow-800'
                : data.approval_status === 'APPROVED'
                  ? 'bg-green-100 text-green-800'
                  : 'bg-red-100 text-red-800'
            }`}
          >
            {data.approval_status}
          </span>
        </div>

        {/* Transfer Request Code */}
        <div>
          <label className='font-semibold'>Kode Transfer Request</label>
          <input className='form-input' value={data.code || ''} disabled />
        </div>

        {/* Employee Information */}
        <div className='rounded-lg border border-gray-200 p-4 dark:border-gray-700'>
          <h4 className='mb-3 font-semibold text-lg'>Informasi Karyawan</h4>
          <div className='space-y-3'>
            <div>
              <label className='text-sm font-semibold text-gray-600 dark:text-gray-400'>
                Nama Karyawan
              </label>
              <input
                className='form-input'
                value={dataWithNames.employee_name || data.employee_pkid || ''}
                disabled
              />
            </div>
            <div>
              <label className='text-sm font-semibold text-gray-600 dark:text-gray-400'>
                Jenis Transfer
              </label>
              <input className='form-input' value={data.type || ''} disabled />
            </div>
          </div>
        </div>

        {/* Transfer Details */}
        <div className='rounded-lg border border-gray-200 p-4 dark:border-gray-700'>
          <h4 className='mb-3 font-semibold text-lg'>Detail Transfer</h4>
          <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
            {/* Department */}
            <div>
              <label className='text-sm font-semibold text-gray-600 dark:text-gray-400'>
                Departemen Lama
              </label>
              <input
                className='form-input'
                value={
                  dataWithNames.old_department_name ||
                  data.old_department_pkid ||
                  '-'
                }
                disabled
              />
            </div>
            <div>
              <label className='text-sm font-semibold text-gray-600 dark:text-gray-400'>
                Departemen Baru
              </label>
              <input
                className='form-input'
                value={
                  dataWithNames.new_department_name ||
                  data.new_department_pkid ||
                  '-'
                }
                disabled
              />
            </div>

            {/* Position */}
            <div>
              <label className='text-sm font-semibold text-gray-600 dark:text-gray-400'>
                Posisi Lama
              </label>
              <input
                className='form-input'
                value={
                  dataWithNames.old_position_name ||
                  data.old_position_pkid ||
                  '-'
                }
                disabled
              />
            </div>
            <div>
              <label className='text-sm font-semibold text-gray-600 dark:text-gray-400'>
                Posisi Baru
              </label>
              <input
                className='form-input'
                value={
                  dataWithNames.new_position_name ||
                  data.new_position_pkid ||
                  '-'
                }
                disabled
              />
            </div>

            {/* Salary Grade */}
            <div>
              <label className='text-sm font-semibold text-gray-600 dark:text-gray-400'>
                Grade Gaji Lama
              </label>
              <input
                className='form-input'
                value={
                  dataWithNames.old_salaryGrade_name
                    ? `${dataWithNames.old_salaryGrade_name}${
                        dataWithNames.old_salaryGrade_min_salary
                          ? ` (Rp ${Number(
                              dataWithNames.old_salaryGrade_min_salary,
                            ).toLocaleString('id-ID')})`
                          : ''
                      }`
                    : data.old_salaryGrade_pkid || '-'
                }
                disabled
              />
            </div>
            <div>
              <label className='text-sm font-semibold text-gray-600 dark:text-gray-400'>
                Grade Gaji Baru
              </label>
              <input
                className='form-input'
                value={
                  dataWithNames.new_salaryGrade_name
                    ? `${dataWithNames.new_salaryGrade_name}${
                        dataWithNames.new_salaryGrade_min_salary
                          ? ` (Rp ${Number(
                              dataWithNames.new_salaryGrade_min_salary,
                            ).toLocaleString('id-ID')})`
                          : ''
                      }`
                    : data.new_salaryGrade_pkid || '-'
                }
                disabled
              />
            </div>
          </div>
        </div>

        {/* Transfer Date */}
        <div>
          <label className='font-semibold'>Tanggal Transfer</label>
          <input
            className='form-input'
            value={
              data.transfer_date
                ? new Date(data.transfer_date).toLocaleDateString('id-ID', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })
                : ''
            }
            disabled
          />
        </div>

        {/* Reason */}
        {data.reason && (
          <div>
            <label className='font-semibold'>Alasan Transfer</label>
            <textarea
              className='form-input min-h-[100px]'
              value={data.reason || ''}
              disabled
            />
          </div>
        )}

        {/* Rejection Input (only show when rejecting) */}
        {showRejectInput && isPending && (
          <div>
            <label className='mb-2 block font-semibold text-gray-700 dark:text-gray-300'>
              Alasan Penolakan <span className='text-red-500'>*</span>
            </label>
            <textarea
              value={rejectionReason}
              onChange={e => setRejectionReason(e.target.value)}
              className='form-textarea w-full'
              rows={4}
              placeholder='Masukkan alasan penolakan...'
            />
          </div>
        )}

        {/* Action Buttons */}
        {isPending && (
          <div className='flex items-center justify-end gap-3 border-t border-gray-200 pt-5 dark:border-gray-700'>
            {!showRejectInput ? (
              <>
                <button
                  type='button'
                  className='btn btn-outline-danger'
                  onClick={() => setShowRejectInput(true)}
                  disabled={isApproving || isRejecting}
                >
                  <svg
                    xmlns='http://www.w3.org/2000/svg'
                    width='20'
                    height='20'
                    viewBox='0 0 24 24'
                    fill='none'
                    stroke='currentColor'
                    strokeWidth='2'
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    className='mr-2'
                  >
                    <circle cx='12' cy='12' r='10'></circle>
                    <line x1='15' y1='9' x2='9' y2='15'></line>
                    <line x1='9' y1='9' x2='15' y2='15'></line>
                  </svg>
                  Tolak Transfer
                </button>
                <button
                  type='button'
                  className='btn btn-primary'
                  onClick={handleApprove}
                  disabled={isApproving || isRejecting}
                >
                  {isApproving ? (
                    <span className='inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-l-transparent'></span>
                  ) : (
                    <svg
                      xmlns='http://www.w3.org/2000/svg'
                      width='20'
                      height='20'
                      viewBox='0 0 24 24'
                      fill='none'
                      stroke='currentColor'
                      strokeWidth='2'
                      strokeLinecap='round'
                      strokeLinejoin='round'
                      className='mr-2'
                    >
                      <polyline points='20 6 9 17 4 12'></polyline>
                    </svg>
                  )}
                  {isApproving ? 'Memproses...' : 'Setujui Transfer'}
                </button>
              </>
            ) : (
              <>
                <button
                  type='button'
                  className='btn btn-outline-secondary'
                  onClick={() => {
                    setShowRejectInput(false);
                    setRejectionReason('');
                  }}
                  disabled={isRejecting}
                >
                  Batal
                </button>
                <button
                  type='button'
                  className='btn btn-danger'
                  onClick={handleReject}
                  disabled={
                    !rejectionReason.trim() || isApproving || isRejecting
                  }
                >
                  {isRejecting ? (
                    <span className='inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-l-transparent'></span>
                  ) : (
                    <svg
                      xmlns='http://www.w3.org/2000/svg'
                      width='20'
                      height='20'
                      viewBox='0 0 24 24'
                      fill='none'
                      stroke='currentColor'
                      strokeWidth='2'
                      strokeLinecap='round'
                      strokeLinejoin='round'
                      className='mr-2'
                    >
                      <circle cx='12' cy='12' r='10'></circle>
                      <line x1='15' y1='9' x2='9' y2='15'></line>
                      <line x1='9' y1='9' x2='15' y2='15'></line>
                    </svg>
                  )}
                  {isRejecting ? 'Memproses...' : 'Konfirmasi Penolakan'}
                </button>
              </>
            )}
          </div>
        )}

        {/* Read-only message for completed/rejected transfers */}
        {!isPending && (
          <div className='rounded-lg bg-gray-50 p-4 text-center dark:bg-gray-800'>
            <p className='text-gray-600 dark:text-gray-400'>
              Transfer request ini sudah{' '}
              <span className='font-semibold'>
                {data.approval_status === 'APPROVED' ? 'disetujui' : 'ditolak'}
              </span>
              . Tidak dapat diubah lagi.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TransferRequestDetail;
