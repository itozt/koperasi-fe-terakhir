# Dokumentasi Frontend General Ledger

> **Versi**: 2.0.0  
> **Last Updated**: 1 Januari 2026  
> **Platform**: Next.js + React + TypeScript  
> **UI Library**: Mantine + TailwindCSS

---

## Daftar Isi

1. [Gambaran Umum](#1-gambaran-umum)
2. [Struktur Menu & Routing](#2-struktur-menu--routing)
3. [Direktori Kode](#3-direktori-kode)
4. [Master Data](#4-master-data)
5. [Transaksi (Journal)](#5-transaksi-journal)
6. [Period Control](#6-period-control)
7. [Accounting Reports](#7-accounting-reports)
8. [Manufacturing Cost](#8-manufacturing-cost)
9. [State Management & Hooks](#9-state-management--hooks)
10. [Komponen Reusable](#10-komponen-reusable)
11. [API Integration](#11-api-integration)
12. [Permission & Access Control](#12-permission--access-control)

---

## 1. Gambaran Umum

Modul **General Ledger (Buku Besar)** adalah pusat pencatatan keuangan dalam
sistem ERP. Frontend ini menyediakan antarmuka untuk:

- **Master Data**: Pengelolaan data dasar akuntansi (COA, Account Type, dll.)
- **Transaksi**: Pencatatan jurnal manual dan otomatis
- **Period Control**: Manajemen periode akuntansi dan tutup buku
- **Laporan Keuangan**: Neraca, Laba Rugi, Arus Kas, Buku Besar
- **Manufacturing Cost**: Kalkulasi dan alokasi biaya produksi

### Arsitektur Integrasi

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           FRONTEND GENERAL LEDGER                            │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│   ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────────────┐  │
│   │   Master Data    │  │   Transactions   │  │    Period Control        │  │
│   │  ──────────────  │  │  ──────────────  │  │  ────────────────────    │  │
│   │  • Account Type  │  │  • Journal Entry │  │  • Fiscal Year           │  │
│   │  • COA Group     │  │  • Journal Detail│  │  • Accounting Period     │  │
│   │  • COA           │  │  • Record Expense│  │  • Opening Balance       │  │
│   │  • Journal Source│  │  • Posting/Void  │  │  • Closing Balance       │  │
│   │  • Trans. Type   │  │                  │  │  • Budget Control        │  │
│   │  • Currency      │  │                  │  │                          │  │
│   │  • Numbering     │  │                  │  │                          │  │
│   └──────────────────┘  └──────────────────┘  └──────────────────────────┘  │
│                                                                              │
│   ┌──────────────────┐  ┌──────────────────────────────────────────────────┐│
│   │ Financial Reports│  │            Manufacturing Cost                    ││
│   │  ──────────────  │  │  ────────────────────────────────────────────    ││
│   │  • General Ledger│  │  • Account Calculation (Utility Cost)            ││
│   │  • Trial Balance │  │  • Allocation of Production                      ││
│   │  • Balance Sheet │  │  • Manufacturing Journal Creation                ││
│   │  • Income Stmt   │  │                                                  ││
│   │  • Cash Flow     │  │                                                  ││
│   └──────────────────┘  └──────────────────────────────────────────────────┘│
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Struktur Menu & Routing

### Menu Hierarchy

```
Finance Accounting (/finance_accounting)
├── Accounting Data (/general_ledger)
│   ├── Master Data
│   │   ├── Account Type        → /general_ledger/account_type
│   │   ├── COA Group           → /general_ledger/coa_group
│   │   ├── Chart of Accounts   → /general_ledger/coa
│   │   ├── Journal Source      → /general_ledger/journal_source
│   │   ├── Transaction Type    → /general_ledger/transaction_type
│   │   ├── Currency            → /general_ledger/currency
│   │   └── Numbering           → /general_ledger/numbering
│   │
│   ├── Transactions
│   │   ├── Journal Management  → /general_ledger/journal_management
│   │   └── Record Expense      → /general_ledger/record_expense
│   │
│   ├── Period Control
│   │   ├── Fiscal Year         → /general_ledger/fiscal_year
│   │   ├── Accounting Period   → /general_ledger/accounting_period
│   │   ├── Opening Balance     → /general_ledger/opening_balance
│   │   ├── End of Month        → /general_ledger/end_of_month
│   │   └── Budget Control      → /general_ledger/budget_control
│   │
│   └── Manufacturing
│       ├── Account Calculation → /general_ledger/account_calculation
│       └── Allocation of Prod. → /general_ledger/allocation_of_production
│
└── Accounting Report (/accounting_report)
    ├── General Ledger          → /accounting_report/general_ledger
    ├── Trial Balance           → /accounting_report/trial_balance
    ├── Balance Sheet           → /accounting_report/balance_sheet
    ├── Income Statement        → /accounting_report/income_statement
    ├── Cash Flow               → /accounting_report/cash_flow
    ├── HPP                     → /accounting_report/hpp
    └── Equity                  → /accounting_report/equity
```

---

## 3. Direktori Kode

```
src/
├── app/(dashboard)/
│   ├── general_ledger/
│   │   ├── account_type/page.tsx
│   │   ├── coa_group/page.tsx
│   │   ├── coa/page.tsx
│   │   ├── journal_source/page.tsx
│   │   ├── transaction_type/page.tsx
│   │   ├── currency/page.tsx
│   │   ├── numbering/page.tsx
│   │   ├── journal_management/page.tsx
│   │   ├── record_expense/page.tsx
│   │   ├── fiscal_year/page.tsx
│   │   ├── accounting_period/page.tsx
│   │   ├── opening_balance/page.tsx
│   │   ├── end_of_month/page.tsx
│   │   ├── budget_control/page.tsx
│   │   ├── account_calculation/page.tsx
│   │   └── allocation_of_production/page.tsx
│   │
│   └── accounting_report/
│       ├── general_ledger/page.tsx
│       ├── trial_balance/page.tsx
│       ├── balance_sheet/page.tsx
│       ├── income_statement/page.tsx
│       ├── cash_flow/page.tsx
│       ├── hpp/page.tsx
│       └── equity/page.tsx
│
├── components/apps/
│   ├── general_ledger/
│   │   ├── account_type/
│   │   │   ├── component-account-type.tsx
│   │   │   ├── account-type-table.tsx
│   │   │   ├── modal-create-account-type.tsx
│   │   │   └── modal-update-account-type.tsx
│   │   ├── coa_group/
│   │   ├── coa/
│   │   ├── journal_source/
│   │   ├── transaction_type/
│   │   ├── currency/
│   │   ├── numbering/
│   │   ├── journal_management/
│   │   ├── record_expense/
│   │   ├── fiscal_year/
│   │   ├── accounting_period/
│   │   ├── opening_balance/
│   │   ├── end_of_month/
│   │   ├── budget_control/
│   │   ├── account_calculation/
│   │   └── allocation_of_production/
│   │
│   └── accounting_report/
│       ├── general_ledger/
│       ├── trial_balance/
│       ├── balance_sheet/
│       ├── income_statement/
│       ├── cash_flow/
│       ├── hpp/
│       └── equity/
│
├── hooks/general_ledger/
│   ├── account_type/
│   │   ├── useGetAllAccountType.ts
│   │   ├── useGetAccountTypeById.ts
│   │   ├── useCreateAccountType.ts
│   │   ├── useUpdateAccountType.ts
│   │   └── useDeleteAccountType.ts
│   ├── coa/
│   ├── journal/
│   ├── accounting_period/
│   ├── closing_balance/
│   └── ...
│
├── stores/
│   └── generalLedgerStore.ts
│
└── types/general_ledger/
    ├── account_type.ts
    ├── coa.ts
    ├── journal.ts
    └── ...
```

---

## 4. Master Data

### 4.1 Account Type (Tipe Akun)

Mengelola 5 tipe akun standar akuntansi.

| Field            | Deskripsi                             |
| ---------------- | ------------------------------------- |
| `code`           | Kode unik (AST, LIA, EQU, REV, EXP)   |
| `name`           | Nama tipe akun                        |
| `normal_balance` | Saldo normal (Debit/Credit)           |
| `can_remove`     | Apakah dapat dihapus (default: false) |

**Standard Data:** | Code | Name | Normal Balance |
|------|-------------------|----------------| | AST | Asset (Aset) | Debit | |
LIA | Liability | Credit | | EQU | Equity | Credit | | REV | Revenue | Credit |
| EXP | Expense | Debit |

**Komponen:**

- `ComponentsAccountType` - Halaman utama
- `AccountTypeTable` - Tabel data dengan aksi CRUD
- `ModalCreateAccountType` - Form create
- `ModalUpdateAccountType` - Form edit

**API Endpoints:** | Method | Endpoint | Deskripsi |
|--------|-----------------------------|--------------------| | GET |
`/api/v1/accounttype` | List all | | GET | `/api/v1/accounttype/:id` | Get by ID
| | POST | `/api/v1/accounttype` | Create | | PUT | `/api/v1/accounttype/:id` |
Update | | DELETE | `/api/v1/accounttype/soft/:id` | Soft delete |

---

### 4.2 COA Group (Kelompok Akun)

Pengelompokan akun berdasarkan kategori (Current Assets, Fixed Assets, dll.)

| Field             | Deskripsi              |
| ----------------- | ---------------------- |
| `code`            | Kode unik grup         |
| `name`            | Nama grup              |
| `calc`            | Metode kalkulasi (sum) |
| `description`     | Deskripsi opsional     |
| `account_type_id` | Relasi ke Account Type |

**Komponen:**

- `ComponentsCoaGroup`
- `CoaGroupTable`
- `ModalCreateCoaGroup`
- `ModalUpdateCoaGroup`

---

### 4.3 Chart of Accounts (Bagan Akun)

Master akun untuk pencatatan transaksi.

| Field                | Deskripsi                    |
| -------------------- | ---------------------------- |
| `number`             | Nomor akun (unik per tenant) |
| `name`               | Nama akun                    |
| `normal_balance`     | Debit/Credit                 |
| `description`        | Deskripsi opsional           |
| `coa_group_id`       | Relasi ke COA Group          |
| `account_type_id`    | Relasi ke Account Type       |
| `currency_id`        | Mata uang (opsional)         |
| `is_cash_equivalent` | Flag kas/setara kas          |
| `is_bank_account`    | Flag akun bank               |
| `active`             | Status aktif                 |

**Fitur Khusus:**

- **Soft Delete** dengan Recycle Bin
- **Opening Balance** per periode
- **Dropdown** dengan pencarian
- **Filter** by Group, Type, Active status

**Komponen:**

- `ComponentsCoa`
- `CoaTable` - Tabel dengan soft/hard delete
- `ModalCreateCoa`
- `ModalUpdateCoa`
- `CoaDropdown` - Komponen dropdown reusable

**API Endpoints:** | Method | Endpoint | Deskripsi |
|--------|-------------------------------|-------------------------| | GET |
`/api/v1/coa` | List all (paginated) | | GET | `/api/v1/coa/:id` | Get by ID | |
GET | `/api/v1/coa/number/:number` | Get by account number | | GET |
`/api/v1/coa/dropdown` | Dropdown list | | GET | `/api/v1/coa/bygroup/:id` |
Filter by group | | GET | `/api/v1/coa/bytype/:id` | Filter by type | | GET |
`/api/v1/coa/cash-equivalents`| Cash equivalent accounts| | GET |
`/api/v1/coa/bank-accounts` | Bank accounts only | | POST | `/api/v1/coa` |
Create | | PUT | `/api/v1/coa/:id` | Update | | DELETE | `/api/v1/coa/soft/:id`
| Soft delete | | PUT | `/api/v1/coa/restore/:id` | Restore soft deleted |

---

### 4.4 Journal Source (Sumber Jurnal)

Sumber asal jurnal untuk pelacakan modul.

| Code | Module           | Description               |
| ---- | ---------------- | ------------------------- |
| GJ   | General          | Manual journal entries    |
| SJ   | Sales            | Auto from sales module    |
| PJ   | Purchase         | Auto from purchase module |
| CR   | CashReceipt      | Auto from cash receipts   |
| CD   | CashDisbursement | Auto from cash payments   |
| PR   | Payroll          | Auto from HRM payroll     |
| AM   | AssetManagement  | Auto from fixed asset     |
| TX   | TaxAdjustment    | Auto from tax module      |
| IC   | Intercompany     | Intercompany transactions |

---

### 4.5 Transaction Type (Jenis Transaksi)

Klasifikasi jenis transaksi untuk jurnal.

**Standard Data:**

- Customer Invoice, Customer Payment, Customer Refund
- Vendor Bill, Vendor Payment, Vendor Refund
- Inventory Adjustment, Stock Transfer, Stock Opname
- Fixed Asset Acquisition, Fixed Asset Disposal, Depreciation
- Payroll, Tax Expense, General Journal Entry

---

### 4.6 Currency (Mata Uang)

Manajemen mata uang untuk multi-currency.

| Field            | Deskripsi                |
| ---------------- | ------------------------ |
| `code`           | ISO code (IDR, USD, EUR) |
| `name`           | Nama lengkap             |
| `symbol`         | Simbol (Rp, $, €)        |
| `decimal_places` | Jumlah desimal           |
| `is_base`        | Mata uang dasar          |
| `is_active`      | Status aktif             |

**Default Currencies:** | Code | Name | Symbol | Is Base |
|------|--------------------|--------|---------| | IDR | Indonesian Rupiah | Rp
| true | | USD | US Dollar | $ | false | | EUR | Euro | € | false | | SGD |
Singapore Dollar | S$ | false |

---

### 4.7 Numbering (Penomoran Otomatis)

Konfigurasi penomoran dokumen otomatis.

| Type               | Pattern Example     | Reset   |
| ------------------ | ------------------- | ------- |
| Tidak Reset        | JV-00001            | Never   |
| Reset Setiap Tahun | JV-2026-00001       | Yearly  |
| Reset Setiap Bulan | JV-2026-01-00001    | Monthly |
| Reset Setiap Hari  | JV-2026-01-01-00001 | Daily   |

**Standard Numberings:** | Component | Name | Type |
|-----------|------------------------|-------------| | JV | Journal Voucher |
Reset/Tahun | | GL | General Ledger | Reset/Tahun | | IV | Customer Invoice |
Reset/Bulan | | BILL | Vendor Bill | Reset/Bulan | | CR | Cash Receipt |
Reset/Bulan | | CD | Cash Disbursement | Reset/Bulan | | SO | Sales Order |
Reset/Tahun | | PO | Purchase Order | Reset/Tahun |

---

## 5. Transaksi (Journal)

### 5.1 Journal Management

Fitur utama untuk mencatat jurnal umum (General Journal).

**Kolom Header:** | Field | Deskripsi | | --------------- |
---------------------------- | | `code` | Nomor jurnal (auto-generate) | |
`date` | Tanggal transaksi | | `description` | Keterangan jurnal | | `source_id`
| Sumber jurnal | | `period_id` | Periode akuntansi | | `status` |
Draft/Posted/Void | | `total_debit` | Total debit | | `total_credit` | Total
kredit |

**Kolom Detail (Lines):** | Field | Deskripsi | | --------------- |
---------------------------- | | `coa_id` | Akun yang di-debit/kredit | |
`description` | Keterangan baris | | `debit` | Jumlah debit | | `credit` |
Jumlah kredit | | `currency_id` | Mata uang (opsional) | | `exchange_rate` |
Kurs (jika bukan base curr.) |

| **Status Jurnal:**         | Status    | Icon                 | Deskripsi          | Aksi Available |
| -------------------------- | --------- | -------------------- | ------------------ | -------------- | ----------------- | --- | ----- |
| Draft                      | 📝        | Dapat diedit/dihapus | Edit, Delete, Post |                | Posted            | ✅  | Sudah |
| diposting, tidak bisa edit | Void only |                      | Void               | ❌             | Dibatalkan dengan |
| reversal                   | View only |

**Komponen:**

- `ComponentsJournal` - Halaman utama
- `JournalTable` - Tabel dengan filter status
- `ModalCreateJournal` - Form multi-line input
- `ModalViewJournal` - Detail view
- `JournalLineInput` - Komponen input detail lines

**Fitur:**

1. **Auto Balance Check** - Validasi debit = kredit
2. **Period Validation** - Hanya bisa post ke periode OPEN
3. **Auto Numbering** - Generate nomor jurnal otomatis
4. **Duplicate Check** - Cegah duplikasi via idempotency key
5. **Post Journal** - Ubah status Draft → Posted
6. **Void Journal** - Batalkan dengan jurnal reversal

**API Endpoints:** | Method | Endpoint | Deskripsi |
|--------|-----------------------------|--------------------| | GET |
`/api/v1/journal` | List all | | GET | `/api/v1/journal/:id` | Get by ID | | GET
| `/api/v1/journal/code/:code`| Get by code | | POST | `/api/v1/journal` |
Create (Draft) | | PUT | `/api/v1/journal/:id` | Update (Draft only)| | DELETE |
`/api/v1/journal/:id` | Delete (Draft only)| | POST | `/api/v1/journal/:id/post`
| Post journal | | POST | `/api/v1/journal/:id/void` | Void journal |

---

### 5.2 Record Expense

Interface sederhana untuk mencatat pengeluaran harian.

**Fitur:**

- Form input cepat tanpa perlu memilih akun lawan
- Auto-generate jurnal ke backend
- Cocok untuk petty cash, reimburse, dll.

---

## 6. Period Control

### 6.1 Fiscal Year (Tahun Fiskal)

Manajemen tahun buku perusahaan.

| Field        | Deskripsi                |
| ------------ | ------------------------ |
| `name`       | Nama tahun fiskal (2026) |
| `start_date` | Tanggal mulai            |
| `end_date`   | Tanggal akhir            |
| `status`     | Open/Closed/Archived     |
| `is_current` | Flag tahun berjalan      |

**Status:** | Status | Deskripsi |
|----------|----------------------------------------| | Open | Dapat digunakan
untuk transaksi | | Closed | Tutup buku, tidak bisa transaksi baru | | Archived
| Arsip, hanya untuk view |

---

### 6.2 Accounting Period (Periode Akuntansi)

Manajemen periode bulanan dalam tahun fiskal.

| Field            | Deskripsi                   |
| ---------------- | --------------------------- |
| `name`           | Nama periode (Januari 2026) |
| `period_number`  | Urutan periode (1-12)       |
| `start_date`     | Tanggal mulai               |
| `end_date`       | Tanggal akhir               |
| `fiscal_year_id` | Relasi ke Fiscal Year       |
| `status`         | Open/Closed/Locked          |

**Status Periode:** | Status | Deskripsi | Post Allowed |
|--------|-----------------------------------------|--------------| | Open |
Periode aktif, transaksi diizinkan | ✅ | | Closed | Tutup buku, perlu approval
untuk reopen | ❌ | | Locked | Terkunci permanen | ❌ |

**Komponen:**

- `ComponentsAccountingPeriod`
- `AccountingPeriodTable`
- `ModalClosePeriod` - Proses tutup periode
- `ModalReopenPeriod` - Buka kembali periode

**API Endpoints:** | Method | Endpoint | Deskripsi |
|--------|-----------------------------------|-----------------| | GET |
`/api/v1/accountingperiod` | List all | | GET | `/api/v1/accountingperiod/open`
| Get open period | | POST | `/api/v1/accountingperiod/:id/close` | Close period
| | POST | `/api/v1/accountingperiod/:id/reopen`| Reopen period|

---

### 6.3 Opening Balance (Saldo Awal)

Input saldo awal akun untuk periode pertama.

**Fitur:**

- Bulk input via form atau import
- Validasi total debit = total kredit
- Hanya untuk periode pertama tahun fiskal

---

### 6.4 End of Month (Tutup Buku)

Proses tutup buku akhir bulan.

**Proses:**

1. Kalkulasi closing balance semua akun
2. Validasi semua jurnal sudah Posted
3. Generate closing entries (jika diperlukan)
4. Update status periode → Closed
5. Generate opening balance untuk periode berikutnya

**Komponen:**

- `ComponentsEndOfMonth`
- `EndOfMonthTable` - Riwayat tutup buku
- `ModalEndOfMonth` - Wizard proses tutup buku

---

### 6.5 Budget Control

Pengendalian anggaran per akun per periode.

| Field               | Deskripsi                  |
| ------------------- | -------------------------- |
| `coa_id`            | Akun yang dianggarkan      |
| `period_id`         | Periode anggaran           |
| `budget_amount`     | Jumlah anggaran            |
| `actual_amount`     | Jumlah aktual (calculated) |
| `variance`          | Selisih anggaran           |
| `threshold_percent` | Batas peringatan (%)       |

**Fitur:**

- Alert jika aktual melebihi threshold
- Variance report per periode
- Budget vs Actual comparison

---

## 7. Accounting Reports

Semua laporan mengikuti pola yang sama:

1. **Input Modal** - Pilih periode/rentang tanggal
2. **Generate** - Fetch data dari API
3. **Display** - Tampilkan dalam format laporan resmi
4. **Export** - CSV, TXT, Print, PDF

### 7.1 General Ledger (Buku Besar)

Detail transaksi per akun dalam periode.

**Kolom:**

- Tanggal, Nomor Jurnal, Keterangan
- Debit, Kredit, Saldo Berjalan

**Filter:**

- Periode (dari - sampai)
- Akun (opsional, default: semua)

---

### 7.2 Trial Balance (Neraca Saldo)

Saldo semua akun pada tanggal tertentu.

**Kolom:**

- Nomor Akun, Nama Akun
- Debit, Kredit, Saldo

**Validasi:** Total Debit = Total Kredit

---

### 7.3 Balance Sheet (Neraca)

Laporan posisi keuangan: Aset, Kewajiban, Ekuitas.

**Format:**

```
ASSETS
  Current Assets
    1101001 - Cash                    xxx
    1101002 - Bank                    xxx
  Fixed Assets
    1201001 - Equipment               xxx
                            Total Assets: xxx

LIABILITIES
  Current Liabilities
    2101001 - Accounts Payable        xxx
                      Total Liabilities: xxx

EQUITY
  3101001 - Capital                   xxx
  3202001 - Retained Earnings         xxx
                            Total Equity: xxx

            TOTAL LIAB + EQUITY: xxx
```

---

### 7.4 Income Statement (Laba Rugi)

Laporan pendapatan dan beban periode tertentu.

**Format:**

```
REVENUE
  4101001 - Sales Revenue             xxx
                          Total Revenue: xxx

COST OF GOODS SOLD
  5101001 - COGS                      xxx
                              Gross Profit: xxx

OPERATING EXPENSES
  6101001 - Salary Expense            xxx
  6101002 - Rent Expense              xxx
                    Total Operating Exp: xxx

                    NET INCOME/LOSS: xxx
```

---

### 7.5 Cash Flow (Arus Kas)

Laporan arus kas: Operasi, Investasi, Pendanaan.

**Sections:**

1. **Operating Activities** - Cash from operations
2. **Investing Activities** - Asset purchases/sales
3. **Financing Activities** - Loans, equity

---

### 7.6 HPP (Harga Pokok Produksi)

Laporan biaya produksi untuk manufaktur.

---

### 7.7 Equity (Perubahan Ekuitas)

Laporan perubahan modal pemilik.

---

## 8. Manufacturing Cost

### 8.1 Account Calculation

Kalkulasi biaya utilitas (listrik, air, gas) untuk alokasi ke produksi.

| Field          | Deskripsi                  |
| -------------- | -------------------------- |
| `period_id`    | Periode kalkulasi          |
| `utility_type` | Jenis utilitas             |
| `rate`         | Tarif per unit             |
| `usage`        | Jumlah pemakaian           |
| `total_cost`   | Total biaya (rate × usage) |

---

### 8.2 Allocation of Production

Alokasi biaya overhead ke produk.

| Field                 | Deskripsi                 |
| --------------------- | ------------------------- |
| `production_order_id` | Order produksi            |
| `product_id`          | Produk yang dialokasi     |
| `allocated_cost`      | Jumlah biaya dialokasi    |
| `allocation_base`     | Basis alokasi (jam, unit) |

**Proses:**

1. Input total biaya overhead
2. Pilih basis alokasi (labor hours, machine hours, units)
3. Sistem kalkulasi alokasi per produk
4. Generate jurnal alokasi otomatis

---

## 9. State Management & Hooks

### Redux Store Slices

```typescript
// stores/generalLedgerStore.ts
interface GeneralLedgerState {
  // Reports data
  generalLedgerReport: GeneralLedgerReport | null;
  trialBalanceReport: TrialBalanceReport | null;
  balanceSheetReport: BalanceSheetReport | null;
  incomeStatementReport: IncomeStatementReport | null;
  cashFlowReport: CashFlowReport | null;

  // UI State
  selectedPeriod: AccountingPeriod | null;
  reportDateRange: { startDate: string; endDate: string } | null;
}
```

### Custom Hooks Pattern

```typescript
// hooks/general_ledger/journal/useCreateJournal.ts
export const useCreateJournal = () => {
  return useMutation({
    mutationFn: (data: CreateJournalRequest) =>
      api.post('/api/v1/journal', data),
    onSuccess: () => {
      queryClient.invalidateQueries(['journals']);
      toast.success('Journal created successfully');
    },
    onError: error => {
      toast.error(error.message);
    },
  });
};
```

---

## 10. Komponen Reusable

### DataTable

```tsx
<RenderDataTable
  columns={columns}
  data={data}
  isLoading={isLoading}
  pagination={true}
  sortable={true}
  searchable={true}
  actions={['edit', 'delete', 'view']}
/>
```

### Modal Form

```tsx
<ModalForm
  isOpen={isOpen}
  onClose={onClose}
  title='Create New COA'
  onSubmit={handleSubmit}
>
  <FormFields />
</ModalForm>
```

### COA Dropdown

```tsx
<CoaDropdown
  value={selectedCoa}
  onChange={setSelectedCoa}
  filterByType='AST' // Optional filter
  placeholder='Select Account'
/>
```

### Currency Input

```tsx
<CurrencyInput
  value={amount}
  onChange={setAmount}
  currency='IDR'
  decimalPlaces={2}
/>
```

---

## 11. API Integration

### Base Configuration

```typescript
// lib/api.ts
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - add auth headers
api.interceptors.request.use(config => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

### Response Format

```typescript
interface ApiResponse<T> {
  status: boolean;
  message: string;
  data: T;
  meta?: {
    page: number;
    per_page: number;
    total: number;
    total_pages: number;
  };
}
```

---

## 12. Permission & Access Control

### Permission Keys

| Permission           | Deskripsi                   |
| -------------------- | --------------------------- |
| `accounttype:read`   | Lihat account type          |
| `accounttype:write`  | Create/Update account type  |
| `accounttype:delete` | Delete account type         |
| `coa:read`           | Lihat COA                   |
| `coa:write`          | Create/Update COA           |
| `coa:delete`         | Delete COA                  |
| `journal:read`       | Lihat journal               |
| `journal:write`      | Create/Update journal       |
| `journal:post`       | Post journal                |
| `journal:void`       | Void journal                |
| `journal:delete`     | Delete journal              |
| `period:read`        | Lihat periode               |
| `period:write`       | Create/Update periode       |
| `period:close`       | Tutup periode               |
| `period:reopen`      | Buka kembali periode        |
| `report:gl`          | Akses General Ledger report |
| `report:tb`          | Akses Trial Balance         |
| `report:fs`          | Akses Financial Statements  |
| `report:cf`          | Akses Cash Flow             |

### Usage in Components

```tsx
<ProtectedRoute permission='journal:write'>
  <ButtonCreateJournal />
</ProtectedRoute>;

// atau
{
  hasPermission('journal:post') && <ButtonPostJournal onClick={handlePost} />;
}
```

---

## Appendix: UI/UX Guidelines

### Form Validation

- Required fields marked with red asterisk (\*)
- Real-time validation feedback
- Summary error message on submit failure

### Table Features

- Pagination dengan configurable page size
- Sortable columns
- Global search
- Column-specific filters
- Row selection untuk bulk actions

### Notifications

- Success: Green toast, auto-dismiss 3s
- Error: Red toast, persistent until dismissed
- Warning: Yellow toast, auto-dismiss 5s
- Confirmation: SweetAlert modal

---

## 13. STRATEGY IMPLEMENTATION AND TRACKER

Bagian ini berisi strategi implementasi dan checklist untuk mengimplementasikan
seluruh fitur General Ledger ke frontend.

### 13.1 Implementation Phases

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                      FRONTEND IMPLEMENTATION PHASES                          │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│   PHASE 1: Foundation & Setup                    [Week 1]                   │
│   ─────────────────────────────────────────────────────────────────────     │
│   • Project structure setup                                                  │
│   • API client configuration                                                 │
│   • Base components (DataTable, Modal, Form)                                │
│   • Type definitions                                                         │
│   • Permission hooks                                                         │
│                                                                              │
│   PHASE 2: Master Data (CRUD)                    [Week 2-3]                 │
│   ─────────────────────────────────────────────────────────────────────     │
│   • Account Type (read-only, seeded)                                        │
│   • COA Group                                                                │
│   • Chart of Accounts (COA)                                                 │
│   • Journal Source                                                           │
│   • Transaction Type                                                         │
│   • Currency                                                                 │
│   • Numbering                                                                │
│                                                                              │
│   PHASE 3: Core Transaction                      [Week 4-5]                 │
│   ─────────────────────────────────────────────────────────────────────     │
│   • Journal Management (Create, Edit, Delete)                               │
│   • Journal Posting & Voiding                                               │
│   • Record Expense (Quick Entry)                                            │
│                                                                              │
│   PHASE 4: Period Control                        [Week 6]                   │
│   ─────────────────────────────────────────────────────────────────────     │
│   • Fiscal Year                                                              │
│   • Accounting Period (Open/Close/Reopen)                                   │
│   • Opening Balance                                                          │
│   • End of Month (Closing)                                                  │
│   • Budget Control                                                           │
│                                                                              │
│   PHASE 5: Financial Reports                     [Week 7-8]                 │
│   ─────────────────────────────────────────────────────────────────────     │
│   • General Ledger Report                                                    │
│   • Trial Balance                                                            │
│   • Balance Sheet                                                            │
│   • Income Statement                                                         │
│   • Cash Flow                                                                │
│   • HPP & Equity                                                             │
│                                                                              │
│   PHASE 6: Manufacturing                         [Week 9]                   │
│   ─────────────────────────────────────────────────────────────────────     │
│   • Account Calculation                                                      │
│   • Allocation of Production                                                 │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

### 13.2 Phase 1: Foundation & Setup

#### 13.2.1 Types & Interfaces

**Path**: `src/types/general_ledger/`

| Task                              | File                   | Status |
| --------------------------------- | ---------------------- | ------ |
| [ ] Create AccountType types      | `account_type.ts`      | TODO   |
| [ ] Create CoaGroup types         | `coa_group.ts`         | TODO   |
| [ ] Create Coa types              | `coa.ts`               | TODO   |
| [ ] Create JournalSource types    | `journal_source.ts`    | TODO   |
| [ ] Create TransactionType types  | `transaction_type.ts`  | TODO   |
| [ ] Create Currency types         | `currency.ts`          | TODO   |
| [ ] Create Numbering types        | `numbering.ts`         | TODO   |
| [ ] Create Journal types          | `journal.ts`           | TODO   |
| [ ] Create JournalDetail types    | `journal_detail.ts`    | TODO   |
| [ ] Create FiscalYear types       | `fiscal_year.ts`       | TODO   |
| [ ] Create AccountingPeriod types | `accounting_period.ts` | TODO   |
| [ ] Create OpeningBalance types   | `opening_balance.ts`   | TODO   |
| [ ] Create ClosingBalance types   | `closing_balance.ts`   | TODO   |
| [ ] Create BudgetControl types    | `budget_control.ts`    | TODO   |
| [ ] Create Report types           | `reports.ts`           | TODO   |
| [ ] Create barrel export          | `index.ts`             | TODO   |

#### 13.2.2 API Hooks Base

**Path**: `src/hooks/general_ledger/`

| Task                              | File                  | Status |
| --------------------------------- | --------------------- | ------ |
| [ ] Create API client config      | `api-client.ts`       | TODO   |
| [ ] Create query keys constants   | `query-keys.ts`       | TODO   |
| [ ] Create base CRUD hook factory | `use-crud-factory.ts` | TODO   |

---

### 13.3 Phase 2: Master Data Implementation

#### 13.3.1 Account Type

**Status**: 🔴 TODO

| Task                                      | Path                                                                     | Priority |
| ----------------------------------------- | ------------------------------------------------------------------------ | -------- |
| [ ] Create page                           | `app/(dashboard)/general_ledger/account_type/page.tsx`                   | HIGH     |
| [ ] Create main component                 | `components/apps/general_ledger/account_type/component-account-type.tsx` | HIGH     |
| [ ] Create table component                | `components/apps/general_ledger/account_type/account-type-table.tsx`     | HIGH     |
| [ ] Create useGetAllAccountType hook      | `hooks/general_ledger/account_type/useGetAllAccountType.ts`              | HIGH     |
| [ ] Create useGetAccountTypeDropdown hook | `hooks/general_ledger/account_type/useGetAccountTypeDropdown.ts`         | MEDIUM   |

> **Note**: Account Types are seeded from backend. Frontend only needs READ
> operations.

---

#### 13.3.2 COA Group

**Status**: 🔴 TODO

| Task                                   | Path                                                                  | Priority |
| -------------------------------------- | --------------------------------------------------------------------- | -------- |
| [ ] Create page                        | `app/(dashboard)/general_ledger/coa_group/page.tsx`                   | HIGH     |
| [ ] Create main component              | `components/apps/general_ledger/coa_group/component-coa-group.tsx`    | HIGH     |
| [ ] Create table component             | `components/apps/general_ledger/coa_group/coa-group-table.tsx`        | HIGH     |
| [ ] Create modal create                | `components/apps/general_ledger/coa_group/modal-create-coa-group.tsx` | HIGH     |
| [ ] Create modal update                | `components/apps/general_ledger/coa_group/modal-update-coa-group.tsx` | HIGH     |
| [ ] Create useGetAllCoaGroup hook      | `hooks/general_ledger/coa_group/useGetAllCoaGroup.ts`                 | HIGH     |
| [ ] Create useGetCoaGroupById hook     | `hooks/general_ledger/coa_group/useGetCoaGroupById.ts`                | MEDIUM   |
| [ ] Create useGetCoaGroupDropdown hook | `hooks/general_ledger/coa_group/useGetCoaGroupDropdown.ts`            | HIGH     |
| [ ] Create useCreateCoaGroup hook      | `hooks/general_ledger/coa_group/useCreateCoaGroup.ts`                 | HIGH     |
| [ ] Create useUpdateCoaGroup hook      | `hooks/general_ledger/coa_group/useUpdateCoaGroup.ts`                 | HIGH     |
| [ ] Create useDeleteCoaGroup hook      | `hooks/general_ledger/coa_group/useDeleteCoaGroup.ts`                 | HIGH     |

---

#### 13.3.3 Chart of Accounts (COA)

**Status**: 🔴 TODO

| Task                              | Path                                                      | Priority |
| --------------------------------- | --------------------------------------------------------- | -------- |
| [ ] Create page                   | `app/(dashboard)/general_ledger/coa/page.tsx`             | HIGH     |
| [ ] Create main component         | `components/apps/general_ledger/coa/component-coa.tsx`    | HIGH     |
| [ ] Create table component        | `components/apps/general_ledger/coa/coa-table.tsx`        | HIGH     |
| [ ] Create modal create           | `components/apps/general_ledger/coa/modal-create-coa.tsx` | HIGH     |
| [ ] Create modal update           | `components/apps/general_ledger/coa/modal-update-coa.tsx` | HIGH     |
| [ ] Create recycle bin view       | `components/apps/general_ledger/coa/coa-recycle-bin.tsx`  | MEDIUM   |
| [ ] Create COA dropdown component | `components/apps/general_ledger/coa/coa-dropdown.tsx`     | HIGH     |
| [ ] Create useGetAllCoa hook      | `hooks/general_ledger/coa/useGetAllCoa.ts`                | HIGH     |
| [ ] Create useGetCoaById hook     | `hooks/general_ledger/coa/useGetCoaById.ts`               | MEDIUM   |
| [ ] Create useGetCoaByNumber hook | `hooks/general_ledger/coa/useGetCoaByNumber.ts`           | MEDIUM   |
| [ ] Create useGetCoaDropdown hook | `hooks/general_ledger/coa/useGetCoaDropdown.ts`           | HIGH     |
| [ ] Create useGetCoaByGroup hook  | `hooks/general_ledger/coa/useGetCoaByGroup.ts`            | MEDIUM   |
| [ ] Create useGetCoaByType hook   | `hooks/general_ledger/coa/useGetCoaByType.ts`             | MEDIUM   |
| [ ] Create useCreateCoa hook      | `hooks/general_ledger/coa/useCreateCoa.ts`                | HIGH     |
| [ ] Create useUpdateCoa hook      | `hooks/general_ledger/coa/useUpdateCoa.ts`                | HIGH     |
| [ ] Create useSoftDeleteCoa hook  | `hooks/general_ledger/coa/useSoftDeleteCoa.ts`            | HIGH     |
| [ ] Create useRestoreCoa hook     | `hooks/general_ledger/coa/useRestoreCoa.ts`               | MEDIUM   |
| [ ] Create useHardDeleteCoa hook  | `hooks/general_ledger/coa/useHardDeleteCoa.ts`            | LOW      |

---

#### 13.3.4 Journal Source

**Status**: 🔴 TODO

| Task                                        | Path                                                                            | Priority |
| ------------------------------------------- | ------------------------------------------------------------------------------- | -------- |
| [ ] Create page                             | `app/(dashboard)/general_ledger/journal_source/page.tsx`                        | MEDIUM   |
| [ ] Create main component                   | `components/apps/general_ledger/journal_source/component-journal-source.tsx`    | MEDIUM   |
| [ ] Create table component                  | `components/apps/general_ledger/journal_source/journal-source-table.tsx`        | MEDIUM   |
| [ ] Create modal create                     | `components/apps/general_ledger/journal_source/modal-create-journal-source.tsx` | MEDIUM   |
| [ ] Create modal update                     | `components/apps/general_ledger/journal_source/modal-update-journal-source.tsx` | MEDIUM   |
| [ ] Create useGetAllJournalSource hook      | `hooks/general_ledger/journal_source/useGetAllJournalSource.ts`                 | MEDIUM   |
| [ ] Create useGetJournalSourceDropdown hook | `hooks/general_ledger/journal_source/useGetJournalSourceDropdown.ts`            | HIGH     |
| [ ] Create CRUD hooks                       | `hooks/general_ledger/journal_source/*.ts`                                      | MEDIUM   |

---

#### 13.3.5 Transaction Type

**Status**: 🔴 TODO

| Task                           | Path                                                                             | Priority |
| ------------------------------ | -------------------------------------------------------------------------------- | -------- |
| [ ] Create page                | `app/(dashboard)/general_ledger/transaction_type/page.tsx`                       | MEDIUM   |
| [ ] Create main component      | `components/apps/general_ledger/transaction_type/component-transaction-type.tsx` | MEDIUM   |
| [ ] Create table component     | `components/apps/general_ledger/transaction_type/transactiontype-table.tsx`      | MEDIUM   |
| [ ] Create modal create/update | `components/apps/general_ledger/transaction_type/modal-*.tsx`                    | MEDIUM   |
| [ ] Create all hooks           | `hooks/general_ledger/transaction_type/*.ts`                                     | MEDIUM   |

---

#### 13.3.6 Currency

**Status**: 🔴 TODO

| Task                               | Path                                                             | Priority |
| ---------------------------------- | ---------------------------------------------------------------- | -------- |
| [ ] Create page                    | `app/(dashboard)/general_ledger/currency/page.tsx`               | MEDIUM   |
| [ ] Create main component          | `components/apps/general_ledger/currency/component-currency.tsx` | MEDIUM   |
| [ ] Create table component         | `components/apps/general_ledger/currency/currency-table.tsx`     | MEDIUM   |
| [ ] Create modal create/update     | `components/apps/general_ledger/currency/modal-*.tsx`            | MEDIUM   |
| [ ] Create currency dropdown       | `components/apps/general_ledger/currency/currency-dropdown.tsx`  | HIGH     |
| [ ] Create useGetBaseCurrency hook | `hooks/general_ledger/currency/useGetBaseCurrency.ts`            | HIGH     |
| [ ] Create all CRUD hooks          | `hooks/general_ledger/currency/*.ts`                             | MEDIUM   |

---

#### 13.3.7 Numbering

**Status**: 🔴 TODO

| Task                                  | Path                                                               | Priority |
| ------------------------------------- | ------------------------------------------------------------------ | -------- |
| [ ] Create page                       | `app/(dashboard)/general_ledger/numbering/page.tsx`                | MEDIUM   |
| [ ] Create main component             | `components/apps/general_ledger/numbering/component-numbering.tsx` | MEDIUM   |
| [ ] Create table component            | `components/apps/general_ledger/numbering/numbering-table.tsx`     | MEDIUM   |
| [ ] Create modal create/update        | `components/apps/general_ledger/numbering/modal-*.tsx`             | MEDIUM   |
| [ ] Create useGenerateNextNumber hook | `hooks/general_ledger/numbering/useGenerateNextNumber.ts`          | HIGH     |
| [ ] Create all CRUD hooks             | `hooks/general_ledger/numbering/*.ts`                              | MEDIUM   |

---

### 13.4 Phase 3: Core Transaction Implementation

#### 13.4.1 Journal Management

**Status**: 🔴 TODO

| Task                                  | Path                                                                         | Priority |
| ------------------------------------- | ---------------------------------------------------------------------------- | -------- |
| [ ] Create page                       | `app/(dashboard)/general_ledger/journal_management/page.tsx`                 | CRITICAL |
| [ ] Create main component             | `components/apps/general_ledger/journal_management/component-journal.tsx`    | CRITICAL |
| [ ] Create table component            | `components/apps/general_ledger/journal_management/journal-table.tsx`        | CRITICAL |
| [ ] Create modal create journal       | `components/apps/general_ledger/journal_management/modal-create-journal.tsx` | CRITICAL |
| [ ] Create modal view journal         | `components/apps/general_ledger/journal_management/modal-view-journal.tsx`   | HIGH     |
| [ ] Create modal update journal       | `components/apps/general_ledger/journal_management/modal-update-journal.tsx` | HIGH     |
| [ ] Create journal line input         | `components/apps/general_ledger/journal_management/journal-line-input.tsx`   | CRITICAL |
| [ ] Create journal status badge       | `components/apps/general_ledger/journal_management/journal-status-badge.tsx` | MEDIUM   |
| [ ] Create useGetAllJournal hook      | `hooks/general_ledger/journal/useGetAllJournal.ts`                           | CRITICAL |
| [ ] Create useGetJournalById hook     | `hooks/general_ledger/journal/useGetJournalById.ts`                          | HIGH     |
| [ ] Create useGetJournalByCode hook   | `hooks/general_ledger/journal/useGetJournalByCode.ts`                        | MEDIUM   |
| [ ] Create useGetJournalByPeriod hook | `hooks/general_ledger/journal/useGetJournalByPeriod.ts`                      | MEDIUM   |
| [ ] Create useCreateJournal hook      | `hooks/general_ledger/journal/useCreateJournal.ts`                           | CRITICAL |
| [ ] Create useUpdateJournal hook      | `hooks/general_ledger/journal/useUpdateJournal.ts`                           | HIGH     |
| [ ] Create useDeleteJournal hook      | `hooks/general_ledger/journal/useDeleteJournal.ts`                           | HIGH     |
| [ ] Create usePostJournal hook        | `hooks/general_ledger/journal/usePostJournal.ts`                             | CRITICAL |
| [ ] Create useVoidJournal hook        | `hooks/general_ledger/journal/useVoidJournal.ts`                             | HIGH     |
| [ ] Implement balance validation      | (within create modal)                                                        | CRITICAL |
| [ ] Implement period validation       | (within create modal)                                                        | CRITICAL |

---

#### 13.4.2 Record Expense

**Status**: 🔴 TODO

| Task                        | Path                                                                         | Priority |
| --------------------------- | ---------------------------------------------------------------------------- | -------- |
| [ ] Create page             | `app/(dashboard)/general_ledger/record_expense/page.tsx`                     | MEDIUM   |
| [ ] Create main component   | `components/apps/general_ledger/record_expense/component-record-expense.tsx` | MEDIUM   |
| [ ] Create table component  | `components/apps/general_ledger/record_expense/record-expense-table.tsx`     | MEDIUM   |
| [ ] Create quick entry form | `components/apps/general_ledger/record_expense/record-expense-form.tsx`      | MEDIUM   |
| [ ] Create all hooks        | `hooks/general_ledger/record_expense/*.ts`                                   | MEDIUM   |

---

### 13.5 Phase 4: Period Control Implementation

#### 13.5.1 Fiscal Year

**Status**: 🔴 TODO

| Task                                    | Path                                                                      | Priority |
| --------------------------------------- | ------------------------------------------------------------------------- | -------- |
| [ ] Create page                         | `app/(dashboard)/general_ledger/fiscal_year/page.tsx`                     | HIGH     |
| [ ] Create main component               | `components/apps/general_ledger/fiscal_year/component-fiscal-year.tsx`    | HIGH     |
| [ ] Create table component              | `components/apps/general_ledger/fiscal_year/fiscal-year-table.tsx`        | HIGH     |
| [ ] Create modal create                 | `components/apps/general_ledger/fiscal_year/modal-create-fiscal-year.tsx` | HIGH     |
| [ ] Create modal close year             | `components/apps/general_ledger/fiscal_year/modal-close-fiscal-year.tsx`  | MEDIUM   |
| [ ] Create useGetCurrentFiscalYear hook | `hooks/general_ledger/fiscal_year/useGetCurrentFiscalYear.ts`             | HIGH     |
| [ ] Create useCloseFiscalYear hook      | `hooks/general_ledger/fiscal_year/useCloseFiscalYear.ts`                  | MEDIUM   |
| [ ] Create all CRUD hooks               | `hooks/general_ledger/fiscal_year/*.ts`                                   | HIGH     |

---

#### 13.5.2 Accounting Period

**Status**: 🔴 TODO

| Task                             | Path                                                                               | Priority |
| -------------------------------- | ---------------------------------------------------------------------------------- | -------- |
| [ ] Create page                  | `app/(dashboard)/general_ledger/accounting_period/page.tsx`                        | CRITICAL |
| [ ] Create main component        | `components/apps/general_ledger/accounting_period/component-accounting-period.tsx` | CRITICAL |
| [ ] Create table component       | `components/apps/general_ledger/accounting_period/accounting-period-table.tsx`     | CRITICAL |
| [ ] Create modal close period    | `components/apps/general_ledger/accounting_period/modal-close-period.tsx`          | HIGH     |
| [ ] Create modal reopen period   | `components/apps/general_ledger/accounting_period/modal-reopen-period.tsx`         | MEDIUM   |
| [ ] Create period status badge   | `components/apps/general_ledger/accounting_period/period-status-badge.tsx`         | MEDIUM   |
| [ ] Create useGetOpenPeriod hook | `hooks/general_ledger/accounting_period/useGetOpenPeriod.ts`                       | CRITICAL |
| [ ] Create useClosePeriod hook   | `hooks/general_ledger/accounting_period/useClosePeriod.ts`                         | HIGH     |
| [ ] Create useReopenPeriod hook  | `hooks/general_ledger/accounting_period/useReopenPeriod.ts`                        | MEDIUM   |
| [ ] Create all CRUD hooks        | `hooks/general_ledger/accounting_period/*.ts`                                      | HIGH     |

---

#### 13.5.3 Opening Balance

**Status**: 🔴 TODO

| Task                                        | Path                                                                              | Priority |
| ------------------------------------------- | --------------------------------------------------------------------------------- | -------- |
| [ ] Create page                             | `app/(dashboard)/general_ledger/opening_balance/page.tsx`                         | HIGH     |
| [ ] Create main component                   | `components/apps/general_ledger/opening_balance/component-opening-balance.tsx`    | HIGH     |
| [ ] Create table component                  | `components/apps/general_ledger/opening_balance/opening-balance-table.tsx`        | HIGH     |
| [ ] Create bulk input form                  | `components/apps/general_ledger/opening_balance/opening-balance-bulk-input.tsx`   | HIGH     |
| [ ] Create import modal                     | `components/apps/general_ledger/opening_balance/modal-import-opening-balance.tsx` | MEDIUM   |
| [ ] Create useBulkCreateOpeningBalance hook | `hooks/general_ledger/opening_balance/useBulkCreateOpeningBalance.ts`             | HIGH     |
| [ ] Create all CRUD hooks                   | `hooks/general_ledger/opening_balance/*.ts`                                       | HIGH     |

---

#### 13.5.4 End of Month (Closing)

**Status**: 🔴 TODO

| Task                                         | Path                                                                     | Priority |
| -------------------------------------------- | ------------------------------------------------------------------------ | -------- |
| [ ] Create page                              | `app/(dashboard)/general_ledger/end_of_month/page.tsx`                   | HIGH     |
| [ ] Create main component                    | `components/apps/general_ledger/end_of_month/component-end-of-month.tsx` | HIGH     |
| [ ] Create table component                   | `components/apps/general_ledger/end_of_month/end-of-month-table.tsx`     | HIGH     |
| [ ] Create closing wizard modal              | `components/apps/general_ledger/end_of_month/modal-closing-wizard.tsx`   | HIGH     |
| [ ] Create useCalculateClosingBalance hook   | `hooks/general_ledger/closing_balance/useCalculateClosingBalance.ts`     | HIGH     |
| [ ] Create useGetClosingBalanceByPeriod hook | `hooks/general_ledger/closing_balance/useGetClosingBalanceByPeriod.ts`   | HIGH     |

---

#### 13.5.5 Budget Control

**Status**: 🔴 TODO

| Task                                 | Path                                                                         | Priority |
| ------------------------------------ | ---------------------------------------------------------------------------- | -------- |
| [ ] Create page                      | `app/(dashboard)/general_ledger/budget_control/page.tsx`                     | MEDIUM   |
| [ ] Create main component            | `components/apps/general_ledger/budget_control/component-budget-control.tsx` | MEDIUM   |
| [ ] Create table component           | `components/apps/general_ledger/budget_control/budget-control-table.tsx`     | MEDIUM   |
| [ ] Create modal create/update       | `components/apps/general_ledger/budget_control/modal-*.tsx`                  | MEDIUM   |
| [ ] Create variance report view      | `components/apps/general_ledger/budget_control/budget-variance-report.tsx`   | MEDIUM   |
| [ ] Create useGetVarianceReport hook | `hooks/general_ledger/budget_control/useGetVarianceReport.ts`                | MEDIUM   |
| [ ] Create all CRUD hooks            | `hooks/general_ledger/budget_control/*.ts`                                   | MEDIUM   |

---

### 13.6 Phase 5: Financial Reports Implementation

#### Report Component Pattern

All report pages follow this pattern:

```tsx
// Pattern for all report pages
const ReportPage = () => {
  const [dateRange, setDateRange] = useState(null);
  const { data, isLoading, refetch } = useGetReport(dateRange);

  return (
    <>
      <ModalInputDateRange onSubmit={range => setDateRange(range)} />
      <ReportViewer data={data} isLoading={isLoading} />
      <ExportActions data={data} />
    </>
  );
};
```

---

#### 13.6.1 General Ledger Report

**Status**: 🔴 TODO

| Task                                      | Path                                                                              | Priority |
| ----------------------------------------- | --------------------------------------------------------------------------------- | -------- |
| [ ] Create page                           | `app/(dashboard)/accounting_report/general_ledger/page.tsx`                       | CRITICAL |
| [ ] Create main component                 | `components/apps/accounting_report/general_ledger/component-general-ledger.tsx`   | CRITICAL |
| [ ] Create input modal                    | `components/apps/accounting_report/general_ledger/modal-input-general-ledger.tsx` | CRITICAL |
| [ ] Create report viewer                  | `components/apps/accounting_report/general_ledger/general-ledger-viewer.tsx`      | CRITICAL |
| [ ] Create export actions                 | `components/apps/accounting_report/general_ledger/general-ledger-export.tsx`      | HIGH     |
| [ ] Create useGetGeneralLedgerReport hook | `hooks/general_ledger/reports/useGetGeneralLedgerReport.ts`                       | CRITICAL |

---

#### 13.6.2 Trial Balance

**Status**: 🔴 TODO

| Task                                     | Path                                                                            | Priority |
| ---------------------------------------- | ------------------------------------------------------------------------------- | -------- |
| [ ] Create page                          | `app/(dashboard)/accounting_report/trial_balance/page.tsx`                      | CRITICAL |
| [ ] Create main component                | `components/apps/accounting_report/trial_balance/component-trial-balance.tsx`   | CRITICAL |
| [ ] Create input modal                   | `components/apps/accounting_report/trial_balance/modal-input-trial-balance.tsx` | CRITICAL |
| [ ] Create report viewer                 | `components/apps/accounting_report/trial_balance/trial-balance-viewer.tsx`      | CRITICAL |
| [ ] Create useGetTrialBalanceReport hook | `hooks/general_ledger/reports/useGetTrialBalanceReport.ts`                      | CRITICAL |

---

#### 13.6.3 Balance Sheet

**Status**: 🔴 TODO

| Task                                     | Path                                                                            | Priority |
| ---------------------------------------- | ------------------------------------------------------------------------------- | -------- |
| [ ] Create page                          | `app/(dashboard)/accounting_report/balance_sheet/page.tsx`                      | CRITICAL |
| [ ] Create main component                | `components/apps/accounting_report/balance_sheet/component-balance-sheet.tsx`   | CRITICAL |
| [ ] Create input modal                   | `components/apps/accounting_report/balance_sheet/modal-input-balance-sheet.tsx` | CRITICAL |
| [ ] Create report viewer                 | `components/apps/accounting_report/balance_sheet/balance-sheet-viewer.tsx`      | CRITICAL |
| [ ] Create useGetBalanceSheetReport hook | `hooks/general_ledger/reports/useGetBalanceSheetReport.ts`                      | CRITICAL |

---

#### 13.6.4 Income Statement

**Status**: 🔴 TODO

| Task                                        | Path                                                                                  | Priority |
| ------------------------------------------- | ------------------------------------------------------------------------------------- | -------- |
| [ ] Create page                             | `app/(dashboard)/accounting_report/income_statement/page.tsx`                         | CRITICAL |
| [ ] Create main component                   | `components/apps/accounting_report/income_statement/component-income-statement.tsx`   | CRITICAL |
| [ ] Create input modal                      | `components/apps/accounting_report/income_statement/modal-input-income-statement.tsx` | CRITICAL |
| [ ] Create report viewer                    | `components/apps/accounting_report/income_statement/income-statement-viewer.tsx`      | CRITICAL |
| [ ] Create useGetIncomeStatementReport hook | `hooks/general_ledger/reports/useGetIncomeStatementReport.ts`                         | CRITICAL |

---

#### 13.6.5 Cash Flow

**Status**: 🔴 TODO

| Task                                 | Path                                                                    | Priority |
| ------------------------------------ | ----------------------------------------------------------------------- | -------- |
| [ ] Create page                      | `app/(dashboard)/accounting_report/cash_flow/page.tsx`                  | HIGH     |
| [ ] Create main component            | `components/apps/accounting_report/cash_flow/component-cash-flow.tsx`   | HIGH     |
| [ ] Create input modal               | `components/apps/accounting_report/cash_flow/modal-input-cash-flow.tsx` | HIGH     |
| [ ] Create report viewer             | `components/apps/accounting_report/cash_flow/cash-flow-viewer.tsx`      | HIGH     |
| [ ] Create useGetCashFlowReport hook | `hooks/general_ledger/reports/useGetCashFlowReport.ts`                  | HIGH     |

---

#### 13.6.6 HPP & Equity

**Status**: 🔴 TODO

| Task                                | Path                                         | Priority |
| ----------------------------------- | -------------------------------------------- | -------- |
| [ ] Create HPP page & components    | `app/(dashboard)/accounting_report/hpp/*`    | MEDIUM   |
| [ ] Create Equity page & components | `app/(dashboard)/accounting_report/equity/*` | MEDIUM   |
| [ ] Create report hooks             | `hooks/general_ledger/reports/*.ts`          | MEDIUM   |

---

### 13.7 Phase 6: Manufacturing Implementation

#### 13.7.1 Account Calculation

**Status**: 🔴 TODO

| Task                      | Path                                                                                   | Priority |
| ------------------------- | -------------------------------------------------------------------------------------- | -------- |
| [ ] Create page           | `app/(dashboard)/general_ledger/account_calculation/page.tsx`                          | MEDIUM   |
| [ ] Create main component | `components/apps/general_ledger/account_calculation/component-account-calculation.tsx` | MEDIUM   |
| [ ] Create table & modals | `components/apps/general_ledger/account_calculation/*.tsx`                             | MEDIUM   |
| [ ] Create all hooks      | `hooks/general_ledger/account_calculation/*.ts`                                        | MEDIUM   |

---

#### 13.7.2 Allocation of Production

**Status**: 🔴 TODO

| Task                         | Path                                                                               | Priority |
| ---------------------------- | ---------------------------------------------------------------------------------- | -------- |
| [ ] Create page              | `app/(dashboard)/general_ledger/allocation_of_production/page.tsx`                 | MEDIUM   |
| [ ] Create main component    | `components/apps/general_ledger/allocation_of_production/component-allocation.tsx` | MEDIUM   |
| [ ] Create table & modals    | `components/apps/general_ledger/allocation_of_production/*.tsx`                    | MEDIUM   |
| [ ] Create allocation wizard | `components/apps/general_ledger/allocation_of_production/allocation-wizard.tsx`    | MEDIUM   |
| [ ] Create all hooks         | `hooks/general_ledger/allocation_of_production/*.ts`                               | MEDIUM   |

---

### 13.8 Progress Summary

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         IMPLEMENTATION PROGRESS                              │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│   Phase 1: Foundation            [ ] 0/16 tasks                             │
│   ───────────────────────────────────────────────                           │
│   Types & Interfaces             ░░░░░░░░░░░░░░░░░░░░  0%                   │
│   API Hooks Base                 ░░░░░░░░░░░░░░░░░░░░  0%                   │
│                                                                              │
│   Phase 2: Master Data           [ ] 0/50+ tasks                            │
│   ───────────────────────────────────────────────────                       │
│   Account Type                   ░░░░░░░░░░░░░░░░░░░░  0%                   │
│   COA Group                      ░░░░░░░░░░░░░░░░░░░░  0%                   │
│   Chart of Accounts              ░░░░░░░░░░░░░░░░░░░░  0%                   │
│   Journal Source                 ░░░░░░░░░░░░░░░░░░░░  0%                   │
│   Transaction Type               ░░░░░░░░░░░░░░░░░░░░  0%                   │
│   Currency                       ░░░░░░░░░░░░░░░░░░░░  0%                   │
│   Numbering                      ░░░░░░░░░░░░░░░░░░░░  0%                   │
│                                                                              │
│   Phase 3: Transaction           [ ] 0/25+ tasks                            │
│   ───────────────────────────────────────────────────                       │
│   Journal Management             ░░░░░░░░░░░░░░░░░░░░  0%                   │
│   Record Expense                 ░░░░░░░░░░░░░░░░░░░░  0%                   │
│                                                                              │
│   Phase 4: Period Control        [ ] 0/35+ tasks                            │
│   ───────────────────────────────────────────────────                       │
│   Fiscal Year                    ░░░░░░░░░░░░░░░░░░░░  0%                   │
│   Accounting Period              ░░░░░░░░░░░░░░░░░░░░  0%                   │
│   Opening Balance                ░░░░░░░░░░░░░░░░░░░░  0%                   │
│   End of Month                   ░░░░░░░░░░░░░░░░░░░░  0%                   │
│   Budget Control                 ░░░░░░░░░░░░░░░░░░░░  0%                   │
│                                                                              │
│   Phase 5: Reports               [ ] 0/30+ tasks                            │
│   ───────────────────────────────────────────────────                       │
│   General Ledger                 ░░░░░░░░░░░░░░░░░░░░  0%                   │
│   Trial Balance                  ░░░░░░░░░░░░░░░░░░░░  0%                   │
│   Balance Sheet                  ░░░░░░░░░░░░░░░░░░░░  0%                   │
│   Income Statement               ░░░░░░░░░░░░░░░░░░░░  0%                   │
│   Cash Flow                      ░░░░░░░░░░░░░░░░░░░░  0%                   │
│   HPP & Equity                   ░░░░░░░░░░░░░░░░░░░░  0%                   │
│                                                                              │
│   Phase 6: Manufacturing         [ ] 0/15+ tasks                            │
│   ───────────────────────────────────────────────────                       │
│   Account Calculation            ░░░░░░░░░░░░░░░░░░░░  0%                   │
│   Allocation of Production       ░░░░░░░░░░░░░░░░░░░░  0%                   │
│                                                                              │
│   ═══════════════════════════════════════════════════════════════════════   │
│   TOTAL PROGRESS                 ░░░░░░░░░░░░░░░░░░░░  0%                   │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

### 13.9 Priority Legend

| Priority    | Description                            | Timeline |
| ----------- | -------------------------------------- | -------- |
| 🔴 CRITICAL | Core functionality, blocks other tasks | Week 1-2 |
| 🟠 HIGH     | Important features, required for MVP   | Week 3-5 |
| 🟡 MEDIUM   | Standard features, can be deferred     | Week 6-8 |
| 🟢 LOW      | Nice-to-have, future enhancement       | Post-MVP |

---

### 13.10 Quick Start Commands

```bash
# Create new component
npx plop component general_ledger/coa

# Create new hook
npx plop hook general_ledger/coa/useGetAllCoa

# Generate types from API
npm run generate:types

# Run development server
npm run dev

# Run tests
npm run test
```

---

_Dokumen ini adalah panduan lengkap untuk implementasi frontend General Ledger.
Update terakhir: 1 Januari 2026._
