# ERP Financial System - Technical Documentation

## Referensi Lengkap Modul General Ledger & Akuntansi

> **Dokumen Versi:** 1.0  
> **Terakhir Diperbarui:** 19 Januari 2026  
> **Referensi ERD:** [database.md](./database.md)

---

## Daftar Isi

1. [Account Types (Tipe Akun)](#1-account-types-tipe-akun)
2. [GL Accounts (Chart of Accounts)](#2-gl-accounts-chart-of-accounts)
3. [Transaction Types (Tipe Transaksi)](#3-transaction-types-tipe-transaksi)
4. [Currencies (Mata Uang)](#4-currencies-mata-uang)
5. [Transaction Numbering (Penomoran Otomatis)](#5-transaction-numbering-penomoran-otomatis)
6. [Expense Accrual (Pencatatan Beban)](#6-expense-accrual-pencatatan-beban)
7. [Journal Voucher (Jurnal Umum)](#7-journal-voucher-jurnal-umum)
8. [Budget Management (Anggaran)](#8-budget-management-anggaran)
9. [Period End (Proses Akhir Bulan)](#9-period-end-proses-akhir-bulan)
10. [Reports (Laporan)](#10-reports-laporan)
11. [Cross-Reference: ERD to Module Mapping](#11-cross-reference-erd-to-module-mapping)
12. [Appendix: Validasi & Business Rules](#12-appendix-validasi--business-rules)

---

## 1. Account Types (Tipe Akun)

### 1.1 Relasi dengan ERD

> **Tabel di ERD:** `account_types`  
> **Relasi:** `account_types ||--|{ gl_accounts : defines`

### 1.2 Struktur Data: Tabel `account_types`

```sql
CREATE TABLE account_types (
    -- ID menggunakan String agar mudah dibaca developer (Human Readable ID)
    id VARCHAR(50) PRIMARY KEY,

    -- Nama Tampilan di UI (Bahasa Indonesia sesuai Accurate)
    name_id VARCHAR(100) NOT NULL,

    -- Kategori Laporan: BALANCE_SHEET (Neraca) atau INCOME_STATEMENT (Laba Rugi)
    report_type VARCHAR(20) NOT NULL CHECK (report_type IN ('BALANCE_SHEET', 'INCOME_STATEMENT')),

    -- Saldo Normal: DEBIT atau CREDIT
    normal_balance VARCHAR(10) NOT NULL CHECK (normal_balance IN ('DEBIT', 'CREDIT')),

    -- Logic: Apakah akun tipe ini boleh punya mata uang asing (USD/SGD)?
    allow_multicurrency BOOLEAN DEFAULT FALSE,

    -- Logic: Apakah jurnal ke tipe ini WAJIB memilih subjek (Customer/Vendor)?
    -- Values: 'NONE', 'CUSTOMER', 'VENDOR', 'ITEM', 'FIXED_ASSET'
    subledger_requirement VARCHAR(20) DEFAULT 'NONE',

    -- Logic: Apakah tipe ini muncul di modul Rekonsiliasi Bank & Pembayaran?
    is_cash_bank BOOLEAN DEFAULT FALSE,

    -- Logic: Apakah saldo akun ini di-nol-kan (reset) saat Tutup Buku Tahunan?
    is_closed_at_year_end BOOLEAN DEFAULT FALSE
);
```

### 1.3 Data Seed: Account Types (Sesuai Accurate Online)

#### A. Kelompok NERACA (Balance Sheet)

```sql
-- ==========================================
-- A. KELOMPOK NERACA (BALANCE SHEET)
-- ==========================================

-- 1. Kas & Bank
INSERT INTO account_types (id, name_id, report_type, normal_balance, allow_multicurrency, subledger_requirement, is_cash_bank, is_closed_at_year_end)
VALUES ('CASH_BANK', 'Kas & Bank', 'BALANCE_SHEET', 'DEBIT', TRUE, 'NONE', TRUE, FALSE);
-- Alasan: Bisa USD (Multicurrency), muncul di modul Pembayaran (is_cash_bank=TRUE).

-- 2. Piutang Usaha
INSERT INTO account_types (id, name_id, report_type, normal_balance, allow_multicurrency, subledger_requirement, is_cash_bank, is_closed_at_year_end)
VALUES ('ACCOUNT_RECEIVABLE', 'Piutang Usaha', 'BALANCE_SHEET', 'DEBIT', TRUE, 'CUSTOMER', FALSE, FALSE);
-- Alasan: Wajib pilih Pelanggan (subledger=CUSTOMER), invoice bisa valas (Multicurrency).

-- 3. Persediaan
INSERT INTO account_types (id, name_id, report_type, normal_balance, allow_multicurrency, subledger_requirement, is_cash_bank, is_closed_at_year_end)
VALUES ('INVENTORY', 'Persediaan', 'BALANCE_SHEET', 'DEBIT', FALSE, 'NONE', FALSE, FALSE);
-- Alasan: Nilai stok di GL selalu Base Currency (IDR). Detail barang ada di modul Item, bukan subledger akun.

-- 4. Aset Lancar Lainnya
INSERT INTO account_types (id, name_id, report_type, normal_balance, allow_multicurrency, subledger_requirement, is_cash_bank, is_closed_at_year_end)
VALUES ('OTHER_CURRENT_ASSET', 'Aset Lancar Lainnya', 'BALANCE_SHEET', 'DEBIT', FALSE, 'NONE', FALSE, FALSE);
-- Contoh: Sewa Dibayar Dimuka, PPN Masukan. Umumnya IDR.

-- 5. Aset Tetap
INSERT INTO account_types (id, name_id, report_type, normal_balance, allow_multicurrency, subledger_requirement, is_cash_bank, is_closed_at_year_end)
VALUES ('FIXED_ASSET', 'Aset Tetap', 'BALANCE_SHEET', 'DEBIT', FALSE, 'FIXED_ASSET', FALSE, FALSE);
-- Alasan: Terintegrasi modul Aset Tetap.

-- 6. Akumulasi Penyusutan
INSERT INTO account_types (id, name_id, report_type, normal_balance, allow_multicurrency, subledger_requirement, is_cash_bank, is_closed_at_year_end)
VALUES ('ACCUMULATED_DEPRECIATION', 'Akumulasi Penyusutan', 'BALANCE_SHEET', 'CREDIT', FALSE, 'FIXED_ASSET', FALSE, FALSE);
-- Alasan: Contra-account untuk aset tetap.

-- 7. Aset Lainnya
INSERT INTO account_types (id, name_id, report_type, normal_balance, allow_multicurrency, subledger_requirement, is_cash_bank, is_closed_at_year_end)
VALUES ('OTHER_ASSET', 'Aset Lainnya', 'BALANCE_SHEET', 'DEBIT', FALSE, 'NONE', FALSE, FALSE);
-- Contoh: Goodwill, Lisensi jangka panjang.

-- 8. Utang Usaha
INSERT INTO account_types (id, name_id, report_type, normal_balance, allow_multicurrency, subledger_requirement, is_cash_bank, is_closed_at_year_end)
VALUES ('ACCOUNT_PAYABLE', 'Utang Usaha', 'BALANCE_SHEET', 'CREDIT', TRUE, 'VENDOR', FALSE, FALSE);
-- Alasan: Wajib pilih Pemasok (subledger=VENDOR), tagihan bisa valas.

-- 9. Kewajiban Jangka Pendek
INSERT INTO account_types (id, name_id, report_type, normal_balance, allow_multicurrency, subledger_requirement, is_cash_bank, is_closed_at_year_end)
VALUES ('OTHER_CURRENT_LIABILITY', 'Kewajiban Jangka Pendek', 'BALANCE_SHEET', 'CREDIT', TRUE, 'NONE', FALSE, FALSE);
-- Alasan: Hutang Gaji, Hutang Pajak. Bisa valas (misal hutang jangka pendek ke holding di LN).

-- 10. Kewajiban Jangka Panjang
INSERT INTO account_types (id, name_id, report_type, normal_balance, allow_multicurrency, subledger_requirement, is_cash_bank, is_closed_at_year_end)
VALUES ('LONG_TERM_LIABILITY', 'Kewajiban Jangka Panjang', 'BALANCE_SHEET', 'CREDIT', TRUE, 'NONE', FALSE, FALSE);
-- Contoh: Utang Bank > 1 tahun (KI/KPR).

-- 11. Modal (Ekuitas)
INSERT INTO account_types (id, name_id, report_type, normal_balance, allow_multicurrency, subledger_requirement, is_cash_bank, is_closed_at_year_end)
VALUES ('EQUITY', 'Modal', 'BALANCE_SHEET', 'CREDIT', FALSE, 'NONE', FALSE, FALSE);
-- Contoh: Modal Disetor, Laba Ditahan.
```

#### B. Kelompok LABA RUGI (Income Statement)

```sql
-- ==========================================
-- B. KELOMPOK LABA RUGI (INCOME STATEMENT)
-- ==========================================
-- Note: Semua akun di bawah ini di-reset (close) saat tutup tahun.

-- 12. Pendapatan
INSERT INTO account_types (id, name_id, report_type, normal_balance, allow_multicurrency, subledger_requirement, is_cash_bank, is_closed_at_year_end)
VALUES ('REVENUE', 'Pendapatan', 'INCOME_STATEMENT', 'CREDIT', FALSE, 'NONE', FALSE, TRUE);
-- Alasan: Di GL Accurate, Pendapatan selalu tercatat dalam Base Currency (IDR) sesuai kurs saat transaksi.

-- 13. Beban Pokok Penjualan (HPP)
INSERT INTO account_types (id, name_id, report_type, normal_balance, allow_multicurrency, subledger_requirement, is_cash_bank, is_closed_at_year_end)
VALUES ('COGS', 'Beban Pokok Penjualan', 'INCOME_STATEMENT', 'DEBIT', FALSE, 'NONE', FALSE, TRUE);

-- 14. Beban Operasional
INSERT INTO account_types (id, name_id, report_type, normal_balance, allow_multicurrency, subledger_requirement, is_cash_bank, is_closed_at_year_end)
VALUES ('EXPENSE', 'Beban', 'INCOME_STATEMENT', 'DEBIT', FALSE, 'NONE', FALSE, TRUE);

-- 15. Beban Lainnya
INSERT INTO account_types (id, name_id, report_type, normal_balance, allow_multicurrency, subledger_requirement, is_cash_bank, is_closed_at_year_end)
VALUES ('OTHER_EXPENSE', 'Beban Lainnya', 'INCOME_STATEMENT', 'DEBIT', FALSE, 'NONE', FALSE, TRUE);
-- Contoh: Rugi Selisih Kurs, Admin Bank.

-- 16. Pendapatan Lainnya
INSERT INTO account_types (id, name_id, report_type, normal_balance, allow_multicurrency, subledger_requirement, is_cash_bank, is_closed_at_year_end)
VALUES ('OTHER_INCOME', 'Pendapatan Lainnya', 'INCOME_STATEMENT', 'CREDIT', FALSE, 'NONE', FALSE, TRUE);
-- Contoh: Jasa Giro, Laba Selisih Kurs.
```

### 1.4 Tabel Ringkasan Account Types

| ID                         | Nama (ID)                | Report Type      | Saldo Normal | Multi-Currency | Subledger   | Is Cash/Bank | Year-End Close |
| :------------------------- | :----------------------- | :--------------- | :----------- | :------------- | :---------- | :----------- | :------------- |
| `CASH_BANK`                | Kas & Bank               | Balance Sheet    | DEBIT        | ✅             | NONE        | ✅           | ❌             |
| `ACCOUNT_RECEIVABLE`       | Piutang Usaha            | Balance Sheet    | DEBIT        | ✅             | CUSTOMER    | ❌           | ❌             |
| `INVENTORY`                | Persediaan               | Balance Sheet    | DEBIT        | ❌             | NONE        | ❌           | ❌             |
| `OTHER_CURRENT_ASSET`      | Aset Lancar Lainnya      | Balance Sheet    | DEBIT        | ❌             | NONE        | ❌           | ❌             |
| `FIXED_ASSET`              | Aset Tetap               | Balance Sheet    | DEBIT        | ❌             | FIXED_ASSET | ❌           | ❌             |
| `ACCUMULATED_DEPRECIATION` | Akumulasi Penyusutan     | Balance Sheet    | CREDIT       | ❌             | FIXED_ASSET | ❌           | ❌             |
| `OTHER_ASSET`              | Aset Lainnya             | Balance Sheet    | DEBIT        | ❌             | NONE        | ❌           | ❌             |
| `ACCOUNT_PAYABLE`          | Utang Usaha              | Balance Sheet    | CREDIT       | ✅             | VENDOR      | ❌           | ❌             |
| `OTHER_CURRENT_LIABILITY`  | Kewajiban Jangka Pendek  | Balance Sheet    | CREDIT       | ✅             | NONE        | ❌           | ❌             |
| `LONG_TERM_LIABILITY`      | Kewajiban Jangka Panjang | Balance Sheet    | CREDIT       | ✅             | NONE        | ❌           | ❌             |
| `EQUITY`                   | Modal                    | Balance Sheet    | CREDIT       | ❌             | NONE        | ❌           | ❌             |
| `REVENUE`                  | Pendapatan               | Income Statement | CREDIT       | ❌             | NONE        | ❌           | ✅             |
| `COGS`                     | HPP                      | Income Statement | DEBIT        | ❌             | NONE        | ❌           | ✅             |
| `EXPENSE`                  | Beban                    | Income Statement | DEBIT        | ❌             | NONE        | ❌           | ✅             |
| `OTHER_EXPENSE`            | Beban Lainnya            | Income Statement | DEBIT        | ❌             | NONE        | ❌           | ✅             |
| `OTHER_INCOME`             | Pendapatan Lainnya       | Income Statement | CREDIT       | ❌             | NONE        | ❌           | ✅             |

### 1.5 Penjelasan Logic Kredibilitas Data

#### 1.5.1 Kenapa `INVENTORY` (Persediaan) `allow_multicurrency = FALSE`?

Meskipun Anda membeli barang impor dengan USD, di Accurate (dan standar
akuntansi Indonesia/PSAK), persediaan dicatat di GL dalam Rupiah berdasarkan
kurs saat pembelian.

**Contoh:** Beli barang $100 (Kurs Rp15.000).

```
Jurnal Accurate:
(Dr) Persediaan     Rp1.500.000
    (Cr) Utang Usaha    $100
```

> **Kesimpulan:** Akun Utang menyimpan nilai Dolar ($100), tapi Akun Persediaan
> hanya menyimpan nilai Rupiah.

#### 1.5.2 Kenapa `REVENUE` (Pendapatan) `allow_multicurrency = FALSE`?

Sama seperti persediaan. Saat Anda kirim Invoice $100 ke customer:

```
(Dr) Piutang Usaha  $100 (untuk ditagih nanti)
    (Cr) Pendapatan     Rp1.500.000 (untuk laporan Laba Rugi)
```

> **Kesimpulan:** Tipe akun Pendapatan tidak perlu fitur Multi-currency di level
> GL, hanya Piutang yang butuh.

#### 1.5.3 Kolom `subledger_requirement` (Validasi Subsidiary)

Ini adalah kunci validasi Accurate. Jika sistem mendeteksi user menjurnal ke
akun tipe `ACCOUNT_RECEIVABLE`, sistem harus cek: **"Apakah field `customer_id`
di transaksi null?"**

- Jika `null` → **Reject Transaction**
- Tanpa logika ini, User bisa membuat jurnal piutang "siluman" yang angkanya ada
  di Neraca, tapi tidak tahu siapa yang berhutang (Laporan Umur Piutang jadi
  selisih).

#### 1.5.4 Kolom `is_closed_at_year_end` (Year End Closing)

Ini untuk fitur **Tutup Buku Tahunan (Year End Closing)**.

```sql
-- Sistem akan melakukan query:
SELECT * FROM gl_accounts
WHERE account_type_id IN (
    SELECT id FROM account_types WHERE is_closed_at_year_end = TRUE
);
```

Semua saldo akun tersebut akan dijumlahkan, dibalik (reverse), dan selisihnya
dimasukkan ke akun **Laba Ditahan**.

---

## 2. GL Accounts (Chart of Accounts)

### 2.1 Relasi dengan ERD

> **Tabel di ERD:** `gl_accounts`  
> **Relasi Utama:**
>
> - `account_types ||--|{ gl_accounts : defines`
> - `gl_accounts ||--o{ gl_accounts : parent_child` (Self-reference)
> - `currencies ||--|{ gl_accounts : currency_def`
> - `gl_accounts |o--o{ transaction_numberings : "Link for Bank Voucher"`
> - `gl_accounts ||--o{ gl_account_monthly_balances : aggregates`
> - `gl_accounts ||--o{ gl_journal_details : "ledger entry"`

### 2.2 Desain Skema Database Final

CREATE TABLE gl_accounts ( -- IDENTITAS UTAMA id BIGINT PRIMARY KEY
AUTO_INCREMENT, -- Sesuai JSON "id": 92 account_no VARCHAR(50) NOT NULL, --
Sesuai JSON "no": "111.000-00" name VARCHAR(255) NOT NULL, -- Sesuai JSON
"name": "Kas dan Setara Kas" description TEXT NULL, -- REQUEST ADDED: Sesuai
JSON "memo"

    -- KLASIFIKASI & LOGIC
    account_type_id VARCHAR(50) NOT NULL,  -- Sesuai JSON "accountType": "CASH_BANK"
    currency_id INT NOT NULL,              -- Sesuai JSON "currencyId": 50 (Relasi ke tabel Currency)
    is_fiscal BOOLEAN DEFAULT FALSE,       -- Sesuai JSON "fiscal": false (Koreksi Fiskal Pajak)

    -- HIERARKI (TREE STRUCTURE)
    parent_id BIGINT NULL,                 -- Sesuai JSON "parentId". NULL jika Level 1.
    depth_level INT DEFAULT 0,             -- Sesuai JSON "lvl": 0, 1, 2. Penting untuk indentasi UI.
    is_header BOOLEAN DEFAULT FALSE,       -- Sesuai JSON "parentNode": true. Jika True, tidak bisa dijurnal.

    -- LOGIC KHUSUS ACCURATE (CASH/BANK)
    auto_number_id INT NULL,
    -- Sesuai JSON "autoNumberTransactionId": 91.
    -- Menyimpan ID format penomoran bukti voucher (BVC/BVK) khusus akun ini.

    -- SALDO & TANGGAL
    current_balance DECIMAL(25, 8) DEFAULT 0, -- Sesuai JSON "balance": 28086825446.8
    opening_balance DECIMAL(25, 8) DEFAULT 0, -- Sesuai JSON "openBalance" / "primeBalance"
    as_of_date DATE NULL,                     -- Sesuai JSON "asOf": "16/01/2026"
    can_edit_opening_balance BOOLEAN DEFAULT TRUE, -- Sesuai JSON "canEditOpeningBalance"

    -- STATUS
    is_suspended BOOLEAN DEFAULT FALSE,    -- Sesuai JSON "suspended": false
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    -- CONSTRAINT / RELASI
    -- Relasi ke Tipe Akun (Tabel statis yang kita bahas sebelumnya)
    CONSTRAINT fk_gl_type FOREIGN KEY (account_type_id) REFERENCES account_types(id),

    -- Relasi Self-Join (Induk ke Anak)
    CONSTRAINT fk_gl_parent FOREIGN KEY (parent_id) REFERENCES gl_accounts(id) ON DELETE RESTRICT

);

-- Indexing (Wajib untuk performa Query Laporan Neraca) CREATE INDEX
idx_gl_parent ON gl_accounts(parent_id); CREATE INDEX idx_gl_account_no ON
gl_accounts(account_no); CREATE INDEX idx_gl_type ON
gl_accounts(account_type_id);

```

### 2.3 Mock Data (Seed Data) untuk `gl_accounts`

#### Struktur Hierarki Chart of Accounts (Visual)

```

📊 CHART OF ACCOUNTS ├── 1000 - Aset (Level 0, Header)
─────────────────────────────────── OTHER_ASSET │ ├── 1100 - Aset Lancar (Level
1, Header) ─────────────────────── OTHER_CURRENT_ASSET │ │ ├── 1101 - Kas & Bank
(Level 2, Header) ──────────────────── CASH_BANK │ │ │ ├── 1101.01 - Kas Kecil
(Level 3, Detail) ────────────── CASH_BANK [IDR] │ │ │ ├── 1101.02 - Bank BCA
IDR (Level 3, Detail) ─────────── CASH_BANK [IDR] │ │ │ └── 1101.03 - Bank
Mandiri USD (Level 3, Detail) ─────── CASH_BANK [USD] ⭐ │ │ ├── 1102 - Piutang
Usaha IDR (Level 2, Detail) ───────────── ACCOUNT_RECEIVABLE │ │ ├── 1103 -
Piutang Usaha USD (Level 2, Detail) ───────────── ACCOUNT_RECEIVABLE [USD] ⭐ │
│ └── 1104 - Persediaan Barang Dagang (Level 2, Detail) ────── INVENTORY │ └──
1200 - Aset Tetap (Level 1, Header) ──────────────────────── FIXED_ASSET │ ├──
1201 - Gedung & Bangunan (Level 2, Detail) ───────────── FIXED_ASSET │ ├──
1202 - Peralatan Kantor (Level 2, Detail) ────────────── FIXED_ASSET │ └──
1201.1 - Akum. Peny. Gedung (Level 2, Detail) ──────────
ACCUMULATED_DEPRECIATION ├── 2000 - Kewajiban (Level 0, Header)
───────────────────────────── OTHER_CURRENT_LIABILITY │ ├── 2100 - Utang Usaha
IDR (Level 1, Detail) ─────────────────── ACCOUNT_PAYABLE │ └── 2101 - Utang PPN
(Level 1, Detail) ───────────────────────── OTHER_CURRENT_LIABILITY ├── 3000 -
Modal (Level 0, Header) ───────────────────────────────── EQUITY │ ├── 3100 -
Modal Disetor (Level 1, Detail) ───────────────────── EQUITY │ └── 3200 - Laba
Ditahan (Level 1, Detail) ────────────────────── EQUITY ⭐ [Year-End Target] ├──
4000 - Pendapatan Usaha (Level 0, Header) ────────────────────── REVENUE │ ├──
4100 - Penjualan Barang (Level 1, Detail) ────────────────── REVENUE │ ├──
4200 - Pendapatan Jasa (Level 1, Detail) ─────────────────── REVENUE │ └──
4300 - Diskon Penjualan (Level 1, Detail) ────────────────── REVENUE [Contra]
├── 5000 - Beban Pokok Penjualan (Level 0, Header) ───────────────── COGS │ └──
5100 - HPP Barang Dagang (Level 1, Detail) ───────────────── COGS ├── 6000 -
Beban Operasional (Level 0, Header) ───────────────────── EXPENSE │ ├── 6100 -
Beban Gaji & Upah (Level 1, Header) ───────────────── EXPENSE │ │ ├── 6100.01 -
Gaji Pokok (Level 2, Detail) ───────────────── EXPENSE │ │ └── 6100.02 -
Tunjangan Transport (Level 2, Detail) ──────── EXPENSE │ └── 6200 - Beban Umum &
Adm (Level 1, Header) ────────────────── EXPENSE │ ├── 6200.01 - Listrik, Air &
Telepon (Level 2, Detail) ───── EXPENSE │ └── 6200.02 - Sewa Kantor (Level 2,
Detail) ──────────────── EXPENSE ├── 7100 - Pendapatan Bunga Bank (Level 0,
Detail) ───────────────── OTHER_INCOME ├── 7200 - Laba/Rugi Selisih Kurs (Level
0, Detail) ──────────────── OTHER_EXPENSE ⭐ [Forex] └── 8100 - Beban
Administrasi Bank (Level 0, Detail) ─────────────── OTHER_EXPENSE

````

> ⭐ = Akun dengan fungsi khusus (Multi-currency, Year-End Close Target, Forex)

#### SQL Seed Data
#### SQL Seed Data

```sql
-- Hapus data lama jika perlu (Opsional)
-- TRUNCATE TABLE gl_accounts;

-- ============================================================
-- 1. ASET (ASSETS) - LEVEL 1 (ROOT)
-- ============================================================
INSERT INTO gl_accounts (id, account_no, name, description, account_type_id, currency_id, is_fiscal, parent_id, depth_level, is_header, auto_number_id, current_balance, opening_balance, as_of_date) VALUES
(100, '1000', 'Aset', 'Root Aset', 'OTHER_ASSET', 50, FALSE, NULL, 0, TRUE, NULL, 0, 0, NULL);

-- ============================================================
-- 2. ASET LANCAR - LEVEL 2 (HEADER)
-- ============================================================
INSERT INTO gl_accounts (id, account_no, name, description, account_type_id, currency_id, is_fiscal, parent_id, depth_level, is_header, auto_number_id, current_balance, opening_balance, as_of_date) VALUES
(110, '1100', 'Aset Lancar', NULL, 'OTHER_CURRENT_ASSET', 50, FALSE, 100, 1, TRUE, NULL, 0, 0, NULL);

-- ============================================================
-- 3. KAS & BANK (CASH & BANK) - LEVEL 3 (HEADER & DETAIL)
-- ============================================================
-- Header Kas & Bank
INSERT INTO gl_accounts (id, account_no, name, description, account_type_id, currency_id, is_fiscal, parent_id, depth_level, is_header, auto_number_id, current_balance, opening_balance, as_of_date) VALUES
(111, '1101', 'Kas & Bank', NULL, 'CASH_BANK', 50, FALSE, 110, 2, TRUE, NULL, 0, 0, NULL);

-- Detail 1: Kas Kecil (IDR)
INSERT INTO gl_accounts (id, account_no, name, description, account_type_id, currency_id, is_fiscal, parent_id, depth_level, is_header, auto_number_id, current_balance, opening_balance, as_of_date) VALUES
(112, '1101.01', 'Kas Kecil', 'Petty Cash Operasional', 'CASH_BANK', 50, FALSE, 111, 3, FALSE, 91, 5000000.00, 5000000.00, '2026-01-01');

-- Detail 2: Bank BCA (IDR)
INSERT INTO gl_accounts (id, account_no, name, description, account_type_id, currency_id, is_fiscal, parent_id, depth_level, is_header, auto_number_id, current_balance, opening_balance, as_of_date) VALUES
(113, '1101.02', 'Bank BCA IDR', 'Rekening Utama: 1234567890', 'CASH_BANK', 50, FALSE, 111, 3, FALSE, 92, 150000000.00, 150000000.00, '2026-01-01');

-- Detail 3: Bank Mandiri (USD) - MULTICURRENCY EXAMPLE
INSERT INTO gl_accounts (id, account_no, name, description, account_type_id, currency_id, is_fiscal, parent_id, depth_level, is_header, auto_number_id, current_balance, opening_balance, as_of_date) VALUES
(114, '1101.03', 'Bank Mandiri USD', 'Rekening Valas', 'CASH_BANK', 51, FALSE, 111, 3, FALSE, 93, 1000.00, 1000.00, '2026-01-01');
-- Note: Balance tersimpan dalam USD (1000), tapi di sistem akan dikonversi untuk laporan neraca IDR.

-- ============================================================
-- 4. PIUTANG USAHA (AR) - LEVEL 3
-- ============================================================
INSERT INTO gl_accounts (id, account_no, name, description, account_type_id, currency_id, is_fiscal, parent_id, depth_level, is_header, auto_number_id, current_balance, opening_balance, as_of_date) VALUES
(115, '1102', 'Piutang Usaha IDR', 'Tagihan Customer Rupiah', 'ACCOUNT_RECEIVABLE', 50, FALSE, 110, 2, FALSE, NULL, 25000000.00, 0, '2026-01-01'),
(116, '1103', 'Piutang Usaha USD', 'Tagihan Customer Export', 'ACCOUNT_RECEIVABLE', 51, FALSE, 110, 2, FALSE, NULL, 500.00, 0, '2026-01-01');

-- ============================================================
-- 5. PERSEDIAAN (INVENTORY) - LEVEL 3
-- ============================================================
INSERT INTO gl_accounts (id, account_no, name, description, account_type_id, currency_id, is_fiscal, parent_id, depth_level, is_header, auto_number_id, current_balance, opening_balance, as_of_date) VALUES
(117, '1104', 'Persediaan Barang Dagang', 'Stok Barang Jadi', 'INVENTORY', 50, FALSE, 110, 2, FALSE, NULL, 75000000.00, 75000000.00, '2026-01-01');

-- ============================================================
-- 6. ASET TETAP (FIXED ASSETS) - LEVEL 2
-- ============================================================
-- Header Aset Tetap
INSERT INTO gl_accounts (id, account_no, name, description, account_type_id, currency_id, is_fiscal, parent_id, depth_level, is_header, auto_number_id, current_balance, opening_balance, as_of_date) VALUES
(120, '1200', 'Aset Tetap', NULL, 'FIXED_ASSET', 50, FALSE, 100, 1, TRUE, NULL, 0, 0, NULL);

-- Detail Aset Tetap
INSERT INTO gl_accounts (id, account_no, name, description, account_type_id, currency_id, is_fiscal, parent_id, depth_level, is_header, auto_number_id, current_balance, opening_balance, as_of_date) VALUES
(121, '1201', 'Gedung & Bangunan', 'Kantor Pusat', 'FIXED_ASSET', 50, TRUE, 120, 2, FALSE, NULL, 2000000000.00, 2000000000.00, '2026-01-01'),
(122, '1202', 'Peralatan Kantor', 'Laptop & Furniture', 'FIXED_ASSET', 50, TRUE, 120, 2, FALSE, NULL, 50000000.00, 50000000.00, '2026-01-01');

-- Akumulasi Penyusutan (Saldo Normal Kredit = Minus di Balance Sheet Logic Accurate)
INSERT INTO gl_accounts (id, account_no, name, description, account_type_id, currency_id, is_fiscal, parent_id, depth_level, is_header, auto_number_id, current_balance, opening_balance, as_of_date) VALUES
(123, '1201.1', 'Akum. Peny. Gedung', NULL, 'ACCUMULATED_DEPRECIATION', 50, TRUE, 120, 2, FALSE, NULL, -200000000.00, -200000000.00, '2026-01-01');

-- ============================================================
-- 7. KEWAJIBAN (LIABILITIES) - LEVEL 1
-- ============================================================
INSERT INTO gl_accounts (id, account_no, name, description, account_type_id, currency_id, is_fiscal, parent_id, depth_level, is_header, auto_number_id, current_balance, opening_balance, as_of_date) VALUES
(200, '2000', 'Kewajiban', NULL, 'OTHER_CURRENT_LIABILITY', 50, FALSE, NULL, 0, TRUE, NULL, 0, 0, NULL);

-- Hutang Usaha (AP)
INSERT INTO gl_accounts (id, account_no, name, description, account_type_id, currency_id, is_fiscal, parent_id, depth_level, is_header, auto_number_id, current_balance, opening_balance, as_of_date) VALUES
(210, '2100', 'Utang Usaha IDR', 'Hutang Supplier Lokal', 'ACCOUNT_PAYABLE', 50, FALSE, 200, 1, FALSE, NULL, -15000000.00, 0, '2026-01-01');

-- Hutang Pajak (Other Current Liab)
INSERT INTO gl_accounts (id, account_no, name, description, account_type_id, currency_id, is_fiscal, parent_id, depth_level, is_header, auto_number_id, current_balance, opening_balance, as_of_date) VALUES
(211, '2101', 'Utang PPN', 'PPN Keluaran', 'OTHER_CURRENT_LIABILITY', 50, FALSE, 200, 1, FALSE, NULL, -5000000.00, 0, '2026-01-01');

-- ============================================================
-- 8. MODAL (EQUITY)
-- ============================================================
INSERT INTO gl_accounts (id, account_no, name, description, account_type_id, currency_id, is_fiscal, parent_id, depth_level, is_header, auto_number_id, current_balance, opening_balance, as_of_date) VALUES
(300, '3000', 'Modal', NULL, 'EQUITY', 50, FALSE, NULL, 0, TRUE, NULL, 0, 0, NULL),
(310, '3100', 'Modal Disetor', 'Equity Owner', 'EQUITY', 50, FALSE, 300, 1, FALSE, NULL, -1000000000.00, -1000000000.00, '2026-01-01'),
-- Laba Ditahan (Sangat Penting: Penampung Laba Rugi Tahunan)
(320, '3200', 'Laba Ditahan', 'Retained Earnings', 'EQUITY', 50, FALSE, 300, 1, FALSE, NULL, -1060500000.00, -1060500000.00, '2026-01-01');

-- ============================================================
-- 9. PENDAPATAN (REVENUE)
-- ============================================================
INSERT INTO gl_accounts (id, account_no, name, description, account_type_id, currency_id, is_fiscal, parent_id, depth_level, is_header, auto_number_id, current_balance, opening_balance, as_of_date) VALUES
(400, '4000', 'Pendapatan Usaha', NULL, 'REVENUE', 50, FALSE, NULL, 0, TRUE, NULL, 0, 0, NULL),
(410, '4100', 'Penjualan Barang', 'Sales General', 'REVENUE', 50, TRUE, 400, 1, FALSE, NULL, -500000000.00, 0, NULL),
(411, '4200', 'Pendapatan Jasa', 'Service Revenue', 'REVENUE', 50, TRUE, 400, 1, FALSE, NULL, -50000000.00, 0, NULL),
(412, '4300', 'Diskon Penjualan', 'Sales Discount', 'REVENUE', 50, TRUE, 400, 1, FALSE, NULL, 10000000.00, 0, NULL); -- Saldo Normal Kredit, tapi diskon sifatnya debit (Contra Revenue)

-- ============================================================
-- 10. BEBAN POKOK PENJUALAN (COGS)
-- ============================================================
INSERT INTO gl_accounts (id, account_no, name, description, account_type_id, currency_id, is_fiscal, parent_id, depth_level, is_header, auto_number_id, current_balance, opening_balance, as_of_date) VALUES
(500, '5000', 'Beban Pokok Penjualan', NULL, 'COGS', 50, FALSE, NULL, 0, TRUE, NULL, 0, 0, NULL),
(510, '5100', 'HPP Barang Dagang', 'Cost of Goods Sold', 'COGS', 50, TRUE, 500, 1, FALSE, NULL, 250000000.00, 0, NULL);

-- ============================================================
-- 11. BEBAN OPERASIONAL (EXPENSES) - LEVEL 2 & 3
-- ============================================================
INSERT INTO gl_accounts (id, account_no, name, description, account_type_id, currency_id, is_fiscal, parent_id, depth_level, is_header, auto_number_id, current_balance, opening_balance, as_of_date) VALUES
(600, '6000', 'Beban Operasional', NULL, 'EXPENSE', 50, FALSE, NULL, 0, TRUE, NULL, 0, 0, NULL);

-- Header Beban Gaji
INSERT INTO gl_accounts (id, account_no, name, description, account_type_id, currency_id, is_fiscal, parent_id, depth_level, is_header, auto_number_id, current_balance, opening_balance, as_of_date) VALUES
(610, '6100', 'Beban Gaji & Upah', NULL, 'EXPENSE', 50, FALSE, 600, 1, TRUE, NULL, 0, 0, NULL),
(611, '6100.01', 'Gaji Pokok', NULL, 'EXPENSE', 50, TRUE, 610, 2, FALSE, NULL, 50000000.00, 0, NULL),
(612, '6100.02', 'Tunjangan Transport', NULL, 'EXPENSE', 50, TRUE, 610, 2, FALSE, NULL, 10000000.00, 0, NULL);

-- Header Beban Kantor
INSERT INTO gl_accounts (id, account_no, name, description, account_type_id, currency_id, is_fiscal, parent_id, depth_level, is_header, auto_number_id, current_balance, opening_balance, as_of_date) VALUES
(620, '6200', 'Beban Umum & Adm', NULL, 'EXPENSE', 50, FALSE, 600, 1, TRUE, NULL, 0, 0, NULL),
(621, '6200.01', 'Listrik, Air & Telepon', 'Utility', 'EXPENSE', 50, TRUE, 620, 2, FALSE, NULL, 5000000.00, 0, NULL),
(622, '6200.02', 'Sewa Kantor', 'Rent Expense', 'EXPENSE', 50, TRUE, 620, 2, FALSE, NULL, 10000000.00, 0, NULL);

-- ============================================================
-- 12. PENDAPATAN & BEBAN LAINNYA
-- ============================================================
INSERT INTO gl_accounts (id, account_no, name, description, account_type_id, currency_id, is_fiscal, parent_id, depth_level, is_header, auto_number_id, current_balance, opening_balance, as_of_date) VALUES
(710, '7100', 'Pendapatan Bunga Bank', 'Bunga Jasa Giro', 'OTHER_INCOME', 50, TRUE, NULL, 0, FALSE, NULL, -1500000.00, 0, NULL),
(720, '7200', 'Laba/Rugi Selisih Kurs', 'Realized & Unrealized Gain/Loss', 'OTHER_EXPENSE', 50, FALSE, NULL, 0, FALSE, NULL, 500000.00, 0, NULL),
(810, '8100', 'Beban Administrasi Bank', 'Biaya Bulanan', 'OTHER_EXPENSE', 50, TRUE, NULL, 0, FALSE, NULL, 250000.00, 0, NULL);
````

### 2.4 Penjelasan Logic Accurate untuk GL Accounts

#### 2.4.1 Logic "Auto Number Transaction" (Penomoran Voucher Terikat Akun)

```json
"autoNumberTransaction": {
    "transactionType": "BVC",
    "autoNumberType": "M",
    "name": "Kas Jakarta",
    "counterDigit": 5,
    "id": 93
}
```

**Analisis:** Saat user membuat akun tipe Kas/Bank, Accurate meminta user
menentukan "Format Nomor Bukti".

**Flow:**

1. User memilih akun "Kas Jakarta" di formulir Pembayaran
2. Sistem query:
   `SELECT auto_number_id FROM gl_accounts WHERE id = [ID_KAS_JAKARTA]`
3. Hasil: ID 93
4. Sistem lookup ke tabel penomoran, format: `BVC/{YYYY}/{MM}/[Counter]`
5. **Output:** `BVC/2026/01/00001`

> **Implementasi:** Wajib tambahkan kolom `auto_number_id` di tabel
> `gl_accounts`.

#### 2.4.2 Logic Mata Uang (Currency Object)

```json
"currency": {
    "code": "IDR",
    "defaultArAccountId": 114,       // Akun Piutang Default
    "defaultApAccountId": 225,       // Akun Hutang Default
    "defaultSalesDiscAccountId": 324,// Akun Diskon Penjualan Default
    "defaultRealizeGlAccountId": 373 // Akun Laba/Rugi Kurs Terealisasi
}
```

**Analisis:** Tabel `currencies` di Accurate bukan sekadar menyimpan Simbol dan
Nama. Ia menyimpan **Mapping Akun Default** per Mata Uang.

Inilah sebabnya saat Anda membuat Customer baru dengan mata uang "USD", akun
Piutangnya otomatis terisi akun Piutang USD (ID 115), bukan Piutang IDR.

> **Implementasi:** Tabel `currencies` harus memiliki kolom-kolom Foreign Key ke
> `gl_accounts` untuk default AR/AP/Diskon/Laba Rugi Kurs.

#### 2.4.3 Logic Hierarki & Indentasi

```json
{
  "no": "111.100-00",
  "noWithIndent": "&nbsp;&nbsp;&nbsp;&nbsp;111.100-00",
  "lvl": 2
}
```

**Analisis:** Sistem backend menyimpan level kedalaman (`lvl`). String dengan
`&nbsp;` (spasi HTML) itu **TIDAK** disimpan di database. Itu adalah hasil
generate _on-the-fly_ oleh API (Backend Service) sebelum dikirim ke Frontend
untuk keperluan tampilan Dropdown.

> **PENTING:** Jangan simpan `nameWithIndent` di database. Itu pemborosan
> storage. Cukup simpan `depth_level`.

### 2.5 Form Logic & UI Behavior (Frontend)

#### 2.5.1 API Payload: CREATE

```json
{
  "account_type_id": "CASH_BANK", // Wajib
  "currency_id": 50, // Wajib (Default 50/IDR jika tipe non-valas)

  // Logic Smart Suggestion
  "is_auto_numbering": true, // Toggle yang diminta
  "account_no": "1101.01", // Jika Auto=True, ini hasil kalkulasi sistem/FE. Jika False, ini input user.

  "name": "Kas Kecil Divisi IT", // Wajib
  "description": "Petty cash khusus operasional IT", // Opsional

  // Logic Parent/Sub-Akun
  "is_sub_account": true, // Checkbox UI
  "parent_id": 93, // ID dari "Kas Jakarta" (Wajib jika is_sub_account=true)

  // Fitur Accurate
  "is_fiscal": false, // Checkbox "Fiskal"
  "auto_number_id": 91, // Opsional (Hanya muncul jika tipe CASH_BANK)

  // Saldo Awal (Hanya diizinkan saat Create)
  "opening_balance": 5000000,
  "as_of_date": "2026-01-16"
}
```

#### 2.5.2 API Payload: UPDATE

```json
{
  "id": 105,
  "name": "Kas Kecil Divisi IT (Revisi)",
  "description": "Updated memo",

  // User boleh ubah nomor (Renumbering), tapi toggle Auto biasanya dimatikan saat edit
  "is_auto_numbering": false,
  "account_no": "1101.99",

  "is_sub_account": true,
  "parent_id": 93, // Pindah Induk (Re-parenting) diperbolehkan dengan syarat
  "is_fiscal": true,
  "auto_number_id": 91

  // FIELD YANG DIKUNCI SAAT UPDATE:
  // - account_type_id (Tidak boleh diubah)
  // - currency_id (Dikunci jika sudah ada transaksi)
  // - opening_balance (Edit via Jurnal Saldo Awal)
}
```

#### 2.5.3 Field Behavior Rules

| Field          | Mode Create              | Mode Update                     | Catatan                                                               |
| :------------- | :----------------------- | :------------------------------ | :-------------------------------------------------------------------- |
| **Tipe Akun**  | Dropdown (Editable)      | **DISABLED**                    | Mengubah tipe mengacaukan laporan historis                            |
| **Sub Akun**   | Checkbox + Dropdown      | Checkbox + Dropdown             | Reset parent_id jika tipe berubah                                     |
| **Nomor Akun** | Text + Toggle Auto       | Editable (cek duplikasi)        |                                                                       |
| **Mata Uang**  | Editable (tipe tertentu) | **DISABLED** jika ada transaksi | Hanya aktif untuk: `CASH_BANK`, `AR`, `AP`, `OTHER_CURRENT_LIABILITY` |
| **Saldo Awal** | Editable                 | **DISABLED**                    | Edit via Jurnal Saldo Awal untuk audit trail                          |

### 2.6 Smart Suggestion Logic (Penomoran Otomatis)

#### 2.6.1 Konsep Dasar UX: "Suggestion" vs "Auto-Generator"

| Mode                  | Logic              | UI Behavior                                                                       |
| :-------------------- | :----------------- | :-------------------------------------------------------------------------------- |
| **Akun Induk (Root)** | Suggestion (Saran) | Tidak ada checkbox "Penomoran Otomatis". Field nomor SELALU EDITABLE.             |
| **Sub Akun (Child)**  | Strict Generator   | Muncul checkbox "Penomoran Otomatis" (Default: TRUE). Jika TRUE → Field Disabled. |

#### 2.6.2 Detail Flow CREATE

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  START: Buka Form CREATE                                                     │
│  State: isSubAccount=false, isAutoNumber=false (hidden), accountNumber=""    │
└─────────────────────────┬───────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│  STEP 1: User Pilih Tipe Akun (Misal: Kas & Bank)                           │
│  Action: Query nomor Root terakhir tipe ini → Misal terakhir 1103           │
│  Result: accountNumber = "1104" (Editable)                                   │
└─────────────────────────┬───────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│  STEP 2: User Mencentang "Sub Akun"?                                        │
│  YES → isSubAccount=true                                                     │
│       → Tampilkan Dropdown "Akun Induk"                                      │
│       → Tampilkan checkbox "Penomoran Otomatis" (Default: TRUE)              │
│       → accountNumber = "" (Disabled, menunggu pilih induk)                  │
│  NO  → Lanjut ke Submit                                                      │
└─────────────────────────┬───────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│  STEP 3: User Pilih Akun Induk (Misal: 1101 - Kas Besar)                    │
│  IF isAutoNumber = TRUE:                                                     │
│     → Generator: Parent 1101 → Next Child = "1101.01"                        │
│     → accountNumber = "1101.01" (Disabled)                                   │
│  ELSE:                                                                       │
│     → accountNumber = "" (Editable, User ketik manual)                       │
└─────────────────────────┬───────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│  STEP 4 (Optional): User Uncheck "Penomoran Otomatis"                       │
│  Action: accountNumber menjadi EDITABLE                                      │
│  Result: User mengetik "1101.99"                                             │
└─────────────────────────┬───────────────────────────────────────────────────┘
                          │
                          ▼
                      [ SUBMIT ]
```

#### 2.6.3 Tabel Matrix UI Behavior

| Kondisi                | Checkbox "Sub Akun" | Checkbox "Auto Number" | Input Nomor Akun | Logic Pengisian                   |
| :--------------------- | :------------------ | :--------------------- | :--------------- | :-------------------------------- |
| Awal Buka Form         | Unchecked           | Hidden                 | Editable         | Kosong / Saran Tipe Akun          |
| Pilih Tipe Akun        | Unchecked           | Hidden                 | Editable         | `API: GetNextRootNumber(Type)`    |
| Check Sub Akun         | ✅ Checked          | Visible (True)         | Disabled         | Menunggu Pilih Induk              |
| Pilih Induk (Auto=On)  | ✅ Checked          | ✅ Visible (True)      | Disabled         | `API: GetNextChildNumber(Parent)` |
| Pilih Induk (Auto=Off) | ✅ Checked          | ⬜ Visible (False)     | Editable         | Manual Input User                 |

### 2.7 Validasi Rules

#### 2.7.1 Validasi CREATE (Frontend)

```javascript
const validateCreate = form => {
  const errors = {};

  // 1. Tipe Akun Wajib
  if (!form.account_type_id) errors.type = 'Tipe Akun harus dipilih.';

  // 2. Logic Sub Akun
  if (form.is_sub_account) {
    // Parent Wajib
    if (!form.parent_id) errors.parent = 'Akun Induk wajib dipilih.';

    // Parent tidak boleh berbeda Tipe (Critical Accurate Logic)
    if (form.parent && form.parent.type !== form.account_type_id) {
      errors.parent = 'Tipe Akun Induk harus sama dengan Tipe Akun ini.';
    }
  }

  // 3. Format Nomor Akun (Regex)
  // Mencegah spasi atau karakter aneh. Boleh angka, titik, strip.
  const numberRegex = /^[0-9.-]+$/;
  if (!form.account_no) {
    errors.no = 'Nomor Akun wajib diisi.';
  } else if (!numberRegex.test(form.account_no)) {
    errors.no = 'Nomor Akun hanya boleh berisi angka, titik, atau strip.';
  }

  // 4. Konsistensi Prefix (User Friendly Warning)
  // Jika Parent "1101", Anak HARUS diawali "1101"
  if (form.is_sub_account && !form.is_auto_numbering) {
    const parentNo = form.parent.no; // "1101"
    if (!form.account_no.startsWith(parentNo)) {
      errors.no = `Nomor Sub-akun harus diawali dengan nomor Induknya (${parentNo}).`;
    }
  }

  return errors;
};
```

#### 2.7.2 Validasi UPDATE (Tambahan)

```javascript
const validateUpdate = (form, originalData) => {
  const errors = {};

  // 1. Circular Reference Check
  // User tidak boleh memilih Induk yang merupakan dirinya sendiri atau anaknya.
  if (form.parent_id === form.id) {
    errors.parent = 'Akun tidak bisa menjadi induk bagi dirinya sendiri.';
  }

  // 2. Check if account has transactions (untuk lock currency)
  // Backend should return: has_transaction: true/false

  return errors;
};
```

---

## 3. Transaction Types (Tipe Transaksi)

### 3.1 Relasi dengan ERD

> **Tabel di ERD:** `transaction_types`  
> **Relasi:** `transaction_types ||--|{ transaction_numberings : configures`

### 3.2 Konsep Inti: Apa itu Transaction Types?

Dalam arsitektur Accurate.id, data ini **BUKAN** data transaksional yang bisa
ditambah/edit/hapus oleh user. Ini adalah **System Constant** (Data Statis) yang
menjadi pondasi fitur **Penomoran Otomatis (Auto Numbering)**.

> **PENTING:** User tidak bisa membuat Tipe Transaksi baru (misal: membuat tipe
> "Surat Cinta"), user hanya bisa membuat **Format Penomoran** baru berdasarkan
> tipe yang sudah ada di list ini.

### 3.3 Pengelompokan Logis Data (Decoding the IDs)

ID yang digunakan Accurate (seperti `SI`, `PI`, `JV`) adalah singkatan standar
akuntansi internasional.

#### A. Modul Penjualan (Sales)

| ID    | Nama                       | Deskripsi                |
| :---- | :------------------------- | :----------------------- |
| `SQ`  | Sales Quotation            | Penawaran Penjualan      |
| `SO`  | Sales Order                | Pesanan Penjualan        |
| `DO`  | Delivery Order             | Pengiriman Pesanan       |
| `SI`  | Sales Invoice              | Faktur Penjualan         |
| `SRT` | Sales Return               | Retur Penjualan          |
| `SID` | Sales Invoice Down Payment | Uang Muka Penjualan      |
| `SPA` | Sales Price Adjustment     | Penyesuaian Harga/Diskon |

#### B. Modul Pembelian (Purchase)

| ID    | Nama                          | Deskripsi           |
| :---- | :---------------------------- | :------------------ |
| `PR`  | Purchase Requisition          | Permintaan Barang   |
| `PO`  | Purchase Order                | Pesanan Pembelian   |
| `RI`  | Receive Item                  | Penerimaan Barang   |
| `PI`  | Purchase Invoice              | Faktur Pembelian    |
| `PRT` | Purchase Return               | Retur Pembelian     |
| `PID` | Purchase Invoice Down Payment | Uang Muka Pembelian |
| `VPA` | Vendor Price Adjustment       | Harga Pemasok       |

#### C. Modul Persediaan (Inventory)

| ID    | Nama                 | Deskripsi              |
| :---- | :------------------- | :--------------------- |
| `IA`  | Inventory Adjustment | Penyesuaian Persediaan |
| `IT`  | Item Transfer        | Pemindahan Barang      |
| `JC`  | Job Costing          | Pekerjaan Pesanan      |
| `OPO` | Opname Order         | Perintah Stok Opname   |
| `OPR` | Opname Result        | Hasil Stok Opname      |

#### D. Modul Buku Besar & Kas Bank (GL & Cash Bank)

| ID    | Nama            | Deskripsi            | Catatan                          |
| :---- | :-------------- | :------------------- | :------------------------------- |
| `JV`  | Journal Voucher | Jurnal Umum          |                                  |
| `BVC` | Bank Voucher    | Nomor Bukti Kas/Bank | ⭐ **Crucial: Terhubung ke COA** |
| `BT`  | Bank Transfer   | Transfer Bank        |                                  |
| `EXP` | Expense         | Pencatatan Beban     |                                  |
| `TFO` | Transfer Order  | Perintah Pembayaran  |                                  |

#### E. Aset Tetap (Fixed Asset)

| ID    | Nama                        | Deskripsi       |
| :---- | :-------------------------- | :-------------- |
| `FAA` | Fixed Asset Acquisition     | Aset Tetap Baru |
| `FAD` | Fixed Asset Disposal        | Disposisi Aset  |
| `FAE` | Fixed Asset Evaluation/Edit | Perubahan Aset  |
| `AST` | Asset Transfer              | Pindah Aset     |

#### F. Perpajakan (Tax)

| ID    | Nama     | Deskripsi                |
| :---- | :------- | :----------------------- |
| `PPN` | SPT PPN  | SPT PPN/PPNBM            |
| `P21` | PPh 21   | Bukti Potong PPh 21      |
| `P23` | PPh 23   | Bukti Potong PPh 23      |
| `PJK` | PPh 4(2) | Bukti Potong PPh Ps.4(2) |

#### G. Master Data & Lainnya

| ID    | Nama             | Deskripsi         |
| :---- | :--------------- | :---------------- |
| `CST` | Customer         | Pelanggan         |
| `VDR` | Vendor           | Pemasok           |
| `EMP` | Employee         | Karyawan          |
| `ITM` | Item             | Barang & Jasa     |
| `BTF` | Budget Transfer  | Transfer Anggaran |
| `EPY` | Employee Payment | Pencatatan Gaji   |

### 3.4 Desain Database

```sql
CREATE TABLE transaction_types (
    id VARCHAR(10) PRIMARY KEY,    -- "SI", "PO", "BVC" (Sesuai JSON Anda)
    name VARCHAR(100) NOT NULL,    -- "Faktur Penjualan"
    module_category VARCHAR(50),   -- "SALES", "PURCHASE", "INVENTORY" (Untuk grouping UI)
    is_active BOOLEAN DEFAULT TRUE
);

-- Indexing tidak terlalu butuh karena tabel ini kecil (<100 baris)
```

### 3.5 Data Seed SQL

```sql
INSERT INTO transaction_types (id, name, module_category) VALUES
-- Penjualan
('SQ', 'Penawaran Penjualan', 'SALES'),
('SO', 'Pesanan Penjualan', 'SALES'),
('DO', 'Pengiriman Pesanan', 'SALES'),
('SI', 'Faktur Penjualan', 'SALES'),
('SRT', 'Retur Penjualan', 'SALES'),
('SID', 'Uang Muka Penjualan', 'SALES'),
('SPA', 'Penyesuaian Harga/Diskon', 'SALES'),

-- Pembelian
('PR', 'Permintaan Barang', 'PURCHASE'),
('PO', 'Pesanan Pembelian', 'PURCHASE'),
('RI', 'Penerimaan Barang', 'PURCHASE'),
('PI', 'Faktur Pembelian', 'PURCHASE'),
('PRT', 'Retur Pembelian', 'PURCHASE'),
('PID', 'Uang Muka Pembelian', 'PURCHASE'),
('VPA', 'Harga Pemasok', 'PURCHASE'),

-- Kas & Bank (CRUCIAL)
('BVC', 'Nomor Bukti Kas/Bank', 'CASH_BANK'),
('BT', 'Transfer Bank', 'CASH_BANK'),
('TFO', 'Perintah Pembayaran', 'CASH_BANK'),
('JV', 'Jurnal Umum', 'GENERAL_LEDGER'),
('EXP', 'Pencatatan Beban', 'GENERAL_LEDGER'),

-- Persediaan
('IA', 'Penyesuaian Persediaan', 'INVENTORY'),
('IT', 'Pemindahan Barang', 'INVENTORY'),
('JC', 'Pekerjaan Pesanan', 'INVENTORY'),
('OPO', 'Perintah Stok Opname', 'INVENTORY'),
('OPR', 'Hasil Stok Opname', 'INVENTORY'),
('RO', 'Penyelesaian Pesanan', 'INVENTORY'),
('MA', 'Penambahan Bahan Baku', 'INVENTORY'),
('SNE', 'Pengisian Nomor Seri', 'INVENTORY'),

-- Fixed Asset
('FAA', 'Aset Tetap', 'FIXED_ASSET'),
('FAD', 'Disposisi Aset Tetap', 'FIXED_ASSET'),
('FAE', 'Perubahan Aset Tetap', 'FIXED_ASSET'),
('AST', 'Pindah Aset', 'FIXED_ASSET'),

-- Perpajakan
('PPN', 'SPT PPN/PPNBM', 'TAX'),
('P15', 'Bukti Potong PPh Ps.15', 'TAX'),
('P21', 'Bukti Potong PPh Ps.21', 'TAX'),
('PJK', 'Bukti Potong PPh Ps.4(2)', 'TAX'),
('PPT', 'Bukti Potong PPh23', 'TAX'),

-- Master Data
('CST', 'Pelanggan', 'MASTER_DATA'),
('VDR', 'Pemasok', 'MASTER_DATA'),
('EMP', 'Karyawan', 'MASTER_DATA'),
('ITM', 'Barang & Jasa', 'MASTER_DATA'),

-- HRM & Lainnya
('EPY', 'Pencatatan Gaji', 'HRM'),
('CKI', 'Check-in', 'HRM'),
('BTF', 'Transfer Anggaran', 'BUDGETING'),
('DFT', 'Draf Transaksi', 'OTHER');
```

### 3.6 Logic Khusus: ID `BVC` (Nomor Bukti Kas/Bank)

Ini adalah pengecualian khusus dalam sistem penomoran:

| Tipe Transaksi  | Behavior Penomoran                                  |
| :-------------- | :-------------------------------------------------- |
| `SI`, `PO`, dll | Penomoran dipilih manual atau pakai default sistem  |
| `BVC`           | Penomoran **terikat (binding)** ke Akun Bank di COA |

**Implikasi:** Kolom `gl_accounts.auto_number_id` yang kita desain adalah
_Foreign Key_ ke tabel `transaction_numberings` yang `transaction_type_id`-nya
**wajib** bernilai `'BVC'`.

### 3.7 Form Input Logic

1. **Field: Tipe Transaksi (Dropdown)**
   - **Source Data:** Load dari tabel `transaction_types`
   - **Grouping:** Di UI, kelompokkan berdasarkan `module_category` (Penjualan,
     Pembelian, dll)
   - **Searchable:** User bisa ketik "Faktur" → muncul "Faktur Penjualan (SI)"
     dan "Faktur Pembelian (PI)"

2. **Logic Validasi Backend**
   - User tidak boleh membuat `transaction_type` baru
   - Setiap `transaction_type` boleh memiliki **BANYAK** format penomoran
   - Hanya boleh ada **SATU** format yang `is_default = TRUE` per tipe transaksi
   - Kecuali tipe `BVC` yang default-nya per Akun Kas/Bank

---

## 4. Currencies (Mata Uang)

### 4.1 Relasi dengan ERD

> **Tabel di ERD:** `currencies`, `exchange_rates`  
> **Relasi:**
>
> - `currencies ||--|{ gl_accounts : currency_def`
> - `gl_accounts |o--o{ currencies : "default_ar/ap"` (Circular dependency)
> - `currencies ||--o{ exchange_rates : history`
> - `currencies ||--o{ gl_journal_details : "transaction currency"`

### 4.2 Desain Database

#### A. Tabel Master: `currencies`

```sql
CREATE TABLE currencies (
    -- IDENTITAS DASAR
    id BIGINT PRIMARY KEY AUTO_INCREMENT,  -- ID 50, 51, 52
    code VARCHAR(10) NOT NULL UNIQUE,      -- "IDR", "USD", "SGD"
    name VARCHAR(100) NOT NULL,            -- "Indonesian Rupiah", "US Dollar"
    symbol VARCHAR(10) DEFAULT '',         -- "Rp", "$", "¥"

    -- LOGIC UTAMA
    is_base_currency BOOLEAN DEFAULT FALSE, -- Penanda Mata Uang Utama (IDR = TRUE)

    -- ACCOUNT MAPPING (The Secret Sauce of Accurate)
    -- Sistem wajib tahu akun mana yang dipakai saat transaksi mata uang ini.

    -- 1. Piutang & Utang Default
    default_ar_account_id BIGINT NULL,        -- Akun Piutang Usaha (USD)
    default_ap_account_id BIGINT NULL,        -- Akun Utang Usaha (USD)

    -- 2. Uang Muka (Advance)
    default_adv_sales_account_id BIGINT NULL,    -- Uang Muka Penjualan (USD)
    default_adv_purchase_account_id BIGINT NULL, -- Uang Muka Pembelian (USD)

    -- 3. Diskon
    default_sales_disc_account_id BIGINT NULL,   -- Diskon Penjualan (USD/IDR)

    -- 4. Laba/Rugi Kurs (Realized & Unrealized)
    default_realized_gl_account_id BIGINT NULL,   -- Laba/Rugi Terealisasi
    default_unrealized_gl_account_id BIGINT NULL, -- Laba/Rugi Belum Terealisasi

    -- META DATA
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    -- CONSTRAINT
    CONSTRAINT fk_curr_ar FOREIGN KEY (default_ar_account_id) REFERENCES gl_accounts(id),
    CONSTRAINT fk_curr_ap FOREIGN KEY (default_ap_account_id) REFERENCES gl_accounts(id)
);
```

#### B. Tabel History Kurs: `exchange_rates`

```sql
CREATE TABLE exchange_rates (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    currency_id BIGINT NOT NULL,

    rate_date DATE NOT NULL,          -- Tanggal Kurs Berlaku
    rate_type VARCHAR(20) DEFAULT 'TRANSACTION', -- 'TRANSACTION' (BI Tengah) atau 'TAX' (Pajak)

    exchange_rate DECIMAL(20, 6) NOT NULL, -- Nilai Tukar ke Base Currency (IDR)

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_rate_curr FOREIGN KEY (currency_id) REFERENCES currencies(id),
    UNIQUE KEY unique_rate_date (currency_id, rate_date, rate_type)
);
```

### 4.3 Form Logic

#### Skenario A: Base Currency (IDR)

Jika user mengedit mata uang `is_base_currency = TRUE`:

- **Disabled Fields:** User **TIDAK BOLEH** mengubah Mapping Akun Laba/Rugi
  Selisih Kurs
- **Exchange Rate:** Selalu 1. Tidak bisa diedit.

#### Skenario B: Foreign Currency (USD/SGD)

1. **Field Wajib:**
   - Nama & Kode
   - Akun Default Laba/Rugi Terealisasi
   - Akun Default Laba/Rugi Belum Terealisasi

2. **Field Default AR/AP:**
   - Dropdown **HANYA** boleh menampilkan akun COA yang `currency_id`-nya sama
   - User tidak boleh mapping Akun Piutang IDR ke Mata Uang USD

### 4.4 Data Seed

```sql
-- 1. BASE CURRENCY: IDR (Rupiah)
INSERT INTO currencies
(id, code, name, symbol, is_base_currency, default_realized_gl_account_id, default_unrealized_gl_account_id)
VALUES
(50, 'IDR', 'Indonesian Rupiah', 'Rp', TRUE, 720, 720);

-- 2. FOREIGN CURRENCY: USD (US Dollar)
INSERT INTO currencies
(id, code, name, symbol, is_base_currency,
 default_ar_account_id, default_ap_account_id,
 default_realized_gl_account_id, default_unrealized_gl_account_id)
VALUES
(51, 'USD', 'US Dollar', '$', FALSE,
 116, NULL, 720, 720);

-- 3. FOREIGN CURRENCY: SGD (Singapore Dollar)
INSERT INTO currencies
(id, code, name, symbol, is_base_currency, default_realized_gl_account_id, default_unrealized_gl_account_id)
VALUES
(52, 'SGD', 'Singapore Dollar', '$', FALSE, 720, 720);
```

### 4.5 Business Rules

1. **Immutability of Code:** Sekali mata uang dibuat dan dipakai transaksi,
   `code` **TIDAK BOLEH** diubah
2. **Cross-Currency Mapping Validation:** `currency.default_ar_account_id` harus
   menunjuk ke `gl_account` yang `currency_id`-nya sama
3. **Base Currency Protection:** Hanya boleh ada **SATU** mata uang dengan
   `is_base_currency = TRUE`
4. **Delete Protection:** Base Currency tidak bisa dihapus

### 4.6 Circular Dependency Resolution

Saat membuat Database Baru (Setup Wizard):

```
1. Sistem membuat Currency IDR dulu (tanpa mapping account)
2. Sistem membuat COA Default (Kas, Piutang IDR, dll)
3. Sistem meng-update Currency IDR untuk mengisi `default_ar_account_id`
   dengan akun yang baru dibuat di langkah 2
```

---

## 5. Transaction Numbering (Penomoran Otomatis)

### 5.1 Relasi dengan ERD

> **Tabel di ERD:** `transaction_numberings`, `transaction_numbering_details`,
> `transaction_numbering_counters`  
> **Relasi:**
>
> - `transaction_types ||--|{ transaction_numberings : configures`
> - `transaction_numberings ||--|{ transaction_numbering_details : formats`
> - `transaction_numberings ||--o{ transaction_numbering_counters : tracks`
> - `transaction_numberings ||--o{ gl_journal_vouchers : generates`
> - `gl_accounts |o--o{ transaction_numberings : "Link for Bank Voucher"`

### 5.2 Desain Database

#### A. Tabel Header: `transaction_numberings`

```sql
CREATE TABLE transaction_numberings (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,

    -- IDENTITAS
    name VARCHAR(255) NOT NULL,           -- "Bank BCA IDR Jakarta (069-773-3993)"
    transaction_type_id VARCHAR(10) NOT NULL, -- "BVC", "SI", "PO"

    -- LOGIC PENOMORAN
    auto_number_type VARCHAR(1) DEFAULT 'M',
    -- 'M' = Monthly (Reset tiap bulan)
    -- 'Y' = Yearly (Reset tiap tahun)
    -- 'C' = Continuous (Tidak pernah reset)

    counter_digit INT DEFAULT 5,          -- Jumlah digit counter (00001)

    -- SECURITY
    used_all_user BOOLEAN DEFAULT TRUE,
    is_suspended BOOLEAN DEFAULT FALSE,

    -- META
    opt_lock INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_num_type FOREIGN KEY (transaction_type_id) REFERENCES transaction_types(id)
);
```

#### B. Tabel Detail Format: `transaction_numbering_details`

```sql
CREATE TABLE transaction_numbering_details (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,

    transaction_numbering_id BIGINT NOT NULL,

    -- LOGIC URUTAN
    sequence INT NOT NULL,

    -- ISI KOMPONEN
    component_type VARCHAR(20) NOT NULL,
    -- Enum: 'STATIC_TEXT', 'YEAR', 'MONTH', 'DAY', 'COUNTER', 'ROMAN_MONTH'

    static_value VARCHAR(100) NULL, -- Isi teks jika tipe STATIC_TEXT

    CONSTRAINT fk_numb_header FOREIGN KEY (transaction_numbering_id) REFERENCES transaction_numberings(id)
);
```

#### C. Tabel Counter: `transaction_numbering_counters`

```sql
CREATE TABLE transaction_numbering_counters (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,

    transaction_numbering_id BIGINT NOT NULL,

    -- PERIODE (Kunci Reset)
    period_year INT NULL,
    period_month INT NULL,
    period_day INT NULL,

    -- NILAI TERAKHIR (Row Level Locking untuk concurrency)
    last_position BIGINT DEFAULT 0,

    CONSTRAINT fk_cnt_header FOREIGN KEY (transaction_numbering_id) REFERENCES transaction_numberings(id),
    UNIQUE KEY uniq_period (transaction_numbering_id, period_year, period_month)
);
```

### 5.3 Analisis Logic Format (`detailList`)

Format "111.102-01.[YEAR].[MONTH].[COUNTER]" dipecah menjadi:

| Sequence | Value        | Component Type | Penjelasan            |
| :------- | :----------- | :------------- | :-------------------- |
| 1        | "111.102-01" | `STATIC_TEXT`  | Kode Akun Bank        |
| 2        | "."          | `STATIC_TEXT`  | Separator             |
| 3        | "[YEAR]"     | `YEAR`         | Variabel Tahun (2026) |
| 4        | "."          | `STATIC_TEXT`  | Separator             |
| 5        | "[MONTH]"    | `MONTH`        | Variabel Bulan (01)   |
| 6        | "."          | `STATIC_TEXT`  | Separator             |
| 7        | "[COUNTER]"  | `COUNTER`      | Nomor Urut (00001)    |

### 5.4 Backend Logic: Generate Number Service

```python
def generate_number(numbering_id, transaction_date):
    # 1. Ambil Config Header
    config = db.get_numbering_header(numbering_id)

    # 2. Tentukan Periode Counter
    year, month, day = transaction_date.year, transaction_date.month, transaction_date.day

    if config.auto_number_type == 'C': # Continuous
        period_key = {'year': 0, 'month': 0}
    elif config.auto_number_type == 'Y': # Yearly
        period_key = {'year': year, 'month': 0}
    elif config.auto_number_type == 'M': # Monthly
        period_key = {'year': year, 'month': month}

    # 3. Get & Increment Counter (Atomic Transaction)
    counter_val = db.increment_counter(numbering_id, period_key)

    # 4. Build String
    details = db.get_numbering_details(numbering_id)
    result_string = ""

    for item in details:
        if item.type == 'STATIC_TEXT':
            result_string += item.value
        elif item.type == 'YEAR':
            result_string += str(year)
        elif item.type == 'MONTH':
            result_string += str(month).zfill(2)
        elif item.type == 'ROMAN_MONTH':
            result_string += to_roman(month)
        elif item.type == 'COUNTER':
            result_string += str(counter_val).zfill(config.counter_digit)

    return result_string
```

### 5.5 Key Takeaways

1. **Jangan simpan format sebagai String tunggal.** Simpan sebagai baris-baris
   komponen
2. **Pisahkan Tabel Counter History.** Memungkinkan reset otomatis saat ganti
   bulan/tahun
3. **BVC Binding:** Khusus tipe `BVC`, komponen pertamanya biasanya adalah Nomor
   Akun COA

---

## 6. Expense Accrual (Pencatatan Beban)

### 6.1 Relasi dengan ERD

> **Tabel di ERD:** `expense_accruals`, `expense_accrual_details`  
> **Relasi:**
>
> - `expense_accruals ||--|{ expense_accrual_details : contains`
> - `gl_accounts ||--o{ expense_accruals : "payable account"`
> - `gl_accounts ||--o{ expense_accrual_details : "expense account"`
> - Expense Accrual triggers Journal creation (Application Layer)

### 6.2 Desain Database

Tabel ini menyimpan informasi utama transaksi (Siapa, Kapan, Berapa Totalnya).

```sql
CREATE TABLE expense_accruals (
    id BIGINT PRIMARY KEY AUTO_INCREMENT, -- JSON: "id": 1705

    -- IDENTITAS TRANSAKSI
    transaction_number VARCHAR(50) NOT NULL UNIQUE, -- JSON: "number": "EXP.2016.12.00006"
    trans_date DATE NOT NULL,             -- JSON: "transDate": "30/12/2016"
    due_date DATE NOT NULL,               -- JSON: "dueDate": "06/01/2017"

    -- AKUN HUTANG (KREDIT)
    expense_payable_account_id BIGINT NOT NULL,
    -- JSON: "expensePayable": { "id": 2105 } -> Merujuk ke GL Account tipe Kewajiban

    -- MATA UANG
    currency_id BIGINT NOT NULL DEFAULT 50, -- JSON: "currencyId": 50 (IDR)
    exchange_rate DECIMAL(20, 6) DEFAULT 1, -- JSON: "rate": 1.000000

    -- NILAI & STATUS
    total_amount DECIMAL(25, 4) NOT NULL DEFAULT 0, -- JSON: "amount": 52500000
    paid_amount DECIMAL(25, 4) NOT NULL DEFAULT 0,  -- JSON: "paidAmount": 0 (Diupdate oleh modul Pembayaran)

    status VARCHAR(20) DEFAULT 'ON_PROCESS',
    -- Enum: 'ON_PROCESS' (Belum Lunas), 'PARTIALLY_PAID', 'FULL_PAID' (Terbayar)

    approval_status VARCHAR(20) DEFAULT 'DRAFT', -- JSON: "approvalStatus"

    -- INFORMASI LAIN
    description TEXT NULL, -- JSON: "description" (Catatan Header)

    -- META
    created_by BIGINT, -- JSON: "createdBy": 801
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_exp_payable FOREIGN KEY (expense_payable_account_id) REFERENCES gl_accounts(id)
);

-- Indexing untuk pencarian cepat di List View
CREATE INDEX idx_exp_date ON expense_accruals(trans_date);
CREATE INDEX idx_exp_number ON expense_accruals(transaction_number);

```

#### B. Tabel Detail: `expense_accrual_details`

Tabel ini menyimpan baris-baris rincian biaya (Grid).

```sql
CREATE TABLE expense_accrual_details (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,

    expense_accrual_id BIGINT NOT NULL, -- Relasi ke Header

    -- URUTAN
    sequence INT NOT NULL, -- JSON: "seq": 1

    -- AKUN BEBAN (DEBIT)
    account_id BIGINT NOT NULL,
    -- JSON: "accountId": 381 -> Merujuk ke GL Account tipe Expense/COGS

    -- NILAI
    amount DECIMAL(25, 4) NOT NULL DEFAULT 0, -- JSON: "amount": 52500000

    -- CATATAN PER BARIS
    memo VARCHAR(255) NULL, -- JSON: "memo"

    CONSTRAINT fk_exp_header FOREIGN KEY (expense_accrual_id) REFERENCES expense_accruals(id) ON DELETE CASCADE,
    CONSTRAINT fk_exp_account FOREIGN KEY (account_id) REFERENCES gl_accounts(id)
);

```

---

### 2. Form Input & Validasi (Logic Frontend)

Ini adalah aturan main UI berdasarkan gambar `image_3b89d4.png` dan
`image_3b8a2f.png`.

#### A. Header Form

1. **Hutang Beban (Expense Payable) `[Wajib]**`

- **Tipe:** Searchable Dropdown.
- **Logic Filter:** Hanya menampilkan akun dari tabel `gl_accounts` yang
  `account_type_id` = `'OTHER_CURRENT_LIABILITY'` (Kewajiban Lancar Lainnya).
- _Alasan:_ Accurate membatasi agar user tidak salah memilih akun Aset atau
  Pendapatan sebagai penampung hutang.

2. **No Beban # `[Auto/Manual]**`

- **Tipe:** Toggle + Input Text.
- **Logic:** Jika Toggle ON, ambil format penomoran dari tabel
  `transaction_numberings` tipe `'EXP'`.

3. **Tanggal & Jatuh Tempo `[Wajib]**`

- **Tipe:** Datepicker.
- **Logic:** `due_date` default-nya sama dengan `trans_date` saat pertama kali
  buka form.

#### B. Grid Detail (Rincian)

1. **Cari Akun (Account) `[Wajib]**`

- **Tipe:** Searchable Dropdown (Inline Edit).
- **Logic Filter:** Menampilkan akun tipe:
- `EXPENSE` (Beban Operasional)
- `OTHER_EXPENSE` (Beban Lainnya)
- `COGS` (HPP)
- _Exclude:_ Jangan tampilkan tipe Aset, Hutang, atau Modal di sini.

2. **Nilai (Amount) `[Wajib]**`

- **Validasi:** Tidak boleh negatif. Total seluruh baris harus > 0 agar bisa
  disimpan.

---

### 3. Logika Bisnis & Akuntansi (Backend Service)

Ini adalah "otak" dari fitur ini. Saat user klik **Simpan**, berikut yang
terjadi di server:

#### A. Penjurnalan Otomatis (GL Journal Entry)

Sistem **WAJIB** membuat jurnal berpasangan (Double Entry) ke tabel
`gl_journal_entries`. **Rumus Jurnal:**

- **Total Debit:** Sum(`expense_accrual_details.amount`) -> Masuk ke
  masing-masing Akun Beban.
- **Total Kredit:** `expense_accruals.total_amount` -> Masuk ke satu Akun Hutang
  Beban.

**Contoh Data (Berdasarkan JSON Anda):**

- Header Total: 52.500.000 (Hutang Bunga)
- Detail: 52.500.000 (Beban Bunga)

**Jurnal yang terbentuk:** | Akun | Nama Akun | Debit | Kredit | | :--- | :--- |
:--- | :--- | | 711.000-03 | Beban Bunga Pinjaman | 52.500.000 | 0 | |
214.200-08 | Hutang Bunga Bank | 0 | 52.500.000 |

#### B. Status Management

- **Create Baru:** Set `status` = `'ON_PROCESS'` dan `paid_amount` = 0.
- **Edit:**
- Jika status `'FULL_PAID'`, tolak edit (kecuali user punya hak akses
  void/unpay).
- Jika edit nominal, update jurnal GL secara otomatis.

---

### 4. Payload API (Request Structure)

Gunakan struktur JSON ini untuk komunikasi antara Frontend (React/Vue) ke
Backend (Node/Go/Laravel). Struktur ini sudah bersih dari Branch/Dept sesuai
permintaan. **Endpoint:** `POST /api/expense-accruals`

```json
{
  "id": null, // Null jika Create, Isi ID jika Update
  "transaction_number": "AUTO", // Atau string manual "EXP.2026.01.001"
  "is_auto_number": true,

  "trans_date": "2026-01-16",
  "due_date": "2026-01-23",

  // Header: Akun Penampung Hutang
  "expense_payable_account_id": 2105,

  "description": "Tagihan Listrik & Air Januari 2026",
  "currency_id": 50,
  "exchange_rate": 1,

  // Grid Detail
  "details": [
    {
      "account_id": 381, // Akun Beban 1
      "amount": 50000000,
      "memo": "Tagihan Listrik Pabrik",
      "sequence": 1
    },
    {
      "account_id": 382, // Akun Beban 2
      "amount": 2500000,
      "memo": "Tagihan Air PAM",
      "sequence": 2
    }
  ]
}
```

### 5. Data Flow (Aliran Data)

1. **Input:** User mengisi form -> Klik Simpan.
2. **Validasi Backend:**

- Cek apakah `trans_date` ada di periode akuntansi yang terkunci (Period Lock)?
- Cek apakah Total Debit == Total Kredit (selalu balance).

3. **Database Transaction (Atomic):**

- `INSERT` ke `expense_accruals`.
- `INSERT` ke `expense_accrual_details` (Looping).
- `INSERT` ke `gl_journals` (Header Jurnal).
- `INSERT` ke `gl_journal_details` (Debit & Kredit Rows).
- `UPDATE` saldo akhir (`current_balance`) di tabel `gl_accounts`.

4. **Output:** Return `200 OK` dengan data ID transaksi yang baru dibuat.

Data payload, init expense accrual: { "s": true, "d": { "formTemplateDef": {
"transactionType": "EXP", "columnCustomize": [ { "relationEntity": null,
"mandatoryField": false, "description": "Utang Beban", "titleEditable": true,
"availability": false, "title": "Hutang Beban ", "mandatoryVisible": false,
"optionVisibleOnGrid": false, "visibleOnGrid": false, "visibleOnForm": true,
"lockVisibleForm": true, "id": 680, "seq": 0, "key": "expensePayable",
"lockVisibleGrid": false, "group": "HEADER" }, { "relationEntity": null,
"mandatoryField": false, "description": "No Beban #", "titleEditable": true,
"availability": false, "title": "No Beban #", "mandatoryVisible": false,
"optionVisibleOnGrid": false, "visibleOnGrid": false, "visibleOnForm": true,
"lockVisibleForm": true, "id": 681, "seq": 0, "key": "number",
"lockVisibleGrid": false, "group": "HEADER" }, { "relationEntity": null,
"mandatoryField": false, "description": "Tanggal", "titleEditable": true,
"availability": false, "title": "Tanggal", "mandatoryVisible": false,
"optionVisibleOnGrid": false, "visibleOnGrid": false, "visibleOnForm": true,
"lockVisibleForm": false, "id": 682, "seq": 0, "key": "transDate",
"lockVisibleGrid": false, "group": "HEADER" }, { "relationEntity": null,
"mandatoryField": false, "description": "Jatuh Tempo", "titleEditable": true,
"availability": false, "title": "Jatuh Tempo", "mandatoryVisible": false,
"optionVisibleOnGrid": false, "visibleOnGrid": false, "visibleOnForm": true,
"lockVisibleForm": false, "id": 683, "seq": 0, "key": "dueDate",
"lockVisibleGrid": false, "group": "HEADER" }, { "relationEntity": "CUR",
"mandatoryField": false, "description": "Kurs", "titleEditable": true,
"availability": false, "title": "Kurs", "mandatoryVisible": false,
"optionVisibleOnGrid": false, "visibleOnGrid": false, "visibleOnForm": true,
"lockVisibleForm": true, "id": 684, "seq": 0, "key": "rate", "lockVisibleGrid":
false, "group": "HEADER" }, { "relationEntity": null, "mandatoryField": false,
"description": "Total", "titleEditable": true, "availability": false, "title":
"Total", "mandatoryVisible": false, "optionVisibleOnGrid": false,
"visibleOnGrid": false, "visibleOnForm": true, "lockVisibleForm": true, "id":
685, "seq": 0, "key": "amount", "lockVisibleGrid": false, "group": "HEADER" }, {
"relationEntity": null, "mandatoryField": false, "description": "Akun",
"titleEditable": true, "availability": false, "title": "Akun",
"mandatoryVisible": false, "optionVisibleOnGrid": true, "visibleOnGrid": true,
"visibleOnForm": true, "lockVisibleForm": false, "id": 686, "seq": 1, "key":
"accountNo", "lockVisibleGrid": false, "group": "DETAIL" }, { "relationEntity":
null, "mandatoryField": false, "description": "Nama Akun", "titleEditable":
true, "availability": false, "title": "Nama Akun", "mandatoryVisible": false,
"optionVisibleOnGrid": true, "visibleOnGrid": true, "visibleOnForm": true,
"lockVisibleForm": true, "id": 687, "seq": 2, "key": "accountName",
"lockVisibleGrid": false, "group": "DETAIL" }, { "relationEntity": null,
"mandatoryField": false, "description": "Nilai", "titleEditable": true,
"availability": false, "title": "Nilai", "mandatoryVisible": false,
"optionVisibleOnGrid": true, "visibleOnGrid": true, "visibleOnForm": true,
"lockVisibleForm": true, "id": 688, "seq": 3, "key": "detailAmount",
"lockVisibleGrid": false, "group": "DETAIL" }, { "relationEntity": "DPT",
"mandatoryField": false, "description": "Departemen", "titleEditable": true,
"availability": false, "title": "Departemen", "mandatoryVisible": true,
"optionVisibleOnGrid": true, "visibleOnGrid": false, "visibleOnForm": true,
"lockVisibleForm": false, "id": 689, "seq": 4, "key": "detailDepartment",
"lockVisibleGrid": false, "group": "DETAIL" }, { "relationEntity": null,
"mandatoryField": false, "description": "Catatan", "titleEditable": true,
"availability": false, "title": "Catatan", "mandatoryVisible": false,
"optionVisibleOnGrid": true, "visibleOnGrid": false, "visibleOnForm": true,
"lockVisibleForm": false, "id": 691, "seq": 6, "key": "detailMemo",
"lockVisibleGrid": false, "group": "DETAIL" }, { "relationEntity": null,
"mandatoryField": false, "description": "Catatan", "titleEditable": true,
"availability": false, "title": "Catatan", "mandatoryVisible": false,
"optionVisibleOnGrid": false, "visibleOnGrid": false, "visibleOnForm": true,
"lockVisibleForm": false, "id": 692, "seq": 0, "key": "description",
"lockVisibleGrid": false, "group": "OTHER_INFO" } ], "optLock": 0, "id": 63 },
"filterValueDef": {}, "printLayoutList": [ { "transactionType": "EXP",
"isExtraLayout": false, "emailTransMessage": null, "design": "{}", "optLock": 0,
"name": "Pencatatan Beban - Default", "emailTransSubject": null, "previewPath":
"https://zeus-report.accurate.id/accurate/company/print-layout-preview-image.do?printLayoutId=1829&_dsi=TDVXbS9kbVpkTUZXWi9lRnhTTTIza1AzWTFJZHpqVFVqRXNPaTkwNmd4SUtzb09qdVF1bmxzQzZ0MGhKdkFZYQ==&_usi=M3ZFKytTd2czVXFJSG9ERFFzbm9XbFRjZVBUQnRvVC9sUitISlRDaVBRVkJaMTdpaVQ3TmxxNTVYRHdtOWFsZQ==",
"id": 1829, "designUpdate": null } ], "defaultData": { "countAutoNumber": 1 },
"activeColumnDef": null, "autoNumberList": [ { "transactionType": "EXP",
"autoNumberType": "M", "optLock": 0, "name": "Pencatatan Beban", "counterDigit":
5, "id": 88, "suspended": false } ], "dynamicFilterDef": [ { "key":
"transDateFilter", "label": "Tanggal", "type": "DATE", "defaultFilter": true },
{ "key": "branchFilter", "label": "Cabang", "type": "LIST", "defaultFilter":
false, "valueList": [ { "value": "JAKARTA", "key": "50" }, { "value":
"SURABAYA", "key": "103" } ] }, { "key": "statusFilter", "label": "Status",
"type": "LIST", "defaultFilter": true, "valueList": [ { "value": "Sebagian
dibayar", "key": "PARTIALLY_PAID" }, { "value": "Sedang diproses", "key":
"ON_PROCESS" }, { "value": "Terbayar", "key": "FULL_PAID" } ] }, { "key":
"createdByFilter", "label": "Pembuat Data", "type": "LOOKUP", "defaultFilter":
false, "lookupUrl": "/accurate/company/filter-lookup-user.do", "lookupParam":
null, "lookupIdKey": "id", "lookupLabelKey": "name" } ], "sp": { "page": 1,
"sort": null, "pageSize": 20, "pageCount": 1, "rowCount": 0, "start": 0,
"limit": null } } }

search expense accrual : { "s": true, "d": [ { "charField8": "", "charField9":
"", "charField6": "", "charField7": "", "numericField10": 0.000000,
"charField4": "", "dueDate": "06/01/2017", "charField5": "", "description":
null, "branch": { "optLock": 2, "posTableCount3": null, "posTableCount4": null,
"posTableCount1": null, "posTableCount2": null, "posWarehouseId": null,
"posServiceChargeValue": null, "locationId": 50, "posRoundingType": null,
"posTableArea2": null, "posTableArea1": null, "id": 50, "posTableArea5": null,
"posEnableTakeAway": false, "posTableArea4": null, "posTaxable": false,
"posTableArea3": null, "posBranchCode": null, "posServiceChargeType": null,
"defaultBranch": true, "suspended": false, "posTableCount5": null,
"phoneNumber": null, "posEnableDelivery": false, "name": "JAKARTA",
"userRoleId": 53, "nitku": null }, "number": "EXP.2016.12.00006", "transDate":
"30/12/2016", "charField2": "", "statusName": "Sedang diproses", "charField3":
"", "checked": false, "dueDateView": "06 Jan 2017", "id": 1705, "charField1":
"", "transDateView": "30 Dec 2016", "approvalStatus": "APPROVED", "dateField2":
null, "amount": 1.000000, "attachmentExist": false, "dateField1": null,
"createdByUserName": "Darwin_SAC", "numericField9": 0.000000, "numericField8":
0.000000, "numericField7": 0.000000, "numericField6": 0.000000, "numericField5":
0.000000, "numericField4": 0.000000, "numericField3": 0.000000, "numericField2":
0.000000, "numericField1": 0.000000, "paidAmount": 0.000000, "charField10": ""
}, { "charField8": "", "charField9": "", "charField6": "", "charField7": "",
"numericField10": 0.000000, "charField4": "", "dueDate": "06/01/2017",
"charField5": "", "description": null, "branch": { "optLock": 2,
"posTableCount3": null, "posTableCount4": null, "posTableCount1": null,
"posTableCount2": null, "posWarehouseId": null, "posServiceChargeValue": null,
"locationId": 50, "posRoundingType": null, "posTableArea2": null,
"posTableArea1": null, "id": 50, "posTableArea5": null, "posEnableTakeAway":
false, "posTableArea4": null, "posTaxable": false, "posTableArea3": null,
"posBranchCode": null, "posServiceChargeType": null, "defaultBranch": true,
"suspended": false, "posTableCount5": null, "phoneNumber": null,
"posEnableDelivery": false, "name": "JAKARTA", "userRoleId": 53, "nitku": null
}, "number": "EXP.2016.12.00005", "transDate": "30/12/2016", "charField2": "",
"statusName": "Sedang diproses", "charField3": "", "checked": false,
"dueDateView": "06 Jan 2017", "id": 1703, "charField1": "", "transDateView": "30
Dec 2016", "approvalStatus": "APPROVED", "dateField2": null, "amount":
86250000.000000, "attachmentExist": false, "dateField1": null,
"createdByUserName": "Darwin_SAC", "numericField9": 0.000000, "numericField8":
0.000000, "numericField7": 0.000000, "numericField6": 0.000000, "numericField5":
0.000000, "numericField4": 0.000000, "numericField3": 0.000000, "numericField2":
0.000000, "numericField1": 0.000000, "paidAmount": 0.000000, "charField10": ""
}, { "charField8": "", "charField9": "", "charField6": "", "charField7": "",
"numericField10": 0.000000, "charField4": "", "dueDate": "08/12/2016",
"charField5": "", "description": null, "branch": { "optLock": 2,
"posTableCount3": null, "posTableCount4": null, "posTableCount1": null,
"posTableCount2": null, "posWarehouseId": null, "posServiceChargeValue": null,
"locationId": 50, "posRoundingType": null, "posTableArea2": null,
"posTableArea1": null, "id": 50, "posTableArea5": null, "posEnableTakeAway":
false, "posTableArea4": null, "posTaxable": false, "posTableArea3": null,
"posBranchCode": null, "posServiceChargeType": null, "defaultBranch": true,
"suspended": false, "posTableCount5": null, "phoneNumber": null,
"posEnableDelivery": false, "name": "JAKARTA", "userRoleId": 53, "nitku": null
}, "number": "EXP.2016.11.00002", "transDate": "30/11/2016", "charField2": "",
"statusName": "Sebagian dibayar", "charField3": "", "checked": false,
"dueDateView": "08 Dec 2016", "id": 1704, "charField1": "", "transDateView": "30
Nov 2016", "approvalStatus": "APPROVED", "dateField2": null, "amount":
525001000.000000, "attachmentExist": false, "dateField1": null,
"createdByUserName": "Darwin_SAC", "numericField9": 0.000000, "numericField8":
0.000000, "numericField7": 0.000000, "numericField6": 0.000000, "numericField5":
0.000000, "numericField4": 0.000000, "numericField3": 0.000000, "numericField2":
0.000000, "numericField1": 0.000000, "paidAmount": 52500000.000000,
"charField10": "" }, { "charField8": "", "charField9": "", "charField6": "",
"charField7": "", "numericField10": 0.000000, "charField4": "", "dueDate":
"09/12/2016", "charField5": "", "description": null, "branch": { "optLock": 2,
"posTableCount3": null, "posTableCount4": null, "posTableCount1": null,
"posTableCount2": null, "posWarehouseId": null, "posServiceChargeValue": null,
"locationId": 50, "posRoundingType": null, "posTableArea2": null,
"posTableArea1": null, "id": 50, "posTableArea5": null, "posEnableTakeAway":
false, "posTableArea4": null, "posTaxable": false, "posTableArea3": null,
"posBranchCode": null, "posServiceChargeType": null, "defaultBranch": true,
"suspended": false, "posTableCount5": null, "phoneNumber": null,
"posEnableDelivery": false, "name": "JAKARTA", "userRoleId": 53, "nitku": null
}, "number": "EXP.2016.11.00001", "transDate": "30/11/2016", "charField2": "",
"statusName": "Terbayar", "charField3": "", "checked": false, "dueDateView": "09
Dec 2016", "id": 1702, "charField1": "", "transDateView": "30 Nov 2016",
"approvalStatus": "APPROVED", "dateField2": null, "amount": 86250000.000000,
"attachmentExist": false, "dateField1": null, "createdByUserName": "Darwin_SAC",
"numericField9": 0.000000, "numericField8": 0.000000, "numericField7": 0.000000,
"numericField6": 0.000000, "numericField5": 0.000000, "numericField4": 0.000000,
"numericField3": 0.000000, "numericField2": 0.000000, "numericField1": 0.000000,
"paidAmount": 86250000.000000, "charField10": "" }, { "charField8": "",
"charField9": "", "charField6": "", "charField7": "", "numericField10":
0.000000, "charField4": "", "dueDate": "11/11/2016", "charField5": "",
"description": null, "branch": { "optLock": 2, "posTableCount3": null,
"posTableCount4": null, "posTableCount1": null, "posTableCount2": null,
"posWarehouseId": null, "posServiceChargeValue": null, "locationId": 50,
"posRoundingType": null, "posTableArea2": null, "posTableArea1": null, "id": 50,
"posTableArea5": null, "posEnableTakeAway": false, "posTableArea4": null,
"posTaxable": false, "posTableArea3": null, "posBranchCode": null,
"posServiceChargeType": null, "defaultBranch": true, "suspended": false,
"posTableCount5": null, "phoneNumber": null, "posEnableDelivery": false, "name":
"JAKARTA", "userRoleId": 53, "nitku": null }, "number": "EXP.2016.10.00002",
"transDate": "31/10/2016", "charField2": "", "statusName": "Terbayar",
"charField3": "", "checked": false, "dueDateView": "11 Nov 2016", "id": 1701,
"charField1": "", "transDateView": "31 Oct 2016", "approvalStatus": "APPROVED",
"dateField2": null, "amount": 86250000.000000, "attachmentExist": false,
"dateField1": null, "createdByUserName": "Darwin_SAC", "numericField9":
0.000000, "numericField8": 0.000000, "numericField7": 0.000000, "numericField6":
0.000000, "numericField5": 0.000000, "numericField4": 0.000000, "numericField3":
0.000000, "numericField2": 0.000000, "numericField1": 0.000000, "paidAmount":
86250000.000000, "charField10": "" }, { "charField8": "", "charField9": "",
"charField6": "", "charField7": "", "numericField10": 0.000000, "charField4":
"", "dueDate": "10/11/2016", "charField5": "", "description": null, "branch": {
"optLock": 2, "posTableCount3": null, "posTableCount4": null, "posTableCount1":
null, "posTableCount2": null, "posWarehouseId": null, "posServiceChargeValue":
null, "locationId": 103, "posRoundingType": null, "posTableArea2": null,
"posTableArea1": null, "id": 103, "posTableArea5": null, "posEnableTakeAway":
false, "posTableArea4": null, "posTaxable": false, "posTableArea3": null,
"posBranchCode": null, "posServiceChargeType": null, "defaultBranch": false,
"suspended": false, "posTableCount5": null, "phoneNumber": null,
"posEnableDelivery": false, "name": "SURABAYA", "userRoleId": 52, "nitku": null
}, "number": "EXP.2016.10.00001", "transDate": "31/10/2016", "charField2": "",
"statusName": "Terbayar", "charField3": "", "checked": false, "dueDateView": "10
Nov 2016", "id": 1700, "charField1": "", "transDateView": "31 Oct 2016",
"approvalStatus": "APPROVED", "dateField2": null, "amount": 52500000.000000,
"attachmentExist": false, "dateField1": null, "createdByUserName": "Darwin_SAC",
"numericField9": 0.000000, "numericField8": 0.000000, "numericField7": 0.000000,
"numericField6": 0.000000, "numericField5": 0.000000, "numericField4": 0.000000,
"numericField3": 0.000000, "numericField2": 0.000000, "numericField1": 0.000000,
"paidAmount": 52500000.000000, "charField10": "" } ], "sp": { "page": 1, "sort":
null, "pageSize": 20, "pageCount": 1, "rowCount": 6, "start": 0, "limit": 20 } }

Detai expense accrual: { "s": true, "d": { "charField8": "", "charField9": "",
"charField6": "", "charField7": "", "numericField10": 0.000000, "charField4":
"", "foodDelivery": false, "charField5": "", "optLock": 3, "receiveItem": false,
"number": "EXP.2016.12.00006", "charField2": "", "charField3": "",
"dueDateView": "06 Jan 2017", "charField1": "", "id": 1705, "transDateView": "30
Dec 2016", "dateField2": null, "branchId": 50, "dateField1": null,
"materialAllocation": false, "salesInvoice": false, "billOfMaterial": false,
"employeeLoanSettlement": false, "purchaseInvoice": false, "salesOrder": false,
"commentCount": 0, "transferOrder": false, "employeePayment": false,
"expenseAccrual": true, "salesReturn": false, "paidAmount": 0.000000,
"charField10": "", "status": "ON_PROCESS", "processStages": false,
"employeeLoanInstallment": false, "bankTransfer": false, "preliminarySurvey":
false, "employeeLoan": false, "journalId": 2585, "jobOrder": false,
"paymentHistory": [], "detailAccount": [ { "dataClassification10": null,
"detailName": "Bunga Pinjaman", "departmentId": null, "optLock": 1, "memo":
null, "project": null, "expenseName": "Bunga Pinjaman",
"dataClassification10Id": null, "dataClassification9Id": null, "id": 1705,
"dataClassification8Id": null, "department": null, "dataClassification7Id":
null, "dataClassification6Id": null, "seq": 1, "dataClassification5Id": null,
"dataClassification4Id": null, "dataClassification1": null,
"dataClassification3Id": null, "dataClassification2Id": null, "amount":
1.000000, "dataClassification3": null, "dataClassification1Id": null,
"dataClassification2": null, "dataClassification5": null, "dataClassification4":
null, "dataClassification7": null, "dataClassification6": null,
"dataClassification9": null, "dataClassification8": null, "accountId": 381,
"expenseAccrualId": 1705, "projectId": null, "account": { "no": "711.000-03",
"sub": true, "parent": { "no": "711.000-00", "sub": false, "parent": { "no":
null, "sub": false, "parent": null, "lvl": 0, "accountType": null, "optLock": 0,
"memo": null, "accountTypeName": "", "parentNode": true, "nameWithIndent":
"Root", "suspended": false, "autoNumberTransactionId": null,
"nameWithIndentStrip": "Root", "fiscal": false, "noWithIndent": "null", "name":
"Root", "id": 50, "currencyId": null }, "lvl": 1, "accountType":
"OTHER_EXPENSE", "optLock": 0, "memo": null, "accountTypeName": "Beban Lainnya",
"parentNode": true, "nameWithIndent": "Biaya Diluar Usaha", "suspended": false,
"autoNumberTransactionId": null, "nameWithIndentStrip": "Biaya Diluar Usaha",
"fiscal": false, "noWithIndent": "711.000-00", "name": "Biaya Diluar Usaha",
"id": 378, "currencyId": 50 }, "lvl": 2, "accountType": "OTHER_EXPENSE",
"optLock": 2, "memo": null, "accountTypeName": "Beban Lainnya", "parentNode":
false, "nameWithIndent": "&nbsp;&nbsp;&nbsp;&nbsp;Bunga Pinjaman", "suspended":
false, "autoNumberTransactionId": null, "nameWithIndentStrip": "- Bunga
Pinjaman", "fiscal": false, "noWithIndent":
"&nbsp;&nbsp;&nbsp;&nbsp;711.000-03", "name": "Bunga Pinjaman", "id": 381,
"currencyId": 50 } } ], "customerClaim": false, "journal": false,
"deliveryPacking": false, "statusName": "Sedang diproses", "vendorPrice": false,
"deliveryOrder": false, "salesDownPayment": false, "approvalTypeNumberId": null,
"purchaseReturn": false, "onlineOrder": false, "dueDate": "06/01/2017",
"stockOpnameResult": false, "exchangeInvoice": false, "expensePayableId": 2105,
"rollOver": false, "paymentPointOnlineBank": false, "employeeLoanDisbursement":
false, "manufactureOrder": false, "itemAdjustment": false, "finishedProject":
false, "periodEnd": false, "workOrder": false, "purchaseDownPayment": false,
"canProcess": true, "assetTransfer": false, "recurringDetailId": 52,
"stockOpnameOrder": false, "salesCheckIn": false, "approvalDetailList": [],
"salesQuotation": false, "fixedAssetEdited": false, "manualApprovalNumber":
null, "purchaseRequisition": false, "finishedGoodSlip": false,
"purchasePayment": false, "description": null, "otherDeposit": false,
"otherPayment": false, "costDistribution": false, "itemTransfer": false,
"budgetPlan": false, "vendorClaim": false, "rate": 1.000000, "transDate":
"30/12/2016", "expensePayable": { "no": "214.200-08", "sub": true, "parent": {
"no": "214.200-00", "sub": true, "parent": { "no": "214.000-00", "sub": false,
"parent": { "no": null, "sub": false, "parent": null, "lvl": 0, "accountType":
null, "optLock": 0, "memo": null, "accountTypeName": "", "parentNode": true,
"nameWithIndent": "Root", "suspended": false, "autoNumberTransactionId": null,
"nameWithIndentStrip": "Root", "fiscal": false, "noWithIndent": "null", "name":
"Root", "id": 50, "currencyId": null }, "lvl": 1, "accountType":
"OTHER_CURRENT_LIABILITY", "optLock": 0, "memo": null, "accountTypeName":
"Liabilitas Jangka Pendek", "parentNode": true, "nameWithIndent": "Biaya Yang
Masih Harus Dibayar", "suspended": false, "autoNumberTransactionId": null,
"nameWithIndentStrip": "Biaya Yang Masih Harus Dibayar", "fiscal": false,
"noWithIndent": "214.000-00", "name": "Biaya Yang Masih Harus Dibayar", "id":
280, "currencyId": 50 }, "lvl": 2, "accountType": "OTHER_CURRENT_LIABILITY",
"optLock": 0, "memo": null, "accountTypeName": "Liabilitas Jangka Pendek",
"parentNode": true, "nameWithIndent": "&nbsp;&nbsp;&nbsp;&nbsp;Biaya Yang Masih
Harus Dibayar Surabaya", "suspended": false, "autoNumberTransactionId": null,
"nameWithIndentStrip": "- Biaya Yang Masih Harus Dibayar Surabaya", "fiscal":
false, "noWithIndent": "&nbsp;&nbsp;&nbsp;&nbsp;214.200-00", "name": "Biaya Yang
Masih Harus Dibayar Surabaya", "id": 286, "currencyId": 50 }, "lvl": 3,
"accountType": "OTHER_CURRENT_LIABILITY", "optLock": 0, "memo": null,
"accountTypeName": "Liabilitas Jangka Pendek", "parentNode": false,
"nameWithIndent": "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;BYMD - Hutang
Bunga Bank Surabaya", "suspended": false, "autoNumberTransactionId": null,
"nameWithIndentStrip": "- - BYMD - Hutang Bunga Bank Surabaya", "fiscal": false,
"noWithIndent": "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;214.200-08",
"name": "BYMD - Hutang Bunga Bank Surabaya", "currency": { "symbol": "Rp",
"defaultArAccountId": 114, "code": "IDR", "defaultSalesDiscAccountId": 324,
"optLock": 9, "currencyConverterType": "TO_LOCAL", "defaultAdvSalesAccountId":
252, "exchangeRateSymbolCode": "Rp", "defaultAdvPurchaseAccountId": 141,
"defaultRealizeGlAccountId": 373, "name": "Indonesian Rupiah", "codeSymbol":
"IDR Rp", "id": 50, "defaultApAccountId": 225, "defaultUnrealizeGlAccountId":
373, "converterTypeName": "1 IDR=XXX IDR" }, "id": 2105, "currencyId": 50 },
"says": "Satu ", "salesReceipt": false, "materialEquipment": false,
"approvalStatus": "APPROVED", "amount": 1.000000, "materialSlip": false,
"attachmentExist": false, "sellingPriceAdjustment": false, "materialAdjustment":
false, "numericField9": 0.000000, "numericField8": 0.000000, "numericField7":
0.000000, "createdBy": 801, "numericField6": 0.000000, "numericField5":
0.000000, "numericField4": 0.000000, "purchaseOrder": false, "numericField3":
0.000000, "fixedAsset": false, "numericField2": 0.000000, "attachmentCount": 0,
"numericField1": 0.000000, "standardProductCost": false } }

# ===================================== Journal

---

## 7. Journal Voucher (Jurnal Umum)

### 7.1 Relasi dengan ERD

> **Tabel di ERD:** `gl_journal_vouchers`, `gl_journal_details`  
> **Relasi:**
>
> - `gl_journal_vouchers ||--|{ gl_journal_details : contains`
> - `gl_accounts ||--o{ gl_journal_details : "debit/credit account"`
> - `currencies ||--o{ gl_journal_vouchers : "transaction currency"`
> - `transaction_numberings ||--o{ gl_journal_vouchers : "number source"`

Berdasarkan kombinasi mendalam dari **Gambar UI** yang Anda kirimkan dan
**Payload JSON** sebelumnya, ini adalah analisis final, spesifikasi database,
dan logika bisnis untuk fitur **Jurnal Umum (Journal Voucher)** agar 100%
identik dengan Accurate Online.

Analisis ini mencakup detail layout UI yang presisi, validasi kompleks
(Subsidiary & Multi-currency), serta struktur database yang mendukungnya.

---

### 2. Desain Database Final (`schema.sql`)

Struktur ini mengakomodasi fitur Auto Numbering yang kompleks dan Subsidiary
Ledger.

```sql
-- 1. HEADER JURNAL
CREATE TABLE gl_journal_vouchers (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,

    -- IDENTITAS
    transaction_number VARCHAR(50) NOT NULL UNIQUE, -- "JV.2026.12.00001"
    trans_date DATE NOT NULL,

    -- CONFIG AUTO NUMBER
    -- Menyimpan ID format penomoran yang dipakai (misal ID 97 utk Bank BCA)
    numbering_format_id BIGINT NULL,

    -- DESKRIPSI UTAMA
    description TEXT NULL,

    -- TOTAL (Denormalized)
    total_amount DECIMAL(25, 4) DEFAULT 0, -- Total Debit/Kredit (Harus sama)

    -- STATUS
    status VARCHAR(20) DEFAULT 'POSTED', -- 'DRAFT', 'POSTED', 'VOID'

    -- META
    created_by BIGINT,
    updated_by BIGINT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_jv_numbering FOREIGN KEY (numbering_format_id) REFERENCES transaction_numberings(id)
);

-- 2. DETAIL JURNAL (BARIS AKUN)
CREATE TABLE gl_journal_details (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    journal_voucher_id BIGINT NOT NULL,

    sequence INT NOT NULL, -- Urutan baris (1, 2, 3...)

    -- AKUN GL
    account_id BIGINT NOT NULL,

    -- POSISI & NILAI
    debit_amount DECIMAL(25, 4) DEFAULT 0,
    credit_amount DECIMAL(25, 4) DEFAULT 0,

    -- SUBSIDIARY (BUKU PEMBANTU) - Logic Modal Detail
    -- Kolom ini diisi jika akun butuh rincian Pelanggan/Pemasok
    subsidiary_type VARCHAR(20) NULL, -- 'CUSTOMER', 'VENDOR', 'EMPLOYEE'
    subsidiary_id BIGINT NULL,        -- ID dari tabel partners/employees

    -- MATA UANG (Jika akun valas)
    currency_id BIGINT NOT NULL DEFAULT 50, -- IDR
    exchange_rate DECIMAL(20, 6) DEFAULT 1,
    prime_amount DECIMAL(25, 4) DEFAULT 0, -- Nilai asli valas

    memo VARCHAR(255) NULL, -- Catatan per baris

    CONSTRAINT fk_jvd_header FOREIGN KEY (journal_voucher_id) REFERENCES gl_journal_vouchers(id) ON DELETE CASCADE,
    CONSTRAINT fk_jvd_account FOREIGN KEY (account_id) REFERENCES gl_accounts(id),

    -- CONSTRAINT: Baris tidak boleh 0 di kedua sisi, dan tidak boleh isi dua-duanya
    CONSTRAINT check_entry CHECK (
        (debit_amount > 0 AND credit_amount = 0) OR
        (debit_amount = 0 AND credit_amount > 0)
    )
);

```

---

### 3. Logika Form & Validasi (Frontend Logic)

#### A. Logic Input "Smart Grid"

Saat user mengetik di baris pencarian akun (`Cari/Pilih Akun Perkiraan...`):

1. **Filter:** Tampilkan akun Level Terbawah (Detail) saja. Header dilarang.
2. **Action:** Saat akun dipilih (Enter/Click), sistem otomatis:

- Membuat baris baru di grid.
- Membuka **Modal Detail Akun** (`image_d67261.png`) jika akun tersebut butuh
  data tambahan (Subsidiary).
- Atau langsung fokus ke kolom **Debit** di grid jika akun biasa.

#### B. Logic "Modal Detail Akun"

Modal ini muncul untuk mengisi detail kompleks.

- **Radio Button Debit/Kredit:** Mengubah state input. Jika pilih Debit, input
  Kredit disabled/0.
- **Subsidiary Logic:**
- Cek `gl_accounts.subledger_type` (dari analisis COA sebelumnya).
- Jika `AR` (Piutang) -> Wajib pilih **Pelanggan**.
- Jika `AP` (Utang) -> Wajib pilih **Pemasok**.
- Jika `NONE` -> Field Pelanggan/Pemasok **Hidden/Disabled**.

#### C. Validasi Simpan (Submit)

Sebelum kirim ke backend, Frontend validasi:

1. `Sum(Debit) === Sum(Kredit)`. Toleransi selisih 0.
2. `Total > 0`. Tidak boleh simpan jurnal kosong.
3. Semua baris yang butuh Subsidiary sudah terisi `subsidiary_id`.

---

### 4. Mock Seed Data (Simulasi Transaksi)

Berikut SQL untuk memasukkan data dummy yang persis dengan `image_d671e3.png`
(Jurnal Penyusutan).

```sql
-- 1. Insert Header
INSERT INTO gl_journal_vouchers
(id, transaction_number, trans_date, numbering_format_id, description, total_amount, status)
VALUES
(102951, 'JV.2026.12.00001', '2026-12-31', 97, 'Proses Akhir Bulan (Desember, 2026)', 5409366458.33, 'POSTED');

-- 2. Insert Details
-- Baris 1: Beban Penyusutan (Debit)
INSERT INTO gl_journal_details
(journal_voucher_id, sequence, account_id, debit_amount, credit_amount, memo)
VALUES
(102951, 1, 61200103, 5818750, 0, 'Beban Penyusutan Peralatan & Perlengkapan Kantor');

-- Baris 2: Akumulasi Penyusutan (Kredit) - Lihat Image d67261.png
INSERT INTO gl_journal_details
(journal_voucher_id, sequence, account_id, debit_amount, credit_amount, memo)
VALUES
(102951, 2, 12220003, 0, 5818750, 'Akm. Peny. Peralatan & Perlengkapan Surabaya');

-- Baris 3: Beban Penyusutan Kendaraan (Debit)
INSERT INTO gl_journal_details
(journal_voucher_id, sequence, account_id, debit_amount, credit_amount, memo)
VALUES
(102951, 3, 61200102, 179666666.66, 0, 'Beban Penyusutan Kendaraan');

-- Baris 4: Akumulasi Penyusutan Kendaraan (Kredit)
INSERT INTO gl_journal_details
(journal_voucher_id, sequence, account_id, debit_amount, credit_amount, memo)
VALUES
(102951, 4, 12220002, 0, 179666666.66, 'Akm. Peny. Kendaraan Surabaya');

```

---

### 5. API Payload (Create/Update)

Format JSON yang dikirim Frontend ke Backend.

```json
{
  "id": null,
  "transaction_number": "AUTO",
  "trans_date": "2026-12-31",
  "numbering_format_id": 50, // ID Format "Jurnal Umum"
  "description": "Jurnal Penyesuaian Akhir Tahun",

  "details": [
    {
      "account_id": 61200103,
      "debit": 5818750,
      "credit": 0,
      "memo": "Beban Penyusutan",
      // Subsidiary info (jika ada)
      "subsidiary_type": null,
      "subsidiary_id": null
    },
    {
      "account_id": 12220003,
      "debit": 0,
      "credit": 5818750,
      "memo": "Akumulasi Penyusutan",
      "subsidiary_type": null,
      "subsidiary_id": null
    }
  ]
}
```

### 6. Fitur "Ambil" & "Dokumen" (Side Features)

- **Tombol Ambil (Get):** Berfungsi untuk menyalin (_Copy Transaction_) dari
  Jurnal yang sudah disimpan sebagai "Favorit" atau "Berulang".
- **Dokumen (Attachment):** Tombol klip kertas (`image_d6756c.png`).
- _UX:_ Buka pop-up upload file.
- _Backend:_ Simpan ke tabel `transaction_attachments` (polymorphic relation).

---

### 1. Desain Layout Modal Utama (Parent Modal)

Modal ini berukuran besar (XL/Fullscreen) untuk menampung grid yang lebar.

#### A. Header Form (Sticky Top)

- **Judul:** "Jurnal Umum" atau "Ubah Jurnal Umum".
- **Status Bar:** Badge Status (misal: _Draf_ atau _Diposting_).
- **Field Input:**

1. **Tanggal:** _Datepicker_ (Default: Hari ini).
2. **Nomor #:** _Toggle_ (Auto) + _Input Text_.
3. **Tipe Transaksi:** _Read-only Text_ ("Jurnal Umum").
4. **Tombol "Ambil":** _Dropdown_ (Favorit / Transaksi Berulang).

#### B. Grid Rincian Jurnal (The Core)

Tabel input dinamis.

| Kolom               | Tipe Input        | Behavior / Logic                                                 |
| ------------------- | ----------------- | ---------------------------------------------------------------- |
| **Cari/Pilih Akun** | Searchable Select | **Trigger Utama.** Saat dipilih, sistem mengecek tipe akun.      |
| **Nama Akun**       | Text (Read-only)  | Terisi otomatis dari master akun.                                |
| **Debit**           | Currency Input    | Jika diisi > 0, kolom Kredit otomatis 0 & Disabled.              |
| **Kredit**          | Currency Input    | Jika diisi > 0, kolom Debit otomatis 0 & Disabled.               |
| **Info Tambahan**   | Badge/Icon        | Menampilkan ikon "Orang" jika ada data Pelanggan/Pemasok terisi. |
| **Aksi**            | Icon Button       | Edit (Pensil) & Hapus (Tong Sampah).                             |

#### C. Footer Form (Sticky Bottom)

- **Total Debit & Total Kredit:** Teks besar.
- _Warna:_ **Hitam** jika Balance, **Merah** jika Tidak Balance.

- **Tombol Lampiran (Klip):** Di pojok kiri bawah.
- **Tombol Aksi:** "Batal" dan "Simpan".

---

### 2. Logika "Detail Akun" (Perbedaan Input Sesuai COA)

Ini adalah fitur kunci Accurate. Karena tabel grid utama sempit, input detail
seperti Pelanggan/Pemasok dilakukan via **Modal Kedua (Nested Modal/Pop-over)**
atau Expander.

**Trigger:** Terjadi saat user memilih Akun di Grid, atau menekan tombol Edit
(Pensil).

#### Skenario 1: Akun Biasa (Misal: Beban Listrik)

- **Input:** Langsung di Grid Utama.
- **Detail Modal:** Tidak wajib muncul otomatis, tapi bisa dibuka untuk isi
  Memo/Catatan baris.

#### Skenario 2: Akun Piutang/Utang (AR/AP)

- **Logic:** Sistem mendeteksi `account_type` = `ACCOUNT_RECEIVABLE` atau
  `ACCOUNT_PAYABLE`.
- **Behavior:**

1. **Wajib** membuka "Modal Detail Akun".
2. Di dalam Modal Detail, muncul field tambahan: **"Pelanggan/Pemasok"**.
3. Field ini **Mandatory**. User tidak bisa simpan baris jika kosong.

#### Desain "Modal Detail Akun" (Pop-up Kecil)

Seperti referensi gambar `image_d67261.png` sebelumnya:

1. **Info Akun:** Nama & Kode (Read-only).
2. **Nilai:** Radio Button [Debit / Kredit] + Input Nominal.
3. **Subsidiary Field (Dinamis):**

- Jika Tipe Akun = AR -> Label: "Pelanggan", Data: List Customer.
- Jika Tipe Akun = AP -> Label: "Pemasok", Data: List Vendor.
- Jika Tipe Akun = Lainnya -> Hidden.

4. **Info Lainnya:** Departemen, Proyek (Dropdown).

---

### 3. Logika "Auto-Balancing" (Cerdas)

Fitur ini mempercepat kerja akuntan agar tidak perlu mengetik ulang angka
penyeimbang.

**Skenario:**

1. User mengisi Baris 1: **Debit 1.000.000**.
2. User menekan `Enter` atau klik `Tambah Baris`.
3. **System Action:**

- Hitung Selisih: .
- Sistem mendeteksi selisih positif (Kelebihan Debit).
- **Otomatisasi:** Pada Baris 2, sistem langsung mengisi kolom **Kredit** dengan
  nilai **1.000.000** dan memfokuskan kursor ke kolom "Cari Akun".

4. User tinggal memilih Akun (misal: Kas), dan enter. Selesai.

**Rumus Logic:**

```javascript
const totalDebit = details.reduce((sum, item) => sum + item.debit, 0);
const totalCredit = details.reduce((sum, item) => sum + item.credit, 0);
const balance = totalDebit - totalCredit;

if (balance > 0) {
  // Kurang di sisi Kredit
  newRow.credit = balance;
  newRow.debit = 0;
} else if (balance < 0) {
  // Kurang di sisi Debit
  newRow.debit = Math.abs(balance);
  newRow.credit = 0;
}
```

---

### 4. Fitur Upload Dokumen (Attachment)

**Lokasi:** Tombol ikon Klip Kertas (biasanya warna biru) di samping panel kanan
atau footer.

**Flow:**

1. Klik Ikon -> Muncul Pop-up Upload.
2. **Drag & Drop** file (PDF/Image).
3. **Preview List:** Menampilkan nama file yang akan diupload.
4. **Proses:**

- Upload berjalan _asynchronous_ ke Temporary Storage.
- Server mengembalikan `attachment_id`.
- Frontend menyimpan ID ini dalam array `attachmentIds` di payload utama.

---

### 5. Validasi & Rules (Frontend & Backend)

#### A. Validasi Real-time (Frontend)

1. **Block Double Entry:** Dalam satu baris, kolom Debit dan Kredit tidak boleh
   terisi dua-duanya. Jika user ketik Debit, Kredit jadi 0/Disabled.
2. **Required Subsidiary:** Jika akun tipe Piutang/Utang dipilih tapi
   Pelanggan/Pemasok belum diisi, baris tersebut ditandai **Merah** atau muncul
   _tooltip error_.
3. **Balance Check:** Tampilkan total di footer dengan warna Merah jika tidak
   seimbang. Tombol Simpan bisa dibuat _Warning_ atau _Disabled_ (tergantung
   ketatnya aturan perusahaan, Accurate biasanya mengizinkan simpan unbalanced
   sebagai Draf, tapi memblokir Posting).

#### B. Validasi Final (Saat Klik Simpan)

1. **Zero Transaction:** Total Debit & Kredit tidak boleh 0.
2. **Balance Check (Strict):** `Total Debit === Total Kredit`.
3. **Subsidiary Completeness:** Cek ulang apakah semua akun AR/AP sudah punya
   pasangan Partner ID.
4. **Period Lock:** Cek apakah Tanggal Transaksi < Tanggal Tutup Buku Terakhir.

---

### 6. Payload JSON (Data Structure)

Ini adalah struktur data final yang dikirim ke Backend.

```json
{
  "id": null, // Null = Create, Ada Isi = Update
  "transaction_number": "JV.2026.01.0001", // Hasil generate jika manual
  "is_auto_number": false, // Toggle state
  "trans_date": "2026-01-18",
  "description": "Penyesuaian Saldo Awal Piutang",

  // DOKUMEN PENDUKUNG
  "attachment_ids": ["uuid-file-1", "uuid-file-2"],

  // RINCIAN JURNAL
  "details": [
    {
      "seq": 1,
      "account_id": 1102, // Akun Piutang Usaha (AR)
      "debit": 5000000,
      "credit": 0,
      "memo": "Faktur Inv-001",

      // LOGIC PERBEDAAN INPUT (Subsidiary)
      // Wajib ada karena akun ini tipe AR
      "subsidiary_type": "CUSTOMER",
      "subsidiary_id": 501, // ID Pelanggan "PT Maju Jaya"

      "department_id": null
    },
    {
      "seq": 2,
      "account_id": 3001, // Akun Modal Awal (Equity)
      "debit": 0,
      "credit": 5000000, // Auto-filled by logic
      "memo": "Saldo Awal",

      // Akun Equity tidak butuh subsidiary
      "subsidiary_type": null,
      "subsidiary_id": null,

      "department_id": null
    }
  ]
}
```

# ===================================== Anggaran

---

## 8. Budget Management (Anggaran)

### 8.1 Relasi dengan ERD

> **Tabel di ERD:** `account_budget_targets`, `account_budget_target_details`,
> `account_budget_transfers`  
> **Relasi:**
>
> - `account_budget_targets ||--|{ account_budget_target_details : monthly_breakdown`
> - `gl_accounts ||--o{ account_budget_targets : "budgeted account"`
> - `account_budget_transfers` manages reallocations between accounts

### 8.2 Desain Database (`schema.sql`)

Kita membutuhkan struktur untuk menyimpan Master Anggaran dan Transaksi Transfer
Anggaran.

#### A. Tabel Master Anggaran: `account_budget_targets`

Menyimpan target anggaran (budget plan) per periode.

```sql
CREATE TABLE account_budget_targets (
    id BIGINT PRIMARY KEY AUTO_INCREMENT, -- JSON: "id": 100150

    -- PERIODE & SCOPE
    budget_year INT NOT NULL,             -- JSON: "budgetYear": 2026
    budget_month INT NOT NULL,            -- JSON: "budgetMonth": 1 (Januari)

    scope_type VARCHAR(20) DEFAULT 'GENERAL',
    -- JSON: "scopeType": "GENERAL" atau "DEPARTMENT"

    -- ENTITAS (Jika Scope = DEPARTMENT)
    department_id BIGINT NULL,
    project_id BIGINT NULL,

    -- META
    analyst_name VARCHAR(100) NULL,       -- JSON: "analystName"
    notes TEXT NULL,                      -- JSON: "notes"

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    -- CONSTRAINT: Satu periode hanya boleh ada satu budget plan per scope
    UNIQUE KEY uniq_budget_period (budget_year, budget_month, scope_type, department_id, project_id)
);

```

#### B. Tabel Detail Anggaran: `account_budget_target_details`

Menyimpan nilai anggaran per akun.

```sql
CREATE TABLE account_budget_target_details (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,

    account_budget_target_id BIGINT NOT NULL, -- Relasi ke Header

    -- AKUN GL
    account_id BIGINT NOT NULL,           -- JSON: "accountId": 314

    -- NILAI ANGGARAN AWAL
    amount_period DECIMAL(25, 4) NOT NULL DEFAULT 0, -- JSON: "amountPeriod": 1200000

    -- NILAI REALISASI (Denormalized / Calculated)
    -- Diupdate saat ada transaksi expense/journal
    used_amount DECIMAL(25, 4) DEFAULT 0,

    -- NILAI SETELAH TRANSFER
    -- Diupdate saat ada Transfer Anggaran
    adjusted_amount DECIMAL(25, 4) DEFAULT 0,
    -- Logic: adjusted_amount = amount_period + transfer_in - transfer_out

    CONSTRAINT fk_budget_header FOREIGN KEY (account_budget_target_id) REFERENCES account_budget_targets(id),
    CONSTRAINT fk_budget_account FOREIGN KEY (account_id) REFERENCES gl_accounts(id)
);

```

#### C. Tabel Transfer Anggaran: `account_budget_transfers`

Mencatat perpindahan dana antar pos anggaran.

```sql
CREATE TABLE account_budget_transfers (
    id BIGINT PRIMARY KEY AUTO_INCREMENT, -- JSON: "id": 101953

    -- IDENTITAS TRANSAKSI
    transaction_number VARCHAR(50) NOT NULL UNIQUE, -- JSON: "number": "BTF.2026.01.00001"
    trans_date DATE NOT NULL,

    -- PERIODE ANGGARAN (Sumber & Tujuan)
    transfer_year INT NOT NULL,           -- JSON: "year": 2026

    -- SUMBER (FROM)
    from_month INT NOT NULL,              -- JSON: "transferFromMonth": 1
    from_account_id BIGINT NOT NULL,      -- JSON: "transferFromAccountId"

    -- TUJUAN (TO)
    to_month INT NOT NULL,                -- JSON: "transferToMonth": 2 (Bisa beda bulan)
    to_account_id BIGINT NOT NULL,        -- JSON: "transferToAccountId"

    -- NILAI
    transfer_amount DECIMAL(25, 4) NOT NULL, -- JSON: "transferAmount": 600000

    description TEXT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_btf_from_acc FOREIGN KEY (from_account_id) REFERENCES gl_accounts(id),
    CONSTRAINT fk_btf_to_acc FOREIGN KEY (to_account_id) REFERENCES gl_accounts(id)
);

```

---

### 2. Logika Form Input & UI (Frontend)

#### A. Form Master Anggaran (`image_518389.png`)

- **Header:**
- **Bulan & Tahun:** Dropdown (Januari - Desember) + Input Tahun.
- **Tipe (Scope):** Dropdown ("Umum" atau "Per Departemen").
- **Tombol "Ambil":** Fitur untuk _Copy Budget_ dari bulan lalu atau _Import
  Excel_.

- **Grid Rincian:**
- **Akun:** Searchable Select (Hanya akun Laba Rugi / Expense).
- **Anggaran:** Input Currency.

- **Validasi:**
- Satu akun tidak boleh muncul 2 kali di grid yang sama.
- Nilai anggaran tidak boleh negatif.

#### B. Form Transfer Anggaran (`image_512d6c.png`)

Form ini unik karena membandingkan dua sisi (Kiri: Sumber, Kanan: Tujuan).

- **Header:**
- **Tahun:** Input Tahun Anggaran.
- **No Transfer:** Auto Numbering.

- **Sisi Kiri (Dari Anggaran):**
- **Bulan:** Dropdown (Pilih bulan sumber).
- **Anggaran (Akun):** Searchable Select.
- **Sisa Anggaran:** _Read-only Display_. Menampilkan
  `(adjusted_amount - used_amount)` dari akun tersebut.

- **Sisi Kanan (Ke Anggaran):**
- **Bulan:** Dropdown (Pilih bulan tujuan, bisa bulan depan).
- **Anggaran (Akun):** Searchable Select.

- **Nilai Transfer:** Input Currency.
- **Validasi:** Tidak boleh > Sisa Anggaran Sumber.

---

### 3. Logika Bisnis & Perhitungan (Backend Logic)

#### A. Menghitung "Sisa Anggaran" (Real-time)

Sisa Anggaran bukan field statis, tapi kalkulasi dinamis:

**SQL Query Logic:**

```sql
SELECT
    d.amount_period
    + COALESCE((SELECT SUM(transfer_amount) FROM account_budget_transfers WHERE to_account_id = d.account_id AND to_month = h.budget_month), 0)
    - COALESCE((SELECT SUM(transfer_amount) FROM account_budget_transfers WHERE from_account_id = d.account_id AND from_month = h.budget_month), 0)
    - d.used_amount
    AS sisa_anggaran
FROM account_budget_target_details d
JOIN account_budget_targets h ON d.account_budget_target_id = h.id
WHERE d.account_id = ? AND h.budget_month = ? AND h.budget_year = ?

```

#### B. Update Realisasi (Trigger dari Transaksi Lain)

Setiap kali ada transaksi **Jurnal Umum**, **Faktur Pembelian**, atau
**Pencatatan Beban** yang menggunakan akun Beban:

1. Sistem mengecek apakah ada Anggaran aktif untuk akun tersebut di periode
   transaksi.
2. Jika ada, sistem meng-update kolom `used_amount` di tabel
   `account_budget_target_details`.
3. **Warning System:** Jika
   `(used_amount + nilai_transaksi_baru) > adjusted_amount`, sistem memberikan
   peringatan (Warning) saat user mencoba simpan transaksi: _"Over Budget:
   Transaksi ini melampaui sisa anggaran akun X"_.

#### C. Proses Transfer Anggaran

Saat Transfer Anggaran disimpan:

1. **Validasi:** Pastikan Akun Sumber memiliki sisa dana yang cukup.
2. **Action:** Tidak mengubah `amount_period` (agar history budget awal
   terjaga). Sistem hanya mencatat history di tabel `account_budget_transfers`
   yang nantinya dipakai di rumus kalkulasi Sisa Anggaran.

---

### 4. Mock Seed Data (Simulasi)

Berdasarkan gambar `image_511e8c.png` (Monitor Anggaran).

```sql
-- 1. Header Anggaran Januari 2026
INSERT INTO account_budget_targets (id, budget_year, budget_month, scope_type)
VALUES (100150, 2026, 1, 'GENERAL');

-- 2. Detail Anggaran
-- Akun 411.000-01 (Penjualan HP): Budget 1.200.000
INSERT INTO account_budget_target_details (account_budget_target_id, account_id, amount_period)
VALUES (100150, 314, 1200000);

-- Akun 411.000-02 (Penjualan Sparepart): Budget 1.222.222
INSERT INTO account_budget_target_details (account_budget_target_id, account_id, amount_period)
VALUES (100150, 315, 1222222);

-- 3. Transaksi Transfer Anggaran
-- Pindah 600.000 dari HP ke Sparepart
INSERT INTO account_budget_transfers
(transaction_number, trans_date, transfer_year, from_month, from_account_id, to_month, to_account_id, transfer_amount)
VALUES
('BTF.2026.01.00001', '2026-01-18', 2026, 1, 314, 2, 315, 600000);
-- Note: di JSON transferToMonth = 2 (Februari), jadi ini transfer lintas bulan.

```

---

## 9. Period End (Proses Akhir Bulan)

### 9.1 Relasi dengan ERD

> **Tabel di ERD:** `period_ends`, `period_end_exchange_rates`,
> `gl_account_monthly_balances`  
> **Relasi:**
>
> - `period_ends ||--|{ period_end_exchange_rates : "forex revaluation"`
> - Period End updates `gl_account_monthly_balances` for reporting

### 9.2 Konsep & Alur Kerja (`Business Logic`)

Fitur ini bukan sekadar mengunci tanggal, tapi melakukan kalkulasi berat secara
otomatis.

#### A. Input Form (UI)

Menu ini sangat sederhana. User hanya memilih periode.

1. **Bulan:** Dropdown (Januari - Desember).
2. **Tahun:** Input Angka (misal 2026).
3. **Mata Uang (Otomatis):** Sistem akan meminta input **Kurs Akhir Bulan**
   untuk setiap mata uang asing yang aktif (USD, SGD) terhadap IDR.

#### B. Output (Transaksi yang Terbentuk)

Saat tombol **Simpan** ditekan, sistem melakukan 3 hal:

1. **Generate Transaksi `PED` (Period End Depreciation):** Menjurnal beban
   penyusutan aset tetap.
2. **Generate Transaksi `PEU` (Period End Unrealized):** Menjurnal selisih kurs
   belum terealisasi untuk akun Kas/Bank, Piutang, dan Utang Valas.
3. **Update Lock Date:** Mengunci database agar tidak ada yang bisa edit
   transaksi di periode tersebut atau sebelumnya.

---

### 2. Desain Database (`schema.sql`)

Kita membutuhkan tabel untuk mencatat histori proses akhir bulan dan tabel
preferensi untuk _Lock Date_.

#### A. Tabel History: `period_ends`

Menyimpan data eksekusi proses akhir bulan.

```sql
CREATE TABLE period_ends (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,

    -- IDENTITAS
    transaction_number VARCHAR(50) NOT NULL UNIQUE, -- "PE.2026.01"
    period_month INT NOT NULL,  -- 1
    period_year INT NOT NULL,   -- 2026

    -- STATUS
    status VARCHAR(20) DEFAULT 'CLOSED', -- 'CLOSED', 'OPEN' (Jika dihapus/batalkan)

    -- LINK KE JURNAL OTOMATIS
    -- Accurate memisahkan jurnal penyusutan & revaluasi
    depreciation_journal_id BIGINT NULL, -- Relasi ke gl_journal_vouchers (Tipe PED)
    unrealized_journal_id BIGINT NULL,   -- Relasi ke gl_journal_vouchers (Tipe PEU)

    -- META
    created_by BIGINT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    -- CONSTRAINT: Satu bulan hanya boleh satu kali proses akhir bulan
    UNIQUE KEY uniq_period (period_month, period_year)
);

```

#### B. Tabel Kurs Akhir Bulan: `period_end_exchange_rates`

Menyimpan kurs yang dipakai saat revaluasi (Snapshot).

```sql
CREATE TABLE period_end_exchange_rates (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    period_end_id BIGINT NOT NULL,

    currency_id BIGINT NOT NULL, -- USD, SGD
    rate DECIMAL(20, 6) NOT NULL, -- Kurs Pajak/Tengah BI per akhir bulan

    CONSTRAINT fk_pe_rate FOREIGN KEY (period_end_id) REFERENCES period_ends(id)
);

```

---

### 3. Logika Backend (The Engine)

Ini adalah bagian tersulit. Berikut pseudocode logic yang sesuai dengan
Accurate.

#### Logic 1: Penyusutan Aset Tetap (Depreciation)

- **Trigger:** Mencari semua aset aktif (`fixed_assets`) yang
  `purchase_date <= end_of_period` dan `status = 'ACTIVE'`.
- **Kalkulasi:**

- **Jurnal (`PED`):**
- **Debit:** Beban Penyusutan (Sesuai setting Aset).
- **Kredit:** Akumulasi Penyusutan (Sesuai setting Aset).

#### Logic 2: Revaluasi Mata Uang (Unrealized Gain/Loss)

- **Trigger:** Mencari akun tipe `CASH_BANK`, `ACCOUNT_RECEIVABLE`,
  `ACCOUNT_PAYABLE` yang `currency_id != BaseCurrency`.
- **Kalkulasi:**

1. Ambil **Saldo Akhir Valas** per akhir bulan (misal: $1,000).
2. Ambil **Saldo Akhir IDR (Buku)** per akhir bulan (misal: Rp 14.500.000).
3. Hitung **Nilai Seharusnya** = $1,000 x Kurs Akhir Bulan (Rp 15.000) = Rp
   15.000.000.
4. **Selisih** = Rp 15.000.000 - Rp 14.500.000 = **Rp 500.000 (Untung)**.

- **Jurnal (`PEU`):**
- **Debit:** Akun Bank USD (Rp 500.000) -> _Menyesuaikan saldo buku_.
- **Kredit:** Laba/Rugi Selisih Kurs Belum Terealisasi (Rp 500.000).
- _Note:_ Jurnal ini akan **DIBALIK OTOMATIS (Reversed)** pada tanggal 1 bulan
  berikutnya oleh Accurate agar tidak _double counting_ saat realisasi
  pembayaran.

---

### 4. Payload API (Request & Response)

#### Request: `POST /api/period-ends`

```json
{
  "periodMonth": 1,
  "periodYear": 2026,

  // User menginput kurs manual atau ambil dari cloud
  "exchangeRates": [
    { "currencyId": 51, "code": "USD", "rate": 15400 },
    { "currencyId": 52, "code": "SGD", "rate": 11500 }
  ]
}
```

#### Response (Success)

```json
{
  "success": true,
  "data": {
    "id": 105,
    "status": "CLOSED",
    "generatedJournals": {
      "depreciation": "PED.2026.01.0001",
      "revaluation": "PEU.2026.01.0001"
    },
    "lockedUntil": "2026-01-31"
  }
}
```

---

### 5. Validasi & Rules

1. **Sequential Locking:**

- User tidak boleh loncat bulan. Jika bulan Desember 2025 belum ditutup, user
  tidak boleh menutup Januari 2026.
- _Error:_ "Harap lakukan proses akhir bulan untuk periode sebelumnya terlebih
  dahulu."

2. **Edit Prevention:**

- Setelah proses ini sukses, semua transaksi (Sales, Purchase, Expense) dengan
  tanggal <= Tanggal Akhir Bulan menjadi **Read-Only**.

3. **Delete/Rollback Mechanism:**

- Jika user menghapus transaksi "Proses Akhir Bulan", sistem harus:

1. Menghapus Jurnal `PED` dan `PEU` terkait.
2. Mengembalikan _Lock Date_ ke bulan sebelumnya.
3. Mengembalikan status Aset Tetap (saldo buku aset dikembalikan).

### 9.6 Implementasi pada Laporan Keuangan

Dampak dari fitur ini langsung terlihat di laporan:

- **Neraca (Balance Sheet):** Nilai Aset Tetap berkurang (karena Akumulasi
  naik), Nilai Bank USD berubah sesuai kurs aktual.
- **Laba Rugi (Profit & Loss):** Muncul biaya penyusutan dan pendapatan/beban
  selisih kurs.

Dengan mengimplementasikan logika **PED** dan **PEU** ini, sistem Anda akan
memiliki siklus akuntansi yang tertutup sempurna (_Closed Loop Accounting_)
standar Accurate.

---

## 10. Reports (Laporan)

### 10.1 Relasi dengan ERD

> **Tabel Sumber:** `gl_journal_vouchers`, `gl_journal_details`,
> `gl_account_monthly_balances`  
> **Relasi:**
>
> - Semua laporan GL mengambil data dari `gl_journal_details` +
>   `gl_journal_vouchers`
> - Performance optimization via `gl_account_monthly_balances`

Berikut adalah analisis mendalam mengenai **Modul Laporan Buku Besar (General
Ledger Reports)** pada Accurate Online.

Analisis ini membedah bagaimana _Raw Data_ yang tersimpan di tabel-tabel
transaksi (Jurnal Umum, Sales, Purchase, dll) diolah menjadi **Informasi
Analitik**.

---

### 1. Fondasi Data (The Single Source of Truth)

Sebelum membedah per laporan, pahamilah bahwa **SEMUA** laporan di bawah ini
(kecuali laporan Pencatatan Beban) mengambil data dari dua tabel inti yang sudah
kita desain sebelumnya:

1. **`gl_journal_vouchers` (Header):** Tanggal, Nomor Bukti, Tipe Transaksi.
2. **`gl_journal_details` (Detail):** Akun, Debit, Kredit, Memo, Subsidiary.

Tidak ada tabel terpisah untuk "Buku Besar". Buku Besar hanyalah **Query/View**
dari tabel jurnal tersebut.

---

### 2. Analisis Per Jenis Laporan

#### A. Kelompok Laporan Jurnal & Buku Besar (Core GL)

Ini adalah laporan fundamen akuntansi.

**1. Keseluruhan Jurnal (All Journal Transactions)**

- **Fungsi:** Audit Trail lengkap. Menampilkan kronologis semua jurnal yang
  masuk ke sistem dari modul manapun (Sales, Purchase, Inventory, JV).
- **Logic Query:**
- `SELECT * FROM gl_journal_details JOIN gl_journal_vouchers ...`
- **Order By:** `trans_date ASC`, `transaction_number ASC`.
- **Grouping:** Dikelompokkan per Header Transaksi.

- **Visual:** Header Transaksi di atas, diikuti baris Debit/Kredit di bawahnya.

**2. Ringkasan Buku Besar (General Ledger Summary)**

- **Fungsi:** Melihat pergerakan saldo (Mutasi) per akun dalam periode tertentu
  tanpa melihat detail transaksinya.
- **Logic Kalkulasi:**
- **Saldo Awal:** `SUM(Debit - Kredit)` untuk tanggal < _Start Date_.
- **Mutasi Debit:** `SUM(Debit)` untuk range periode.
- **Mutasi Kredit:** `SUM(Kredit)` untuk range periode.
- **Saldo Akhir:** Saldo Awal + Mutasi Debit - Mutasi Kredit.

- **Tampilan:** Tabel sederhana. Satu baris per Akun.

**3. Rincian Buku Besar (General Ledger Detail)**

- **Fungsi:** "Buku" itu sendiri. Menampilkan historis transaksi spesifik untuk
  satu atau beberapa akun.
- **Logic Kalkulasi (Running Balance):**
- Ini adalah query yang paling berat secara performa.
- Perlu menghitung saldo berjalan baris demi baris.
- _Rumus:_ .

- **Fitur Drill-down:** Jika user klik Nomor Bukti di laporan ini, sistem harus
  membuka Transaksi Aslinya (misal: membuka form Faktur Penjualan).

**4. Rincian Jurnal Akun (Account Journal Detail)**

- **Fungsi:** Mirip dengan Rincian Buku Besar, namun fokusnya adalah melihat
  **Lawannya (Offset Account)**.
- **Contoh:** Jika Anda melihat akun "Kas", laporan ini membantu menjawab "Kas
  ini keluar untuk bayar akun apa?".
- **Logic:** Mengambil detail jurnal, tapi menampilkan deskripsi/memo yang lebih
  kaya dari Header transaksi.

**5. Neraca Percobaan (Trial Balance)**

- **Fungsi:** Validasi keseimbangan akuntansi. Memastikan Total Debit = Total
  Kredit di seluruh sistem.
- **Logic:** Aggregasi saldo akhir semua akun (`gl_accounts`).
- **Validasi:** Jika `SUM(Saldo Akhir)` seluruh akun tidak 0, berarti ada data
  korup di database (_Data Integrity Issue_).

**6. Jurnal Umum (General Journal Listing)**

- **Fungsi:** Hanya menampilkan transaksi yang dibuat manual lewat menu "Jurnal
  Umum".
- **Filter:** `WHERE source_transaction_type = 'JV'`.
- **Tujuan:** Memisahkan jurnal manual (adjustment) dari jurnal otomatis sistem.

---

### B. Kelompok Laporan Laba/Rugi Selisih Kurs (Forex)

Ini berkaitan erat dengan modul **Multi-Currency**.

**7. Laba/Rugi Terealisasi (Realized Gain/Loss)**

- **Trigger:** Terjadi saat **Pembayaran (Settlement)**.
- **Logic:**
- Misal: Faktur 100 USD (Kurs 14.000). Dibayar saat Kurs 14.500.
- Selisih: (Untung).

- **Sumber Data:** Tabel `payment_details` (menghubungkan Faktur dan Pembayaran)
  yang memicu jurnal selisih kurs.

**8. Laba/Rugi Tidak Terealisasi (Unrealized Gain/Loss)**

- **Trigger:** Terjadi saat **Proses Akhir Bulan (Period End)**.
- **Logic:**
- Menilai kembali (Revaluasi) saldo Hutang/Piutang/Bank yang belum lunas
  menggunakan Kurs Akhir Bulan.

- **Sumber Data:** Tabel `period_ends` dan jurnal otomatis tipe `PEU` (Period
  End Unrealized) yang kita bahas di sesi sebelumnya.

---

### C. Kelompok Laporan Pencatatan Beban (Expense Accrual)

Laporan ini **TIDAK** mengambil data dari `gl_journal`, melainkan dari tabel
operasional modul tersebut (`expense_accruals`).

**9. Ringkasan Pencatatan Beban**

- **Fungsi:** Daftar rekapitulasi transaksi hutang beban.
- **Kolom:** Nomor Transaksi, Tanggal, Jatuh Tempo, Total Nilai, Status
  (Lunas/Belum), Umur Hutang.
- **Query:** `SELECT * FROM expense_accruals`.

**10. Rincian Pencatatan Beban**

- **Fungsi:** Analisa biaya apa saja yang kita akrualkan.
- **Kolom:** Header + Rincian Akun Beban, Departemen, dan Memo per baris.
- **Query:** `JOIN expense_accruals` dengan `expense_accrual_details`.

---

### 3. Rekomendasi Teknis untuk Developer (Performance Tuning)

Membangun laporan Buku Besar (GL) membutuhkan strategi khusus karena datanya
bisa jutaan baris.

#### A. Jangan Hitung Saldo Awal "On-the-fly"

Jangan menghitung `SUM(Debit-Kredit)` dari tahun 1990 setiap kali user buka
laporan.

- **Solusi:** Buat tabel `gl_account_monthly_balances`.
- Kolom: `account_id`, `year`, `month`, `opening_balance`, `total_debit`,
  `total_credit`, `closing_balance`.
- Tabel ini di-update setiap kali jurnal diposting (atau via background job).
- Saat user minta laporan, cukup ambil `opening_balance` dari bulan terkait +
  detail transaksi bulan itu saja.

#### B. Materialized Views (Untuk Laporan Statis)

Untuk laporan seperti "Keseluruhan Jurnal" yang jarang berubah datanya (masa
lalu), gunakan _Indexing_ yang kuat pada kolom `trans_date` dan `account_id`.

#### C. Drill-down Architecture

Pastikan setiap baris laporan JSON mengirimkan `source_transaction_id` dan
`source_transaction_type`.

- Frontend: Saat user klik angka, Frontend membaca `type='SI'`, lalu me-route
  user ke halaman `/sales-invoice/{id}`.

### 10.4 Mock Data Output (Contoh JSON Laporan Buku Besar)

Berikut contoh struktur data yang dikirim Backend ke Frontend untuk dirender
jadi tabel laporan **Rincian Buku Besar**:

```json
{
  "reportTitle": "Rincian Buku Besar",
  "period": "01/01/2026 - 31/01/2026",
  "accountInfo": {
    "id": 1101,
    "no": "1101.01",
    "name": "Kas Kecil"
  },
  "openingBalance": 5000000,
  "transactions": [
    {
      "date": "2026-01-05",
      "sourceNo": "EXP.2026.01.001",
      "description": "Beli ATK",
      "debit": 0,
      "credit": 150000,
      "runningBalance": 4850000
    },
    {
      "date": "2026-01-10",
      "sourceNo": "BVC.2026.01.005",
      "description": "Pengisian Kas Kecil dari Bank",
      "debit": 1000000,
      "credit": 0,
      "runningBalance": 5850000
    }
  ],
  "totalDebit": 1000000,
  "totalCredit": 150000,
  "closingBalance": 5850000
}
```

---

## 11. Cross-Reference: ERD to Module Mapping

### 11.1 Tabel Master Data

| Tabel ERD                        | Modul          | Keterangan                        |
| :------------------------------- | :------------- | :-------------------------------- |
| `account_types`                  | General Ledger | Jenis akun (16 tipe standar PSAK) |
| `gl_accounts`                    | General Ledger | Chart of Accounts (COA)           |
| `currencies`                     | General Ledger | Master mata uang                  |
| `exchange_rates`                 | General Ledger | History kurs harian               |
| `transaction_types`              | System         | Jenis transaksi (readonly)        |
| `transaction_numberings`         | System         | Config penomoran                  |
| `transaction_numbering_details`  | System         | Format penomoran                  |
| `transaction_numbering_counters` | System         | Counter per periode               |

### 11.2 Tabel Transaksional

| Tabel ERD                 | Modul          | Keterangan          |
| :------------------------ | :------------- | :------------------ |
| `gl_journal_vouchers`     | General Ledger | Header jurnal umum  |
| `gl_journal_details`      | General Ledger | Detail baris jurnal |
| `expense_accruals`        | General Ledger | Pencatatan beban    |
| `expense_accrual_details` | General Ledger | Detail beban        |

### 11.3 Tabel Budgeting

| Tabel ERD                       | Modul     | Keterangan                       |
| :------------------------------ | :-------- | :------------------------------- |
| `account_budget_targets`        | Budgeting | Target budget per akun per tahun |
| `account_budget_target_details` | Budgeting | Breakdown bulanan                |
| `account_budget_transfers`      | Budgeting | Pemindahan anggaran              |

### 11.4 Tabel Period End

| Tabel ERD                     | Modul      | Keterangan          |
| :---------------------------- | :--------- | :------------------ |
| `period_ends`                 | Period End | Status tutup buku   |
| `period_end_exchange_rates`   | Period End | Kurs akhir bulan    |
| `gl_account_monthly_balances` | Reporting  | Cache saldo bulanan |

---

## 12. Appendix: Validasi & Business Rules Summary

### 12.1 Validasi Umum

| Rule ID | Validasi               | Scope                  | Message                                                |
| :------ | :--------------------- | :--------------------- | :----------------------------------------------------- |
| V001    | Journal must balance   | Journal Voucher        | "Total Debit harus sama dengan Total Kredit"           |
| V002    | Account must exist     | All Transactions       | "Akun tidak ditemukan"                                 |
| V003    | Account must be detail | Transaction Input      | "Tidak dapat memposting ke akun header"                |
| V004    | Currency rate required | Foreign Currency Trans | "Kurs wajib diisi untuk mata uang asing"               |
| V005    | Period not locked      | All Transactions       | "Periode sudah ditutup, tidak dapat membuat transaksi" |
| V006    | Trans date valid       | All Transactions       | "Tanggal transaksi harus dalam periode aktif"          |

### 12.2 Business Rules per Modul

#### A. Chart of Accounts (COA)

| Rule       | Penjelasan                                                     |
| :--------- | :------------------------------------------------------------- |
| BR-COA-001 | `account_no` harus unik dalam database                         |
| BR-COA-002 | Akun dengan transaksi tidak boleh dihapus (soft delete)        |
| BR-COA-003 | `is_header` tidak bisa diubah jika sudah punya child/transaksi |
| BR-COA-004 | `currency_id` tidak bisa diubah jika sudah ada transaksi       |
| BR-COA-005 | Akun `is_header=TRUE` tidak boleh dipakai di transaksi         |

#### B. Journal Voucher

| Rule      | Penjelasan                                              |
| :-------- | :------------------------------------------------------ |
| BR-JV-001 | Minimal 2 baris detail (1 debit, 1 kredit)              |
| BR-JV-002 | Akun dengan `subsidiary_type` wajib isi `subsidiary_id` |
| BR-JV-003 | Journal VOID tidak bisa di-edit, hanya di-reverse       |
| BR-JV-004 | Auto-generated journal tidak bisa di-edit manual        |

#### C. Currency & Exchange Rate

| Rule        | Penjelasan                                                                    |
| :---------- | :---------------------------------------------------------------------------- |
| BR-CURR-001 | Hanya ada 1 Base Currency (`is_base_currency=TRUE`)                           |
| BR-CURR-002 | Base Currency tidak bisa dihapus                                              |
| BR-CURR-003 | Kurs Base Currency selalu 1                                                   |
| BR-CURR-004 | `default_ar_account_id` harus mengarah ke akun dengan `currency_id` yang sama |

#### D. Budget

| Rule       | Penjelasan                                        |
| :--------- | :------------------------------------------------ |
| BR-BGT-001 | Budget APPROVED tidak bisa di-edit                |
| BR-BGT-002 | Transfer tidak boleh melebihi saldo budget sumber |
| BR-BGT-003 | Satu akun hanya punya 1 budget per tahun fiskal   |

#### E. Period End

| Rule      | Penjelasan                                                          |
| :-------- | :------------------------------------------------------------------ |
| BR-PE-001 | Tidak bisa tutup buku jika ada draft transaction                    |
| BR-PE-002 | Setelah LOCKED, tidak ada transaksi bisa dibuat/edit di periode itu |
| BR-PE-003 | Unlock hanya bisa dilakukan oleh Super Admin                        |
| BR-PE-004 | Depreciation dan Forex Revaluation hanya bisa run 1x per periode    |

---

## 13. UI/UX Design System & Implementation Insights

> **Section Purpose:** Dokumentasi komprehensif untuk design decisions, styling
> patterns, dan UI/UX improvements yang telah diimplementasikan di seluruh
> aplikasi.

### 13.1 Design System Foundation

#### Color Palette & Usage

**Primary Colors:**

- **Orange (#F97316)**: Primary actions, CTAs, brand identity
  - `bg-orange-600`, `text-orange-600`, `border-orange-500`
  - Gradient: `from-orange-500 to-orange-600`, `from-orange-600 to-orange-500`
  - Shadows: `shadow-orange-900/20` (light), `shadow-orange-950/40` (dark)

**Neutral Colors:**

- **Stone Scale**: Primary neutral palette
  - Background: `stone-50` (light), `stone-950` (dark)
  - Borders: `stone-200` (light), `stone-700-800` (dark)
  - Text: `stone-900` (primary), `stone-500` (secondary)

**Semantic Colors:**

- **Blue (#2563EB)**: Information, conversion indicators
- **Green (#16A34A)**: Success states, base unit badges
- **Red (#DC2626)**: Errors, delete actions, validation
- **Purple (#9333EA)**: Volume category, special classifications

#### Typography System

**Font Weights:**

- `font-normal` (400): Body text, descriptions
- `font-medium` (500): Input fields, labels
- `font-semibold` (600): Emphasized text, card titles
- `font-bold` (700): Headers, buttons, important labels

**Font Families:**

- **Default (Inter)**: General UI text
- **Mono (JetBrains Mono)**: Codes, numbers, technical data
  - Usage: `font-mono` for code displays, account numbers, unit symbols

**Text Sizes:**

- `text-xs` (12px): Helper text, uppercase labels
- `text-sm` (14px): Body text, descriptions
- `text-base` (16px): Primary content, input fields
- `text-lg` (18px): Emphasized values, conversion rates
- `text-xl` (20px): Modal titles, section headers

#### Spacing & Layout

**Gap & Padding Scale:**

- `gap-3` (12px): Tight groupings
- `gap-4` (16px): Standard spacing
- `gap-5` (20px): Comfortable breathing room
- `gap-6` (24px): Section separators
- `p-5` (20px): Card padding
- `p-6` (24px): Modal/container padding

**Border Radius:**

- `rounded-md` (6px): Inputs, small components
- `rounded-lg` (8px): Cards, containers
- `rounded-xl` (12px): Modals, prominent cards

**Shadows:**

- `shadow-sm`: Subtle elevation
- `shadow-md`: Standard cards
- `shadow-lg`: Modals, prominent elements
- `shadow-xl`: Hero elements, primary CTAs
- Colored shadows: `shadow-orange-900/20`, `shadow-blue-900/10`

### 13.2 Component Patterns

#### Modal Design Pattern

**Header Structure:**

```tsx
// Gradient background with subtle brand color
<DialogHeader
  className='px-6 py-5 border-b border-stone-200 
  bg-gradient-to-br from-stone-50 via-orange-50/30 to-stone-50 
  dark:border-stone-700 dark:from-stone-900 dark:via-orange-950/20 dark:to-stone-900'
>
  {/* Icon Container with Gradient */}
  <div
    className='flex h-12 w-12 items-center justify-center rounded-xl 
    bg-gradient-to-br from-orange-500 to-orange-600 
    shadow-lg shadow-orange-900/20'
  >
    <Icon className='h-6 w-6 text-white' />
  </div>

  {/* Title & Description */}
  <div className='flex flex-col gap-0.5'>
    <DialogTitle className='text-xl font-bold text-stone-900 dark:text-stone-50'>
      {title}
    </DialogTitle>
    <p className='text-sm font-medium text-stone-500 dark:text-stone-400'>
      {description}
    </p>
  </div>
</DialogHeader>
```

**Footer Structure:**

```tsx
// Gradient background for visual depth
<DialogFooter
  className='p-6 pt-5 border-t border-stone-200 
  bg-gradient-to-br from-stone-50 via-stone-100/50 to-stone-50 
  dark:border-stone-700 dark:from-stone-900 dark:via-stone-800/30 dark:to-stone-900'
>
  {/* Cancel Button - Elevated outline style */}
  <Button
    variant='outline'
    className='h-11 px-8 font-bold text-stone-700 dark:text-stone-300 
    border-stone-300 dark:border-stone-600 
    hover:bg-white hover:border-stone-400 hover:shadow-sm
    transition-all'
  />

  {/* Primary Button - Gradient with enhanced shadow */}
  <Button
    className='h-11 px-8 
    bg-gradient-to-r from-orange-600 to-orange-500 
    hover:from-orange-700 hover:to-orange-600 
    shadow-lg shadow-orange-900/25 dark:shadow-orange-950/50
    hover:shadow-xl hover:shadow-orange-900/30
    font-bold text-white transition-all'
  />
</DialogFooter>
```

**Key Principles:**

1. **Avoid Flat Colors**: Use gradients (`from-X to-Y`) for depth
2. **Layered Shadows**: Combine regular shadows with colored shadows
3. **Consistent Spacing**: Header/footer both use `px-6 py-5/6`
4. **Dark Mode Support**: Always provide dark variants

#### Detail Modal Pattern

**Layout Structure:**

```tsx
{
  /* Header with prominent icon and badges */
}
<div className='flex items-center gap-4 border-b pb-5'>
  <div
    className='h-12 w-12 bg-gradient-to-br from-orange-500 to-orange-600 
    shadow-lg shadow-orange-900/20 rounded-xl flex items-center justify-center'
  >
    <Icon className='h-6 w-6 text-white' />
  </div>
  {/* Badges for key identifiers */}
  <Badge className='bg-green-100 text-green-800' />
</div>;

{
  /* 3-Column Info Grid */
}
<div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5'>
  {infoCards.map(card => (
    <div className='rounded-xl border bg-stone-50/50 p-5 shadow-sm'>
      <div className='flex items-center gap-2 mb-2'>
        <Icon className='h-4 w-4 text-stone-400' />
        <span className='text-xs font-bold uppercase text-stone-500'>
          {label}
        </span>
      </div>
      <p className='text-lg font-bold text-stone-900'>{value}</p>
    </div>
  ))}
</div>;

{
  /* Conversion/Special Section with enhanced styling */
}
<div
  className='rounded-xl border-2 bg-gradient-to-br from-blue-50 to-blue-50/50 
  p-6 shadow-md'
>
  {/* Section header with colored icon */}
  <div className='flex items-center gap-3 mb-4'>
    <div
      className='h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center 
      shadow-sm'
    >
      <Icon className='h-4 w-4 text-white' />
    </div>
    <h3 className='font-bold text-base'>Section Title</h3>
  </div>
  {/* Content with visual hierarchy */}
</div>;
```

#### Page Header Pattern

**Component Structure:**

```tsx
<div className='flex flex-col gap-6'>
  {/* Page Header with Border Accent */}
  <div
    className='flex items-center justify-between rounded-xl 
    border-l-4 border-orange-500 bg-white dark:bg-stone-900 
    p-5 shadow-sm dark:shadow-stone-800/50'
  >
    <div className='flex flex-col gap-1'>
      <h1 className='text-2xl font-bold text-stone-900 dark:text-stone-50'>
        {t('page_title')}
      </h1>
      <p className='text-sm text-stone-500 dark:text-stone-400'>
        {t('page_description')}
      </p>
    </div>

    <div className='flex items-center gap-3'>
      {/* Sync Button */}
      <Button
        variant='outline'
        className='h-10 font-semibold text-stone-600 dark:text-stone-300'
      >
        <RefreshCw className='h-4 w-4 mr-2' />
        {t('sync')}
      </Button>

      {/* Primary Action */}
      <Button
        className='h-10 bg-orange-600 hover:bg-orange-700 
        font-semibold shadow-md'
      >
        <Plus className='h-4 w-4 mr-2' />
        {t('add_new')}
      </Button>
    </div>
  </div>

  {/* Content */}
  <div>{children}</div>
</div>
```

### 13.3 Unit Management Module - UI/UX Implementation

#### Components Developed

**1. UnitDetailModal.tsx**

- **Purpose**: Display unit details in modal view
- **Design Decisions**:
  - Gradient icon container (h-12 w-12) for visual prominence
  - Color-coded category badges (dynamic based on category type)
  - 3-column responsive grid for information display
  - Dedicated conversion section with enhanced styling
  - Skeleton loading states for better UX

**Styling Highlights:**

```tsx
// Category Badge Colors (Dynamic)
Weight: orange, Volume: purple, Length: blue,
Area: green, Temperature: red, Time: indigo

// Info Cards Layout
<div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5'>
  {/* Responsive: 1 col mobile, 2 col tablet, 3 col desktop */}
</div>

// Conversion Section Enhancement
<div className='rounded-xl border-2 border-blue-200
  bg-gradient-to-br from-blue-50 via-blue-50/50 to-white
  p-6 shadow-md dark:border-blue-800 dark:from-blue-950/30'>

  // Formula Display
  <div className='text-lg font-bold text-blue-900'>
    1 {symbol} = {conversionFactor} {baseUnitLabel}
  </div>
</div>
```

**2. modal-unit.tsx (Form Modal)**

- **Recent Updates**: Header and footer styling improvements
- **Changes Applied**:
  - Header: Gradient background `from-stone-50 via-orange-50/30 to-stone-50`
  - Icon: Gradient `from-orange-500 to-orange-600` with shadow-lg
  - Footer: Gradient background with elevated button styling
  - Primary button: Gradient `from-orange-600 to-orange-500`
  - Enhanced shadows: `shadow-lg shadow-orange-900/25`

**Before vs After:**

```tsx
// Before (Flat)
<DialogHeader className='bg-stone-50 dark:bg-stone-900/50'>
  <div className='bg-orange-100 border border-orange-200'>
    <Package className='text-orange-600' />
  </div>
</DialogHeader>

// After (Gradient + Depth)
<DialogHeader className='bg-gradient-to-br from-stone-50 via-orange-50/30 to-stone-50'>
  <div className='bg-gradient-to-br from-orange-500 to-orange-600
    shadow-lg shadow-orange-900/20'>
    <Package className='text-white' />
  </div>
</DialogHeader>
```

**3. component-unit.tsx (Main Page)**

- **Layout**: Border-left accent pattern
- **Header**: Title with description
- **Actions**: Sync button + Add button
- **Background**: White card with shadow

**4. unit-table.tsx (Data Table)**

- **Columns**: Code (mono), Name (semibold), Symbol (mono), Category (badge)
- **Actions**: Dropdown menu with View/Edit/Delete
- **Typography**: Explicit font weights for clarity
- **Number Display**: Using formatQuantityDisplay utility

### 13.4 Translation Strategy

#### Translation Keys Structure

**Pattern**: `{module}_{context}_{element}`

**Unit Module Keys (29 total):**

```json
// Page Level
"unit_management": "Unit Management"
"unit_management_description": "Manage measurement units..."
"add_new_unit": "Add New Unit"

// Modal States
"unit_create_title", "unit_edit_title"
"unit_create_desc", "unit_edit_desc"

// Form Fields
"unit_code", "unit_name", "unit_symbol", "unit_category"
"unit_code_placeholder", "unit_name_placeholder", ...
"unit_code_required", "unit_name_required", ...

// Categories (12)
"unit_category_weight", "unit_category_volume",
"unit_category_length", "unit_category_area", ...

// Conversion
"conversion_factor", "conversion_info", "conversion_rate"
"base_unit", "base_unit_label", "base_unit_description"

// Actions & Feedback
"data_synced_successfully"
"unit_deleted_successfully", "failed_to_delete_unit"
```

**Implementation:**

- All user-facing strings use `t('key')` from react-i18next
- Both `id.json` and `en.json` maintained
- Consistent terminology across modules

### 13.5 Typography Implementation

#### Font Weight Usage

**Bold (700):**

- Labels: `text-xs font-bold uppercase tracking-wider`
- Modal titles: `text-xl font-bold`
- Section headers: `text-base font-bold`
- Button text: `font-bold`

**Semibold (600):**

- Table column names
- Emphasized values
- Secondary headings

**Medium (500):**

- Input field text
- Body content
- Descriptions

**Mono Font:**

- Unit codes: `font-mono font-semibold`
- Account numbers
- Technical identifiers
- Conversion values

#### Text Color Hierarchy

```tsx
// Primary Text
className = 'text-stone-900 dark:text-stone-50';

// Secondary Text
className = 'text-stone-500 dark:text-stone-400';

// Label Text
className = 'text-stone-600 dark:text-stone-400';

// Placeholder
className = 'placeholder:text-stone-400 dark:placeholder:text-stone-600';

// Disabled
className = 'text-stone-400 dark:text-stone-600 opacity-50';
```

### 13.6 Coloring Strategy - Avoiding Flat Design

#### Gradient Usage Patterns

**Background Gradients:**

```tsx
// Subtle gradients for headers/footers
bg-gradient-to-br from-stone-50 via-orange-50/30 to-stone-50

// Icon containers
bg-gradient-to-br from-orange-500 to-orange-600

// Special sections
bg-gradient-to-br from-blue-50 via-blue-50/50 to-white

// Button primary action
bg-gradient-to-r from-orange-600 to-orange-500
hover:from-orange-700 hover:to-orange-600
```

**Shadow Layering:**

```tsx
// Combine regular + colored shadows
shadow-lg shadow-orange-900/20
shadow-xl shadow-orange-900/30

// Enhanced on hover
hover:shadow-xl hover:shadow-orange-900/30

// Dark mode variants
dark:shadow-orange-950/50
```

**Border Enhancement:**

```tsx
// Use border-2 for important sections
border-2 border-blue-200

// Accent borders
border-l-4 border-orange-500

// Gradient borders (via background-clip)
// Not used yet, potential future enhancement
```

#### Category Color Coding

**Unit Categories:**

- Weight: `bg-orange-100 text-orange-800 border-orange-200`
- Volume: `bg-purple-100 text-purple-800 border-purple-200`
- Length: `bg-blue-100 text-blue-800 border-blue-200`
- Area: `bg-green-100 text-green-800 border-green-200`
- Temperature: `bg-red-100 text-red-800 border-red-200`
- Time: `bg-indigo-100 text-indigo-800 border-indigo-200`

**Dynamic Implementation:**

```tsx
const getCategoryColor = (category: string) => {
  const colors = {
    WEIGHT: 'bg-orange-100 text-orange-800 border-orange-200',
    VOLUME: 'bg-purple-100 text-purple-800 border-purple-200',
    // ...
  };
  return colors[category] || 'bg-stone-100 text-stone-800';
};
```

### 13.7 Responsive Design Patterns

#### Grid Breakpoints

**3-Column Pattern:**

```tsx
// Mobile: 1 column, Tablet: 2 columns, Desktop: 3 columns
className = 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5';
```

**2-Column Pattern:**

```tsx
// Mobile: 1 column, Desktop: 2 columns
className = 'grid grid-cols-1 sm:grid-cols-2 gap-5';
```

**Responsive Flex:**

```tsx
// Stack on mobile, row on desktop
className =
  'flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4';
```

#### Mobile Optimizations

- Touch target minimum: `h-11` (44px) for buttons
- Adequate spacing: `gap-5` (20px) between interactive elements
- Readable text: minimum `text-sm` (14px)
- No hover-only interactions: Always show action buttons

### 13.8 Accessibility Considerations

#### WCAG AA Compliance

**Color Contrast:**

- Primary text on white: `text-stone-900` (21:1 ratio)
- Secondary text: `text-stone-500` (7:1 ratio)
- Orange primary: `#F97316` on white (3.5:1 for large text)

**Focus States:**

```tsx
// All interactive elements
focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2
```

**Label Association:**

```tsx
<Label htmlFor='field-id'>Label Text</Label>
<Input id='field-id' />
```

**Error States:**

```tsx
// Visual + text feedback
className={errors.field ? 'border-red-500 bg-red-50' : ''}
{errors.field && <p className='text-red-600'>{t('error_message')}</p>}
```

### 13.9 Animation & Transitions

#### Loading States

**Skeleton Loaders:**

```tsx
<Skeleton className='h-8 w-full' />
<Skeleton className='h-4 w-3/4' />
```

**Spinner:**

```tsx
<span
  className='h-4 w-4 animate-spin rounded-full 
  border-2 border-white border-t-transparent'
/>
```

**Slide Animations:**

```tsx
// Error messages
className = 'animate-in slide-in-from-left-1';
```

#### Transition Classes

```tsx
// All interactive elements
transition-all

// Hover effects
hover:shadow-lg hover:shadow-orange-900/30

// Button states
active:bg-orange-800
```

### 13.10 Implementation Checklist

**For Every New Component:**

- [ ] **Colors**: Use gradients, avoid flat colors
- [ ] **Shadows**: Layer regular + colored shadows
- [ ] **Typography**: Explicit font weights (bold/semibold/medium)
- [ ] **Spacing**: Consistent gap/padding (gap-5, p-6)
- [ ] **Border Radius**: rounded-xl for cards, rounded-md for inputs
- [ ] **Dark Mode**: All variants provided
- [ ] **Responsive**: Mobile-first, breakpoint testing
- [ ] **i18n**: All strings use translation keys
- [ ] **Accessibility**: Focus states, ARIA labels, contrast ratios
- [ ] **Loading States**: Skeleton or spinner
- [ ] **Error States**: Visual + text feedback
- [ ] **Transitions**: transition-all for smooth interactions

**Modal Components:**

- [ ] Gradient header background
- [ ] Gradient icon container (h-12 w-12)
- [ ] Gradient footer background
- [ ] Gradient primary button
- [ ] Enhanced shadows on buttons
- [ ] Border accent on special sections

**Table Components:**

- [ ] Font-mono for codes/technical fields
- [ ] Font-semibold for names
- [ ] Category badges with colors
- [ ] Dropdown actions menu
- [ ] Toast notifications for feedback

**Form Components:**

- [ ] Label: uppercase, bold, tracking-wider
- [ ] Input: h-11, font-medium, placeholder styling
- [ ] Error: border-red-500, bg-red-50, text-red-600
- [ ] Required: Red asterisk indicator
- [ ] Disabled: Proper opacity and cursor

### 13.11 Lessons Learned & Best Practices

**1. Gradient Over Flat:**

- Always prefer `bg-gradient-to-br from-X to-Y` over solid `bg-X`
- Creates visual depth without clutter
- Works beautifully in dark mode

**2. Shadow Layering:**

- Combine `shadow-lg` with `shadow-orange-900/20`
- Provides subtle color glow
- Enhances visual hierarchy

**3. Typography Clarity:**

- Never assume default weights
- Explicit `font-bold`, `font-semibold`, `font-medium`
- Mono font for technical data improves scannability

**4. Spacing Consistency:**

- Stick to Tailwind scale (gap-3, gap-4, gap-5, gap-6)
- More breathing room = better UX
- Use gap-5 (20px) for comfortable layouts

**5. Icon Sizing:**

- Modal headers: h-12 w-12 with h-6 w-6 icon
- Section headers: h-8 w-8 with h-4 w-4 icon
- Inline icons: h-4 w-4
- Provides clear visual hierarchy

**6. Translation First:**

- Add translation keys before implementing UI
- Prevents retrofitting
- Ensures consistent terminology

**7. Component Reusability:**

- Extract patterns (header, footer, info cards)
- Document in this file
- Reference in future implementations

**8. Dark Mode Testing:**

- Test every component in dark mode
- Adjust shadow intensities (darker in dark mode)
- Ensure contrast ratios maintained

### 13.12 Future Improvements

**Potential Enhancements:**

- [ ] Implement border gradients using background-clip
- [ ] Add micro-interactions (scale on hover)
- [ ] Animated gradient backgrounds
- [ ] Glassmorphism effects for overlays
- [ ] Advanced color modes (high contrast, colorblind-friendly)
- [ ] Motion preferences (reduce motion support)
- [ ] Custom focus indicators per component type
- [ ] Enhanced skeleton loader patterns
- [ ] Stagger animations for lists
- [ ] Page transition effects

### 13.13 Warehouse Management Module - UI/UX Implementation (Jan 20, 2026)

#### Components Developed & Refactored

**1. WarehouseDetailModal.tsx** - Enhanced header styling and proper data
fetching **2. modal-warehouse.tsx** - Complete refactor from react-select to
modern comboboxes **3. LocationCombobox Components (NEW)**

- CountryCombobox: Global country selector with search
- ProvinceCombobox: Indonesia provinces (conditional rendering)
- CityCombobox: Province-dependent city selector
- PhoneNumberCombobox: Country code + phone number input **4.
  useGetWarehouseByPkid Hook** - Fixed query key for proper caching **5.
  Translations** - Added 26 warehouse-specific keys (id.json & en.json)

**Key Improvements:**

- ✅ Replaced react-select with shadcn/ui Command components
- ✅ Replaced SweetAlert2 with AlertDialog + sonner toast
- ✅ Gradient header/footer matching design system
- ✅ Conditional data fetching (only when modal open)
- ✅ LocationCombobox components reusable across modules
- ✅ Full i18n coverage for warehouse module
- ✅ Type-safe error handling with Partial<Record<>>
- ✅ Province-dependent city loading
- ✅ PhoneNumberCombobox with country code selector (140px + flex-1 layout)
- ✅ Improved form layout with section dividers and consistent spacing
- ✅ Subtle background gradients on location section

**PhoneNumberCombobox Features:**

- Split layout: 140px country code combobox + flex-1 phone input
- Country code selector with Phone icon and font-mono display
- Phone number input (tel type) with max 15 digits
- Parse value to extract country code: value.startsWith(country.value)
- Format: "+XX-123456789" structure
- Search functionality with Command component
- Error and disabled state support

See full details in Section 13.13 above for code examples and lessons learned.

---

## Changelog

| Versi | Tanggal    | Perubahan                                                                                |
| :---- | :--------- | :--------------------------------------------------------------------------------------- |
| 1.0   | 2024-01-XX | Initial document - analisis modul General Ledger                                         |
| 2.0   | 2025-01-XX | Comprehensive restructuring dengan ERD relations, TOC lengkap, dan Business Rules        |
| 3.0   | 2026-01-20 | Added Section 13: UI/UX Design System & Implementation Insights - comprehensive coverage |
| 3.1   | 2026-01-20 | Added Warehouse Management Module implementation (LocationCombobox, translations, etc)   |
