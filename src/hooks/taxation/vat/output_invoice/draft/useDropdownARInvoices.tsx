import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export type ARInvoiceSourceType = 'SALES_INVOICE' | 'SALES_DOWNPAYMENT';

export interface ARInvoiceDropdownItem {
  id: string;
  invoice_number: string;
  invoice_date?: string;
  customer_name?: string;
  currency_code?: string;
  dpp_total?: number | string | null;
  vat_total?: number | string | null;
  grand_total?: number | string | null;
  source_type: ARInvoiceSourceType;
}

export interface UseDropdownARInvoicesParams {
  taxpayer_id?: string;
  branch_id?: string | null;
  size?: number;
  // Optional override for endpoints if needed
  salesInvoicePath?: string; // default: 'ar/salesInvoice/dropdown'
  salesDownPaymentPath?: string; // default: 'ar/salesDownPaymentInvoice/dropdown'
}

type ARRaw = {
  id?: string | number;
  invoice_number?: string;
  invoice_date?: string;
  date?: string;
  customer_name?: string;
  customer?: { name?: string } | null;
  currency_code?: string;
  currency?: string;
  dpp_total?: number | string;
  dpp?: number | string;
  vat_total?: number | string;
  vat?: number | string;
  grand_total?: number | string;
  total?: number | string;
} & Record<string, unknown>;

type Wrapped<T> = { data: T } | { data: { data: T } } | T;

function isArray<T>(v: unknown): v is T[] {
  return Array.isArray(v);
}

function hasDataArray<T>(v: unknown): v is { data: T[] } {
  return (
    typeof v === 'object' &&
    v !== null &&
    'data' in (v as Record<string, unknown>) &&
    Array.isArray((v as { data: unknown }).data as unknown[])
  );
}

function unwrapArray<T>(resp: Wrapped<T[]>): T[] {
  if (isArray<T>(resp)) return resp as T[];
  if (hasDataArray<T>(resp)) return (resp as { data: T[] }).data;
  const inner = (resp as { data?: unknown }).data;
  if (hasDataArray<T>(inner)) return (inner as { data: T[] }).data;
  return [];
}

export function useDropdownARInvoices(params?: UseDropdownARInvoicesParams) {
  const {
    taxpayer_id,
    branch_id,
    size = 50,
    salesInvoicePath = 'salesInvoice/dropdown',
    salesDownPaymentPath = 'salesDownPaymentInvoice/dropdown',
  } = params || {};

  const queryParams = {
    ...(taxpayer_id ? { taxpayer_id } : {}),
    ...(branch_id ? { branch_id } : {}),
    size,
  } as Record<string, unknown>;

  return useQuery<{ items: ARInvoiceDropdownItem[] }, unknown>({
    queryKey: [
      'arInvoiceDropdown',
      queryParams,
      salesInvoicePath,
      salesDownPaymentPath,
    ],
    queryFn: async () => {
      const client = AxiosService.AxiosServiceAccountReceivable;

      const [siResp, sdpResp] = await Promise.allSettled([
        client.get<Wrapped<ARRaw[]>>(salesInvoicePath, { params: queryParams }),
        client.get<Wrapped<ARRaw[]>>(salesDownPaymentPath, {
          params: queryParams,
        }),
      ]);

      const siData: ARRaw[] =
        siResp.status === 'fulfilled'
          ? unwrapArray<ARRaw>(siResp.value.data)
          : [];
      const sdpData: ARRaw[] =
        sdpResp.status === 'fulfilled'
          ? unwrapArray<ARRaw>(sdpResp.value.data)
          : [];

      const mapItem = (
        it: Record<string, unknown>,
        source_type: ARInvoiceSourceType,
      ): ARInvoiceDropdownItem => ({
        id: String(
          (it.id as string | number | undefined) ??
            (it.invoice_number as string | undefined) ??
            '',
        ),
        invoice_number: String((it.invoice_number as string | undefined) ?? ''),
        invoice_date:
          (it.invoice_date as string | undefined) ??
          (it.date as string | undefined) ??
          undefined,
        customer_name:
          (it.customer_name as string | undefined) ??
          (it.customer as { name?: string } | undefined)?.name ??
          undefined,
        currency_code:
          (it.currency_code as string | undefined) ??
          (it.currency as string | undefined) ??
          undefined,
        dpp_total:
          (it.dpp_total as number | string | undefined) ??
          (it.dpp as number | string | undefined) ??
          undefined,
        vat_total:
          (it.vat_total as number | string | undefined) ??
          (it.vat as number | string | undefined) ??
          undefined,
        grand_total:
          (it.grand_total as number | string | undefined) ??
          (it.total as number | string | undefined) ??
          undefined,
        source_type,
      });

      const items: ARInvoiceDropdownItem[] = [
        ...siData.map(x =>
          mapItem(x as Record<string, unknown>, 'SALES_INVOICE'),
        ),
        ...sdpData.map(x =>
          mapItem(x as Record<string, unknown>, 'SALES_DOWNPAYMENT'),
        ),
      ]
        // De-duplicate by invoice_number if present, else by id
        .reduce<ARInvoiceDropdownItem[]>((acc, cur) => {
          const key = cur.invoice_number || cur.id;
          if (!key) return acc;
          if (!acc.find(a => (a.invoice_number || a.id) === key)) acc.push(cur);
          return acc;
        }, [])
        // Sort by date desc then invoice_number asc
        .sort((a, b) => {
          const da = a.invoice_date || '';
          const db = b.invoice_date || '';
          if (da !== db) return db.localeCompare(da);
          return a.invoice_number.localeCompare(b.invoice_number);
        });

      return { items };
    },
  });
}

export default useDropdownARInvoices;
