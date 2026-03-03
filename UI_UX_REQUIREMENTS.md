# UI/UX Requirements for GL Integration

> **Document Version**: 1.0  
> **Last Updated**: January 9, 2026  
> **Related**: [ACCOUNTS_RECEIVABLE_INTEGRATION.md](./ACCOUNTS_RECEIVABLE_INTEGRATION.md)

---

## Table of Contents

- [Overview](#overview)
- [User Stories](#user-stories)
- [Invoice Creation Flow](#invoice-creation-flow)
- [Invoice Update/Delete Flow](#invoice-update-delete-flow)
- [Down Payment Invoice Flow](#down-payment-invoice-flow)
- [GL Journal Status Display](#gl-journal-status-display)
- [Error Handling & User Feedback](#error-handling--user-feedback)
- [Configuration Management](#configuration-management)
- [Reports & Audit Trail](#reports--audit-trail)
- [Wireframe Suggestions](#wireframe-suggestions)

---

## Overview

Dengan integrasi GL yang sudah diimplementasikan sesuai panduan, UI/UX perlu
disesuaikan untuk memberikan feedback yang jelas kepada user tentang status
posting ke General Ledger. Dokumen ini menjelaskan kebutuhan UI/UX yang
diperlukan.

### Key Integration Points

1. **Sales Invoice Creation** → Auto-create GL Journal
2. **Down Payment Invoice Creation** → Auto-create GL Journal
3. **Invoice Update** → Warning (not supported by GL)
4. **Invoice Delete** → Warning (requires reversal journal)

---

## User Stories

### US-1: Invoice Creator

> **As a** Sales Admin  
> **I want to** see confirmation that my invoice has been posted to General
> Ledger  
> **So that** I know the accounting records are updated

**Acceptance Criteria:**

- ✅ Success message shows GL journal code (e.g., "JV000123")
- ✅ GL status badge visible on invoice detail page
- ✅ Can view GL journal details directly from invoice

### US-2: Accountant

> **As an** Accountant  
> **I want to** quickly identify invoices with failed GL postings  
> **So that** I can resolve accounting discrepancies

**Acceptance Criteria:**

- ✅ Filter invoices by GL posting status (Success/Failed/Pending)
- ✅ Dashboard widget showing GL integration health
- ✅ Error details available for failed postings

### US-3: System Administrator

> **As a** System Administrator  
> **I want to** configure COA mappings through UI  
> **So that** I don't need to edit environment variables

**Acceptance Criteria:**

- ✅ Settings page for GL account mapping
- ✅ Validation of COA numbers before saving
- ✅ Test connection to GL service

---

## Invoice Creation Flow

### Current Flow (Before GL Integration)

```
User fills form → Click Save → Invoice created → Success message
```

### Enhanced Flow (After GL Integration)

```
User fills form
    ↓
Click Save
    ↓
[Processing Indicator]
    ↓
Invoice created in AR database
    ↓
Posting to General Ledger... (async)
    ↓
┌─────────────────┬──────────────────┐
│  GL Success     │   GL Failed      │
├─────────────────┼──────────────────┤
│ ✅ Invoice saved│ ⚠️ Invoice saved │
│ ✅ GL journal   │ ❌ GL posting    │
│    created      │    failed        │
│                 │                  │
│ Journal Code:   │ Error:          │
│ JV000123        │ [error message] │
│                 │                  │
│ [View Journal]  │ [Retry] [View   │
│ [Continue]      │  Details]       │
└─────────────────┴──────────────────┘
```

### UI Components Needed

#### 1. Enhanced Success Modal

```html
┌────────────────────────────────────────────┐ │ ✅ Invoice Created Successfully
│ ├────────────────────────────────────────────┤ │ │ │ Invoice Number:
INV-2026-001 │ │ Total Amount: Rp 11,000,000 │ │ │ │ 📊 General Ledger Status │
│ ✅ Posted to GL │ │ Journal Code: JV000123 │ │ Posted at: 2026-01-09 10:30:15
│ │ │ │ [View GL Journal] [View Invoice] [Close] │
└────────────────────────────────────────────┘
```

#### 2. Partial Success Modal (GL Failed)

```html
┌────────────────────────────────────────────┐ │ ⚠️ Invoice Created with GL
Warning │ ├────────────────────────────────────────────┤ │ │ │ Invoice Number:
INV-2026-001 │ │ Total Amount: Rp 11,000,000 │ │ Status: ✅ Saved to AR Database
│ │ │ │ ❌ General Ledger Posting Failed │ │ Error: Connection timeout to GL
service │ │ │ │ ⚠️ Action Required: │ │ This invoice is saved but not yet │ │
reflected in General Ledger. Please │ │ retry posting or contact IT support. │ │
│ │ [Retry GL Posting] [View Details] [Close] │
└────────────────────────────────────────────┘
```

### Field Additions to Invoice Form

**Add Info Panel (collapsible):**

```
┌─ General Ledger Information ──────────────┐
│                                           │
│  Posting Status: 🔄 Pending / ✅ Posted / │
│                  ❌ Failed                 │
│                                           │
│  Journal Code: JV000123 (if posted)       │
│  Posted Date: 2026-01-09 10:30:15         │
│                                           │
│  Account Breakdown:                       │
│  • AR Control (1201): Rp 11,000,000 (DR)  │
│  • Sales Revenue (4101): Rp 10,000,000 (CR)│
│  • Tax Payable (2202): Rp 1,000,000 (CR)  │
│                                           │
│  [View Full Journal Entry]                │
└───────────────────────────────────────────┘
```

---

## Invoice Update/Delete Flow

### ⚠️ Important: GL Update Not Supported

Per integration guide, GL API does not support update/delete operations. UI must
warn users.

### Update Flow

```
User tries to update invoice
    ↓
[Warning Modal]
┌────────────────────────────────────────────┐
│  ⚠️ GL Posting Cannot Be Updated           │
├────────────────────────────────────────────┤
│                                            │
│  This invoice has already been posted to   │
│  General Ledger (Journal: JV000123).       │
│                                            │
│  ⚠️ Limitation:                            │
│  The GL integration does not support       │
│  updating existing journal entries.        │
│                                            │
│  Options:                                  │
│  1. ✅ Update invoice data only (AR)       │
│     GL journal will remain unchanged       │
│                                            │
│  2. ❌ Cancel update                       │
│                                            │
│  Note: For GL corrections, please contact  │
│  accounting team to create reversal journal│
│                                            │
│  [Proceed with AR Update] [Cancel]         │
└────────────────────────────────────────────┘
```

### Delete Flow

```
User tries to delete invoice
    ↓
[Error Modal]
┌────────────────────────────────────────────┐
│  ❌ Cannot Delete Posted Invoice           │
├────────────────────────────────────────────┤
│                                            │
│  Invoice: INV-2026-001                     │
│  GL Journal: JV000123 (Posted)             │
│                                            │
│  ⛔ This invoice has been posted to        │
│  General Ledger and cannot be deleted      │
│  directly.                                 │
│                                            │
│  Required Process:                         │
│  1. Create reversal journal in GL          │
│  2. Mark invoice as void/cancelled in AR   │
│                                            │
│  Please contact accounting team for        │
│  assistance.                               │
│                                            │
│  [Contact Support] [Cancel]                │
└────────────────────────────────────────────┘
```

**UI Requirements:**

- **Disable Delete Button** if `gl_journal_code` exists
- Add tooltip: "Cannot delete posted invoices. Contact accounting for reversal."
- Show "Void Invoice" option instead (marks as cancelled without deletion)

---

## Down Payment Invoice Flow

### Similar to Regular Invoice

Down payment invoices follow same GL posting pattern:

```
DP Invoice Creation
    ↓
Post to GL as AR_PAYMENT type
    ↓
Journal Entry:
  DR Cash/Bank (1101/1103)
  CR Advance Sales (2102)
```

### UI Specific to DP

**Payment Method Selector:**

```
┌─ Down Payment Details ────────────────────┐
│                                           │
│  Payment Method: (*) Cash  ( ) Bank       │
│                                           │
│  If Cash selected:                        │
│    GL Account: 1101 - Cash on Hand        │
│                                           │
│  If Bank selected:                        │
│    GL Account: 1103 - Bank BCA            │
│    Bank Reference: [_______________]      │
│                                           │
│  Amount: Rp [_______________]             │
│                                           │
│  ℹ️ This will be posted to GL as:        │
│  DR Cash/Bank: Rp xxx                     │
│  CR Advance Sales (2102): Rp xxx          │
└───────────────────────────────────────────┘
```

---

## GL Journal Status Display

### Status Badge Component

Display on:

- Invoice list table
- Invoice detail page
- Dashboard widgets

```
┌─────────────────────────────────────┐
│ GL Status Badges                    │
├─────────────────────────────────────┤
│                                     │
│  🟢 Posted         (success)        │
│  🟡 Pending        (processing)     │
│  🔴 Failed         (error)          │
│  ⚪ Not Posted     (draft/skipped)  │
│                                     │
└─────────────────────────────────────┘
```

### Invoice List Table Enhancement

Add column:

| Invoice # | Date       | Customer | Amount | Payment  | **GL Status**          | Actions       |
| --------- | ---------- | -------- | ------ | -------- | ---------------------- | ------------- |
| INV-001   | 2026-01-09 | ABC Corp | Rp 11M | Pending  | 🟢 Posted<br/>JV000123 | [View] [Edit] |
| INV-002   | 2026-01-09 | XYZ Ltd  | Rp 5M  | Pending  | 🔴 Failed<br/>[Retry]  | [View] [Edit] |
| INV-003   | 2026-01-08 | DEF Inc  | Rp 8M  | Verified | 🟢 Posted<br/>JV000120 | [View]        |

**Interactive Features:**

- Click GL status badge → View journal details
- Click [Retry] → Retry GL posting
- Hover on badge → Show timestamp & error (if failed)

---

## Error Handling & User Feedback

### Error Types & Messages

#### 1. Connection Error

```
❌ Failed to Connect to GL Service

The General Ledger service is currently unavailable.
Your invoice has been saved but not posted to GL.

Error: Connection timeout after 30 seconds

What to do:
• Wait a few minutes and retry
• Check network connectivity
• Contact IT if problem persists

[Retry Now] [Retry Later] [Contact Support]
```

#### 2. Validation Error

```
❌ GL Validation Failed

The journal entry could not be posted due to
validation errors:

• Journal is not balanced
  Debit: Rp 11,000,000
  Credit: Rp 10,500,000
  Difference: Rp 500,000

• COA 2202 (Tax Payable) not found in GL

This indicates a configuration issue.
Please contact system administrator.

[View Details] [Contact Support]
```

#### 3. Duplicate Entry

```
⚠️ Journal Already Posted

This invoice has already been posted to GL:
Journal Code: JV000123
Posted at: 2026-01-09 10:30:15

No action needed.

[View Journal] [Close]
```

### Toast Notifications

For non-blocking feedback:

```
┌────────────────────────────────────┐
│ ✅ GL Posted Successfully          │
│    Journal: JV000123               │
│    [View] [Dismiss]                │
└────────────────────────────────────┘

┌────────────────────────────────────┐
│ ⚠️ GL Posting Failed               │
│    Retry scheduled in 5 minutes    │
│    [Retry Now] [View Error]        │
└────────────────────────────────────┘
```

---

## Configuration Management

### Admin Settings Page

Location: Settings > Integrations > General Ledger

```
┌─ General Ledger Configuration ────────────────────────┐
│                                                       │
│  Connection Settings                                  │
│  ┌─────────────────────────────────────────────────┐ │
│  │ GL Service URL: [http://localhost:4716________] │ │
│  │                                                 │ │
│  │ Connection Test: 🟢 Connected                   │ │
│  │ Last tested: 2026-01-09 15:30:00                │ │
│  │                                                 │ │
│  │ [Test Connection]                               │ │
│  └─────────────────────────────────────────────────┘ │
│                                                       │
│  Chart of Accounts Mapping                            │
│  ┌─────────────────────────────────────────────────┐ │
│  │ Account Type          COA Number   COA Name     │ │
│  │─────────────────────────────────────────────────│ │
│  │ AR Control (Req)      [1201____] ✅ Accounts    │ │
│  │                                     Receivable  │ │
│  │                                                 │ │
│  │ Sales Revenue (Req)   [4101____] ✅ Sales       │ │
│  │                                     Revenue     │ │
│  │                                                 │ │
│  │ Sales Discount        [4103____] ✅ Sales       │ │
│  │                                     Discount    │ │
│  │                                                 │ │
│  │ Tax Payable           [2202____] ✅ Tax Payable │ │
│  │                                     (VAT)       │ │
│  │                                                 │ │
│  │ Cash Account          [1101____] ✅ Cash on Hand│ │
│  │                                                 │ │
│  │ Bank Account          [1103____] ✅ Bank BCA    │ │
│  │                                                 │ │
│  │ Advance Sales         [2102____] ✅ Advance     │ │
│  │                                     Sales       │ │
│  └─────────────────────────────────────────────────┘ │
│                                                       │
│  Transaction Defaults                                 │
│  ┌─────────────────────────────────────────────────┐ │
│  │ Transaction Type ID:  [2__] (Customer Invoice)  │ │
│  │ Journal Source ID:    [2__] (Sales)             │ │
│  │ Numbering ID:         [1__] (Journal Voucher)   │ │
│  └─────────────────────────────────────────────────┘ │
│                                                       │
│  [Validate Configuration] [Save Changes] [Reset]      │
└───────────────────────────────────────────────────────┘
```

**Features:**

1. **Connection Test Button**
   - Sends test request to `/api/v1/health` (if available)
   - Shows latency and service version

2. **COA Number Validation**
   - On blur: Check if COA exists in GL
   - Show COA name if found
   - Show error if not found

3. **Configuration History**
   - Track who changed what and when
   - Rollback capability

---

## Reports & Audit Trail

### GL Integration Report

New report: **AR-GL Reconciliation Report**

```
┌─ AR-GL Reconciliation Report ─────────────────────┐
│                                                   │
│  Period: [2026-01-01] to [2026-01-31]            │
│                                                   │
│  Summary:                                         │
│  ┌─────────────────────────────────────────────┐ │
│  │ Total Invoices: 150                         │ │
│  │ GL Posted: 145 (96.7%)                      │ │
│  │ GL Failed: 3 (2.0%)                         │ │
│  │ Pending: 2 (1.3%)                           │ │
│  │                                             │ │
│  │ Total AR Amount: Rp 1,500,000,000           │ │
│  │ Total GL Posted: Rp 1,470,000,000           │ │
│  │ Variance: Rp 30,000,000 ⚠️                  │ │
│  └─────────────────────────────────────────────┘ │
│                                                   │
│  Failed Postings Details:                         │
│  ┌─────────────────────────────────────────────┐ │
│  │ Invoice #    Amount        Error            │ │
│  │─────────────────────────────────────────────│ │
│  │ INV-2026-078 Rp 15,000,000 Connection timeout│ │
│  │ INV-2026-092 Rp 10,000,000 COA not found    │ │
│  │ INV-2026-115 Rp 5,000,000  Validation failed│ │
│  └─────────────────────────────────────────────┘ │
│                                                   │
│  [Export to Excel] [Print] [Close]                │
└───────────────────────────────────────────────────┘
```

### Audit Trail Enhancement

Add to existing audit log:

| Timestamp        | User  | Action   | Entity  | GL Status | GL Journal |
| ---------------- | ----- | -------- | ------- | --------- | ---------- |
| 2026-01-09 10:30 | admin | CREATE   | INV-001 | ✅ Posted | JV000123   |
| 2026-01-09 10:35 | admin | CREATE   | INV-002 | 🔴 Failed | -          |
| 2026-01-09 10:40 | admin | RETRY_GL | INV-002 | ✅ Posted | JV000124   |

---

## Wireframe Suggestions

### Dashboard Widget: GL Health Monitor

```
┌─ GL Integration Health ───────────────────┐
│                                           │
│  Status: 🟢 Operational                   │
│  Last sync: 2 minutes ago                 │
│                                           │
│  Today's Activity:                        │
│  ┌─────────────────────────────────────┐ │
│  │  ██████████████████░░░░  85%        │ │
│  │  Successful: 42/50 invoices         │ │
│  └─────────────────────────────────────┘ │
│                                           │
│  Pending Actions:                         │
│  • 5 failed postings need retry           │
│  • 3 invoices awaiting GL confirmation    │
│                                           │
│  [View Details]                           │
└───────────────────────────────────────────┘
```

### Mobile Responsive Considerations

For mobile views:

- Collapse GL details into expandable accordion
- Show GL status as icon only in list view
- Prioritize error messages (show GL warnings first)
- Simplify retry actions (single tap to retry)

---

## Implementation Priority

### Phase 1: Core Feedback (Must Have)

- ✅ Success/failure modals on invoice creation
- ✅ GL status badge on invoice list
- ✅ GL status display on invoice detail
- ✅ Basic error messages for GL failures

### Phase 2: Enhanced UX (Should Have)

- ⚠️ Warning modals for update/delete operations
- 🔄 Retry mechanism for failed postings
- 📊 GL journal preview before posting
- 📈 Dashboard health widget

### Phase 3: Admin Tools (Nice to Have)

- ⚙️ COA mapping configuration UI
- 📑 AR-GL reconciliation report
- 📋 Audit trail enhancements
- 🧪 Connection test & diagnostics

---

## Technical Notes for Frontend Developers

### API Response Structure

After creating invoice, expect this response:

```typescript
interface InvoiceCreateResponse {
  success: boolean;
  message: string;
  data: {
    invoice: {
      pkid: number;
      code: string;
      invoice_number: string;
      total: number;
      // ... other invoice fields
    };
    gl_journal?: {
      status: 'success' | 'failed' | 'pending';
      journal_code?: string; // e.g., "JV000123"
      journal_id?: number;
      error?: string;
      posted_at?: string; // ISO datetime
    };
  };
}
```

### Frontend State Management

Recommended state structure:

```typescript
interface InvoiceState {
  invoice: Invoice;
  glStatus: {
    status: 'not_posted' | 'pending' | 'posted' | 'failed';
    journalCode?: string;
    journalId?: number;
    error?: string;
    postedAt?: Date;
    lastRetryAt?: Date;
    retryCount: number;
  };
}
```

### Polling for Async GL Posting

If GL posting is async, implement polling:

```typescript
const pollGLStatus = async (invoiceId: number) => {
  const maxAttempts = 10;
  const intervalMs = 2000; // 2 seconds

  for (let i = 0; i < maxAttempts; i++) {
    const response = await fetch(`/api/invoices/${invoiceId}/gl-status`);
    const { status } = await response.json();

    if (status !== 'pending') {
      return status;
    }

    await new Promise(resolve => setTimeout(resolve, intervalMs));
  }

  return 'timeout';
};
```

---

## Accessibility Requirements

### WCAG 2.1 AA Compliance

1. **Color Contrast**
   - Status badges must have 4.5:1 contrast ratio
   - Don't rely on color alone (use icons + text)

2. **Screen Reader Support**
   - GL status badges:
     `aria-label="General Ledger status: Posted, Journal code JV000123"`
   - Error messages: `role="alert"`

3. **Keyboard Navigation**
   - All modal actions accessible via Tab
   - Retry button: Enter key triggers
   - Close modals: Escape key

4. **Focus Management**
   - After GL posting, focus on status message
   - After error, focus on retry button

---

## Testing Checklist

### Manual Testing Scenarios

- [ ] Create invoice → GL success → Verify success modal shows journal code
- [ ] Create invoice → GL failure → Verify warning modal shows error
- [ ] Update posted invoice → Verify warning about GL limitation
- [ ] Delete posted invoice → Verify deletion blocked
- [ ] Retry failed GL posting → Verify retry works
- [ ] View GL status in invoice list → Verify badges correct
- [ ] Export reconciliation report → Verify data accuracy
- [ ] Change COA mapping → Verify validation works
- [ ] Test connection to GL → Verify status shown

### Automated E2E Tests

```javascript
// Example Cypress test
describe('GL Integration UI', () => {
  it('should show GL success after creating invoice', () => {
    cy.createInvoice({ amount: 11000000 });
    cy.get('[data-testid="gl-status-badge"]').should('contain', 'Posted');
    cy.get('[data-testid="gl-journal-code"]').should('exist');
  });

  it('should show warning when updating posted invoice', () => {
    cy.updatePostedInvoice(123);
    cy.get('[role="alert"]').should('contain', 'GL Posting Cannot Be Updated');
  });
});
```

---

## Summary

Integrasi GL memerlukan penyesuaian UI/UX yang signifikan untuk memberikan
transparency dan kontrol kepada user. Prioritaskan:

1. **Clear Feedback** - User harus tahu apakah GL posting berhasil atau gagal
2. **Error Guidance** - Berikan instruksi jelas saat terjadi error
3. **Prevent Data Loss** - Warn sebelum update/delete yang tidak didukung GL
4. **Admin Control** - Berikan tools untuk configure dan monitor integrasi

Implementasi bertahap sesuai priority memastikan core functionality berjalan
dulu sebelum enhancement features.

---

**Document Status**: Ready for Review ✅  
**Next Steps**: Review dengan UI/UX Designer → Create mockups → Frontend
implementation
