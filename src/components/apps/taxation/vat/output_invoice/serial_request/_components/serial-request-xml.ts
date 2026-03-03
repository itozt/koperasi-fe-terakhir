'use client';
import type { SerialRequestEntity } from './serial-request-types';

const DEFAULT_XMLNS = 'https://schemas.example.com/taxation/serial-requests';

const escapeXml = (s: string) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

export const buildXmlSerialRequest = (r: SerialRequestEntity) => `
<Request>
  <RequestCode>${escapeXml(r.request_code)}</RequestCode>
  <RequestDate>${escapeXml(r.request_date)}</RequestDate>
  <Year>${r.year}</Year>
  <QuantityRequested>${r.quantity_requested}</QuantityRequested>
  <QuantityApproved>${r.quantity_approved ?? ''}</QuantityApproved>
  <Strategy>${r.strategy}</Strategy>
  <Status>${r.status}</Status>
  <Notes>${escapeXml(r.notes || '')}</Notes>
</Request>`;

export const buildXmlSerialRequests = (
  items: SerialRequestEntity[],
  opts?: { xmlns?: string; generatedAt?: string },
) => {
  const xmlns = opts?.xmlns ?? DEFAULT_XMLNS;
  const generatedAt = opts?.generatedAt ?? new Date().toISOString();
  const body = items.map(buildXmlSerialRequest).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<SerialRequests xmlns="${escapeXml(xmlns)}" generatedAt="${escapeXml(
    generatedAt,
  )}">
${body}
</SerialRequests>`;
};
