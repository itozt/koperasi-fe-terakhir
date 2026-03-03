export type LineItem = {
  description: string;
  qty: number;
  unit_price: number;
  dpp: number;
  vat: number;
};

export type InvoiceStatus =
  | 'DRAFT'
  | 'APPROVED'
  | 'POSTED'
  | 'CANCELLED'
  | string;

export type XmlStatus =
  | 'NOT_GENERATED'
  | 'VALID'
  | 'ERROR'
  | 'GENERATED'
  | string;

export type OutputInvoice = {
  id: string;
  invoice_number: string;
  invoice_date: string; // YYYY-MM-DD
  customer_name: string;
  dpp_total: number;
  vat_total: number;
  grand_total: number;
  serial_number?: string | null;
  status_id: InvoiceStatus;
  xml_status: XmlStatus;
  generated_at?: string | null;
  // optional detailed lines when preview is fetched
  lines?: LineItem[];
  // preview payloads (optional, may be unknown)
  request_payload?: unknown | null;
  response_payload?: unknown | null;
  // canonical preview payload persisted by backend (raw XML)
  preview_payload?: string | null;
};

export type OutputInvoiceListResponse = {
  items: OutputInvoice[];
  total?: number;
  page?: number;
  limit?: number;
};

export type UploadJobDTO = Record<string, unknown> & {
  id?: string;
  status?: string;
};

export type UploadJobListResponse = {
  items: UploadJobDTO[];
  total?: number;
};
