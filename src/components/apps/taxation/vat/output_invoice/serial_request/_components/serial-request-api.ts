'use client';
import type { SerialRequest as SerialRequestDTO } from '@/hooks/taxation/vat/output_invoice/serial_request/types';

import AxiosService from '@/services/axiosService';

import type { SerialRequestStatus } from './serial-request-types';
import type { SerialRangeEntity } from './serial-request-types';
import {
  ApproveSerialRequestForm,
  CancelSerialRequestForm,
  CreateSerialRequestForm,
  GenerateSerialsForm,
  MassUpdateDraftPayload,
  RejectSerialRequestForm,
  SerialRequestEntity,
  SubmitSerialRequestForm,
} from './serial-request-types';

// Map backend DTO to UI entity (ranges/history may be absent on list DTOs)
type DtoHistory = {
  status?: string;
  at?: string;
  by?: string;
  note?: string | null;
};
export const toEntity = (
  dto: SerialRequestDTO & {
    ranges?: SerialRangeEntity[];
    // Allow backend detail to return either normalized array or the base union from hooks
    status_history?: DtoHistory[] | SerialRequestDTO['status_history'] | null;
  },
): SerialRequestEntity => {
  // Normalize status history (backend: array or object with data)
  const rawHist: DtoHistory[] = Array.isArray(dto.status_history)
    ? (dto.status_history as DtoHistory[])
    : Array.isArray(
          (dto as unknown as { status_history?: { data?: DtoHistory[] } })
            .status_history?.data,
        )
      ? ((dto as unknown as { status_history?: { data?: DtoHistory[] } })
          .status_history?.data as DtoHistory[])
      : [];
  const toStatus = (s?: string): SerialRequestStatus => {
    const allowed: SerialRequestStatus[] = [
      'DRAFT',
      'SUBMITTED',
      'APPROVED',
      'REJECTED',
      'CANCELLED',
    ];
    return (
      allowed.includes(s as SerialRequestStatus)
        ? (s as SerialRequestStatus)
        : (dto.status as SerialRequestStatus)
    ) as SerialRequestStatus;
  };
  const histData = rawHist.map((h, idx, arr) => {
    const prev = idx > 0 ? arr[idx - 1] : undefined;
    return {
      from: prev?.status ? toStatus(prev.status) : null,
      to: toStatus(h.status || (dto.status as string)),
      by: h.by ?? null,
      at:
        h.at ||
        dto.updated_date ||
        dto.created_date ||
        new Date().toISOString(),
      reason: h.note ?? null,
    };
  });

  // Normalize ranges from possible shapes
  const anyDto = dto as unknown as {
    ranges?:
      | SerialRangeEntity[]
      | {
          data?: SerialRangeEntity[] | { items?: SerialRangeEntity[] };
          items?: SerialRangeEntity[];
          records?: SerialRangeEntity[];
          list?: SerialRangeEntity[];
        }
      | null;
    ranges_data?: SerialRangeEntity[];
  };
  const dtoRanges = anyDto.ranges ?? anyDto.ranges_data ?? null;
  let rangesArr: SerialRangeEntity[] | null = null;
  if (Array.isArray(dtoRanges)) {
    rangesArr = dtoRanges as SerialRangeEntity[];
  } else if (dtoRanges && typeof dtoRanges === 'object') {
    const obj = dtoRanges as {
      data?: SerialRangeEntity[] | { items?: SerialRangeEntity[] };
      items?: SerialRangeEntity[];
      records?: SerialRangeEntity[];
      list?: SerialRangeEntity[];
    };
    if (Array.isArray(obj.items)) rangesArr = obj.items;
    else if (Array.isArray(obj.records)) rangesArr = obj.records;
    else if (Array.isArray(obj.list)) rangesArr = obj.list;
    else if (Array.isArray(obj.data))
      rangesArr = obj.data as SerialRangeEntity[];
    else if (obj.data && typeof obj.data === 'object') {
      const inner = obj.data as { items?: SerialRangeEntity[] };
      if (Array.isArray(inner.items)) rangesArr = inner.items;
    }
  }

  return {
    id: dto.id,
    request_code: dto.request_code,
    request_date: dto.request_date,
    year: Number(dto.year),
    quantity_requested: Number(dto.quantity_requested),
    quantity_approved: dto.quantity_approved ?? null,
    strategy: dto.strategy,
    notes: dto.notes ?? null,
    status: dto.status,
    ranges: rangesArr ? { data: rangesArr } : null,
    status_history: histData.length ? { data: histData } : null,
    created_by: dto.created_by ?? null,
    created_date: dto.created_date ?? new Date().toISOString(),
    updated_by: dto.updated_by ?? null,
    updated_date: dto.updated_date ?? null,
    is_deleted: !!dto.is_deleted,
    deleted_by: dto.deleted_by ?? null,
    deleted_date: dto.deleted_date ?? null,
  };
};

