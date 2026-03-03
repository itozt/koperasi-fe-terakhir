'use client';
import React from 'react';

import type { SerialRange } from '@/hooks/taxation/vat/output_invoice/serial_ranges/types';
import { useGetSerialRangeDetail } from '@/hooks/taxation/vat/output_invoice/serial_ranges/useGetSerialRequestRangeDetail';

import DetailInvoiceSerialRange from './_components/detail-page-vat-serial-ranges';

interface IInvoiceSerialRangeDetailProps {
  id: string;
}

const ComponentInvoiceSerialRangeDetail = ({
  id,
}: IInvoiceSerialRangeDetailProps) => {
  const { data, isLoading, isError } = useGetSerialRangeDetail(id);
  const detail: SerialRange | null = data?.data ?? null;

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <div className='rounded-xl border border-slate-200 bg-white p-6 text-slate-600'>
            Loading...
          </div>
        ) : isError ? (
          <div className='rounded-xl border border-slate-200 bg-white p-6 text-slate-600'>
            Gagal memuat data.
          </div>
        ) : !detail ? (
          <div className='rounded-xl border border-slate-200 bg-white p-6 text-slate-600'>
            Data tidak ditemukan.
          </div>
        ) : (
          <DetailInvoiceSerialRange data={detail} />
        )}
      </div>
    </div>
  );
};

export default ComponentInvoiceSerialRangeDetail;
