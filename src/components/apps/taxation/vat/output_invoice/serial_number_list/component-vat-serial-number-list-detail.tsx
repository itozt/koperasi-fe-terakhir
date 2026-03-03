'use client';

import React from 'react';

import type { InvoiceSerialNumberEntity as ApiInvoiceSerialNumberEntity } from '@/hooks/taxation/vat/output_invoice/serial_number_list/types';
import { useGetInvoiceSerialNumber } from '@/hooks/taxation/vat/output_invoice/serial_number_list/useGetVatSerialNumberList';

import DetailInvoiceSerialNumber from './_components/detail-page-vat-serial-number-list';

/* Selaraskan tipe dengan list component */
type SerialStatus = 'AVAILABLE' | 'RESERVED' | 'USED' | 'VOID';
type TaxpayerLite = { id: string; tax_number: string; company_name: string };
type BranchLite = { id: string; branch_code: string; branch_name: string };
type RangeStatus = 'ACTIVE' | 'EXHAUSTED' | 'REVOKED' | 'PENDING';

export type InvoiceSerialRange = {
  id: string;
  taxpayer_id: string;
  taxpayer?: TaxpayerLite;
  branch_id?: string | null;
  branch?: BranchLite | null;
  start_serial: string;
  end_serial: string;
  effective_from: string;
  effective_to?: string | null;
  status_id: RangeStatus;
  allocated_count?: number;
  used_count?: number;
  notes?: string | null;
  is_deleted?: boolean;
  created_at: string;
  updated_at: string;
};

export type InvoiceSerialNumberEntity = {
  id: string;
  range_id: string;
  range?: InvoiceSerialRange;
  serial_number: string;
  status: SerialStatus;
  reserved_at?: string | null;
  used_at?: string | null;
  invoice_id?: string | null;
  notes?: string | null;
  is_deleted?: boolean;
  created_at: string;
  updated_at: string;
};

interface IInvoiceSerialNumberDetailProps {
  id: string;
}

const ComponentInvoiceSerialNumberDetail = ({
  id,
}: IInvoiceSerialNumberDetailProps) => {
  const detailQuery = useGetInvoiceSerialNumber(id, { includeRelation: true });
  const apiDetail = detailQuery.data?.data as
    | ApiInvoiceSerialNumberEntity
    | undefined;
  const detail = apiDetail
    ? {
        id: apiDetail.id,
        range_id: apiDetail.range_id,
        range: apiDetail.range
          ? {
              id: apiDetail.range.id,
              taxpayer_id: '',
              taxpayer: undefined,
              branch_id: null,
              branch: null,
              start_serial: apiDetail.range.start_serial ?? '',
              end_serial: apiDetail.range.end_serial ?? '',
              effective_from:
                String(apiDetail.created_date ?? '').slice(0, 10) || '',
              effective_to: null,
              status_id: 'ACTIVE',
              allocated_count: undefined,
              used_count: undefined,
              notes: null,
              is_deleted: !!apiDetail.is_deleted,
              created_at: String(apiDetail.created_date ?? ''),
              updated_at: String(apiDetail.updated_date ?? ''),
            }
          : undefined,
        serial_number: apiDetail.serial_number,
        status:
          (apiDetail.status &&
            typeof apiDetail.status === 'object' &&
            (apiDetail.status.code as string)) ||
          (typeof apiDetail.status === 'string' &&
            (apiDetail.status as string)) ||
          ((apiDetail as unknown as Record<string, unknown>)['status_id'] as
            | string
            | undefined) ||
          ((apiDetail as unknown as Record<string, unknown>)['status'] as
            | string
            | undefined) ||
          'AVAILABLE',
        reserved_at: apiDetail.reserved_at ?? null,
        used_at: apiDetail.used_at ?? null,
        invoice_id: apiDetail.invoice_id ?? null,
        notes: apiDetail.notes ?? null,
        is_deleted: apiDetail.is_deleted ?? false,
        created_at: String(apiDetail.created_date ?? new Date().toISOString()),
        updated_at: String(apiDetail.updated_date ?? new Date().toISOString()),
      }
    : null;

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {detailQuery.isLoading ? (
          <div className='rounded-xl border border-slate-200 bg-white p-6 text-slate-600'>
            Loading...
          </div>
        ) : !detail ? (
          <div className='rounded-xl border border-slate-200 bg-white p-6 text-slate-600'>
            Data tidak ditemukan.
          </div>
        ) : (
          <DetailInvoiceSerialNumber
            data={detail as unknown as InvoiceSerialNumberEntity}
          />
        )}
      </div>
    </div>
  );
};

export default ComponentInvoiceSerialNumberDetail;