export const api = {
  async create(payload: CreateSerialRequestForm): Promise<SerialRequestEntity> {
    const body = {
      request_code: '',
      request_date: payload.request_date,
      year: payload.year,
      quantity_requested: payload.quantity_requested,
      strategy: payload.strategy,
      status: 'DRAFT',
      notes: payload.notes ?? null,
    };
    const { data } = await AxiosService.AxiosServiceTaxation.post(
      '/tax/serial-request',
      body,
    );
    return toEntity(data.data);
  },

  async bulkCreateFromText(
    text: string,
  ): Promise<{ ok: boolean; items: SerialRequestEntity[]; error?: string }> {
    try {
      const lines = text
        .split(/\r?\n/)
        .map(l => l.trim())
        .filter(l => l && !l.startsWith('#'));
      type CreateRequestDTO = {
        request_code: string;
        request_date: string;
        year: number;
        quantity_requested: number;
        strategy: 'AUTO_GENERATE' | 'EXTERNAL_SYNC';
        status: 'DRAFT';
        notes: string | null;
      };
      const payload = lines
        .map(line => {
          let parts = line.split(',');
          if (parts.length < 3) parts = line.split('\t');
          const [d, y, qtyStr, strategyMaybe, ...noteParts] = parts.map(s =>
            s.trim(),
          );
          if (!d || !y || !qtyStr) return null;
          const qty = Number(qtyStr);
          const year = Number(y);
          return {
            request_code: '',
            request_date: d,
            year,
            quantity_requested: qty,
            strategy:
              strategyMaybe === 'EXTERNAL_SYNC'
                ? 'EXTERNAL_SYNC'
                : 'AUTO_GENERATE',
            status: 'DRAFT',
            notes: (noteParts || []).join(',') || null,
            // prefix removed
          } as CreateRequestDTO;
        })
        .filter((x): x is CreateRequestDTO => x !== null);

      if (payload.length === 0)
        return { ok: false, items: [], error: 'Tidak ada baris valid' };

      const { data } = await AxiosService.AxiosServiceTaxation.post(
        '/tax/serial-request/bulk/create',
        payload,
      );
      const result = data?.data as {
        successful: { index: number; id: string }[];
        failed: { index: number; error: string }[];
        totalProcessed: number;
      };

      // Fetch detail for successful items to build entities
      const items: SerialRequestEntity[] = [];
      for (const s of result.successful) {
        const det = await AxiosService.AxiosServiceTaxation.get(
          `/tax/serial-request/${s.id}`,
        );
        items.push(toEntity(det.data?.data));
      }
      return { ok: true, items };
    } catch (e: unknown) {
      const err = e as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      return {
        ok: false,
        items: [],
        error:
          err?.response?.data?.message || err?.message || 'Gagal bulk create',
      };
    }
  },

  async submit(payload: SubmitSerialRequestForm): Promise<boolean> {
    const { data } = await AxiosService.AxiosServiceTaxation.post(
      '/tax/serial-request/submit',
      { id: payload.id },
    );
    return !!data?.isSuccess;
  },

  async bulkSubmit(items: SubmitSerialRequestForm[]): Promise<{ ok: boolean }> {
    const { data } = await AxiosService.AxiosServiceTaxation.post(
      '/tax/serial-request/bulk/submit',
      items.map(x => ({ id: x.id })),
    );
    return { ok: !!data?.isSuccess };
  },

  async approve(payload: ApproveSerialRequestForm): Promise<{ ok: boolean }> {
    const { data } = await AxiosService.AxiosServiceTaxation.post(
      '/tax/serial-request/approve',
      payload,
    );
    return { ok: !!data?.isSuccess };
  },

  async massUpdate(
    items: MassUpdateDraftPayload[],
  ): Promise<{ ok: boolean; items: SerialRequestEntity[] }> {
    const { data } = await AxiosService.AxiosServiceTaxation.post(
      '/tax/serial-request/mass-update',
      items,
    );
    const res = data?.data as {
      successful: { id: string }[];
      failed: { id: string; error: string }[];
    };
    // Fetch details for successful items to return patched entities
    const out: SerialRequestEntity[] = [];
    for (const s of res.successful) {
      const det = await AxiosService.AxiosServiceTaxation.get(
        `/tax/serial-request/${s.id}`,
      );
      out.push(toEntity(det.data?.data));
    }
    return { ok: true, items: out };
  },

  async reject(payload: RejectSerialRequestForm): Promise<boolean> {
    const { data } = await AxiosService.AxiosServiceTaxation.post(
      '/tax/serial-request/reject',
      payload,
    );
    return !!data?.isSuccess;
  },

  async cancel(payload: CancelSerialRequestForm): Promise<boolean> {
    const { data } = await AxiosService.AxiosServiceTaxation.post(
      '/tax/serial-request/cancel',
      payload,
    );
    return !!data?.isSuccess;
  },

  async generate(
    payload: GenerateSerialsForm,
    _ctx: { base: SerialRequestEntity; approvedQty: number },
  ): Promise<{
    ok: boolean;
    ranges: SerialRangeEntity[];
  }> {
    const genPayload = {
      id: payload.id,
      chunk_size: payload.chunk_size ?? undefined,
      effective_from: (payload as GenerateSerialsForm).effective_from,
      effective_to: (payload as GenerateSerialsForm).effective_to,
    };

    const resp = (await AxiosService.AxiosServiceTaxation.post(
      '/tax/serial-request/generate',
      genPayload,
    )) as unknown;
    const data = (resp as { data?: unknown })?.data as unknown;
    const isSuccess = !!(
      (data as { isSuccess?: boolean })?.isSuccess ||
      (data as { success?: boolean })?.success
    );
    // Optionally, fetch ranges for the request here if ranges API is available.
    return { ok: isSuccess, ranges: [] };
  },
};
