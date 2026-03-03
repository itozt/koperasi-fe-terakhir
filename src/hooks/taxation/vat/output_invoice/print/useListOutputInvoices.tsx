import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { OutputInvoice, OutputInvoiceListResponse } from './types';

export const useListOutputInvoices = (params?: Record<string, unknown>) => {
  return useQuery<OutputInvoiceListResponse, Error>({
    queryKey: ['output-invoice-list', params ?? {}],
    queryFn: async () => {
      const defaultParams = {
        includeRelation:
          'relatedSalesInvoice,relatedSalesDownPaymentInvoice,upload_status',
      } as Record<string, unknown>;
      const merged = { ...(params ?? {}), ...defaultParams } as Record<
        string,
        unknown
      >;
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        'tax/output-tax-invoice',
        { params: merged },
      );

      const inner = (data && (data.data ?? data)) as
        | Record<string, unknown>
        | undefined;

      const itemsRaw: unknown[] = Array.isArray(inner)
        ? (inner as unknown[])
        : Array.isArray(inner?.items)
          ? (inner?.items as unknown[])
          : Array.isArray(inner?.data)
            ? (inner?.data as unknown[])
            : [];

      const items: OutputInvoice[] = itemsRaw.map((r: unknown) => {
        const row = r as Record<string, unknown>;

        // prefer upload_status from backend, fall back to status_id if present
        const rawStatus = row.upload_status ?? row.status_id ?? undefined;
        const status = rawStatus === 'QUEUED' ? 'ENQUEUED' : rawStatus;

        // related payloads may contain totals / customer info
        const relInvoice =
          (row['relatedSalesInvoice'] as Record<string, unknown> | undefined)
            ?.data ?? null;
        const relDownPayment =
          (
            row['relatedSalesDownPaymentInvoice'] as
              | Record<string, unknown>
              | undefined
          )?.data ?? null;
        const rel = relInvoice ?? relDownPayment ?? null;

        // helper to parse numeric strings safely
        const num = (v: unknown) => {
          if (v === null || v === undefined) return 0;
          if (typeof v === 'number') return v;
          const s = String(v);
          const n = parseFloat(s.replace(/[,']/g, ''));
          return Number.isFinite(n) ? n : 0;
        };

        // attempt to extract totals: prefer related-data fields, then preview_payload XML
        const relRec = rel as Record<string, unknown> | null;
        let dpp = relRec
          ? num(relRec['sub_total'] ?? relRec['dpp'] ?? relRec['subtotal'])
          : 0;
        let vat = relRec ? num(relRec['tax'] ?? relRec['vat']) : 0;
        let grand = relRec
          ? num(relRec['total'] ?? relRec['grand_total'] ?? relRec['amount'])
          : 0;

        if ((!dpp || !grand) && typeof row.preview_payload === 'string') {
          const payload = row.preview_payload as string;
          const mDpp = payload.match(/<DPP>([^<]+)<\/DPP>/i);
          const mVat = payload.match(/<VAT>([^<]+)<\/VAT>/i);
          const mGrand = payload.match(/<GrandTotal>([^<]+)<\/GrandTotal>/i);
          if (mDpp) dpp = num(mDpp[1]);
          if (mVat) vat = num(mVat[1]);
          if (mGrand) grand = num(mGrand[1]);
        }

        const asStr = (v: unknown) =>
          v === null || v === undefined ? '' : String(v);
        const safeGet = (
          obj: Record<string, unknown> | null,
          ...keys: string[]
        ): unknown => {
          let cur: unknown = obj;
          for (const k of keys) {
            if (cur === null || cur === undefined) return undefined;
            if (typeof cur !== 'object') return undefined;
            cur = (cur as Record<string, unknown>)[k];
          }
          return cur;
        };

        const customer_name = asStr(
          safeGet(relRec, 'salesOrder', 'customer', 'name') ??
            safeGet(relRec, 'customer', 'name') ??
            row['customer_name'],
        );

        const invoice_date =
          asStr(row['invoice_date']) || asStr(safeGet(relRec, 'invoice_date'));

        const mapped: OutputInvoice = {
          id: String(row['id']),
          invoice_number:
            asStr(row['invoice_number']) || String(row['id'] ?? ''),
          invoice_date: invoice_date,
          customer_name: String(customer_name ?? ''),
          dpp_total: dpp,
          vat_total: vat,
          grand_total: grand,
          serial_number: (row['serial_number'] as string) ?? null,
          status_id: status as unknown as string,
          xml_status: (row['xml_status'] as unknown as string) ?? null,
          generated_at:
            asStr(row['xml_generated_at']) ||
            asStr(row['generated_at']) ||
            null,
          // payloads: keep canonical preview and fallbacks for request/response
          preview_payload: (row['preview_payload'] as string) ?? null,
          response_payload:
            row['response_payload'] ??
            (row['preview_payload'] as string) ??
            null,
          request_payload: row['request_payload'] ?? null,
          // try to populate lines from nested related data when available
          lines: (() => {
            const sod =
              safeGet(relRec, 'salesOrder', 'salesOrderDetails') ??
              safeGet(relRec, 'salesOrderDetails') ??
              safeGet(relRec, 'details') ??
              null;
            if (!Array.isArray(sod)) return undefined;
            return (sod as unknown[]).map(itRaw => {
              const it = itRaw as Record<string, unknown>;
              return {
                // description: prefer direct description, then nested item.name
                description: asStr(
                  it['description'] ??
                    safeGet(it, 'item', 'name') ??
                    it['item_description'] ??
                    it['name'] ??
                    '',
                ),
                // quantity may be a string like "5000.0000"
                qty: num(
                  it['quantity'] ?? it['qty'] ?? it['quantity_total'] ?? 0,
                ),
                // unit price field in schema: price_per_item
                unit_price: num(
                  it['price_per_item'] ??
                    it['pricePerItem'] ??
                    it['unit_price'] ??
                    it['price'] ??
                    0,
                ),
                // total price for the line
                dpp: num(
                  it['total_price'] ??
                    it['totalPrice'] ??
                    it['total'] ??
                    it['amount'] ??
                    0,
                ),
                vat: num(it['vat_total'] ?? it['vat'] ?? 0),
              };
            });
          })(),
        };

        return mapped;
      });

      const total =
        typeof inner?.total === 'number' ? (inner?.total as number) : undefined;
      const page =
        typeof inner?.page === 'number' ? (inner?.page as number) : undefined;
      const limit =
        typeof inner?.limit === 'number' ? (inner?.limit as number) : undefined;

      return { items, total, page, limit } as OutputInvoiceListResponse;
    },
  });
};

export default useListOutputInvoices;
