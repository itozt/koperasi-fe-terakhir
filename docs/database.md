# ERP Financial System - Database ERD

## Referensi Entity Relationship Diagram

> **Dokumen Versi:** 2.4  
> **Terakhir Diperbarui:** 19 Januari 2026  
> **Referensi Detail:** [insight.md](./insight.md)

---

## Daftar Isi

1. [Core: General Ledger & Accounts](#1-core-general-ledger--accounts)
2. [Core: Numbering System](#2-core-numbering-system)
3. [Transaction: Journal (The Hub)](#3-transaction-journal-the-hub)
4. [Transaction: Expense Accrual](#4-transaction-expense-accrual)
5. [Control: Budgeting](#5-control-budgeting)
6. [Process: Period End](#6-process-period-end)
7. [Shared: Document Attachments (Cloudinary)](#7-shared-document-attachments-cloudinary)
8. [Relationships](#8-relationships)
9. [Indexes & Constraints](#9-indexes--constraints)
10. [Data Types Reference](#10-data-types-reference)
11. [Business Rules & Application-Level Validations](#11-business-rules--application-level-validations)
12. [Migration & Setup Order](#12-migration--setup-order)

---

## ERD Diagram (Mermaid)

```mermaid
erDiagram
    %% ==========================================
    %% 1. CORE: GENERAL LEDGER & ACCOUNTS
    %% ==========================================

    account_types {
        varchar_50 id PK "Human Readable: CASH_BANK, EXPENSE, etc"
        varchar_100 name_id "NOT NULL - Nama UI (Bahasa Indonesia)"
        varchar_20 report_type "NOT NULL - CHECK: BALANCE_SHEET | INCOME_STATEMENT"
        varchar_10 normal_balance "NOT NULL - CHECK: DEBIT | CREDIT"
        boolean allow_multicurrency "DEFAULT FALSE - Boleh mata uang asing?"
        varchar_20 subledger_requirement "DEFAULT NONE - CHECK: NONE|CUSTOMER|VENDOR|ITEM|FIXED_ASSET"
        boolean is_cash_bank "DEFAULT FALSE - Muncul di modul Kas/Bank?"
        boolean is_closed_at_year_end "DEFAULT FALSE - Reset saat tutup buku tahunan?"
    }

    gl_accounts {
        bigint id PK "AUTO_INCREMENT"
        varchar_50 account_no "UNIQUE NOT NULL - Format: 1101.01"
        varchar_255 name "NOT NULL"
        text description "NULLABLE - Catatan/Memo akun"
        varchar_50 account_type_id FK "NOT NULL - Ref: account_types"
        bigint currency_id FK "NOT NULL - Ref: currencies"
        boolean is_fiscal "DEFAULT FALSE - Koreksi Fiskal Pajak"
        bigint parent_id FK "NULLABLE - Self-Ref untuk hierarki"
        int depth_level "DEFAULT 0 - Level kedalaman (0,1,2,3)"
        boolean is_header "DEFAULT FALSE - Jika TRUE tidak bisa dijurnal"
        bigint auto_number_id FK "NULLABLE - Ref: transaction_numberings (Khusus Cash/Bank)"
        numeric_25_4 opening_balance "DEFAULT 0 - Saldo awal"
        numeric_25_4 current_balance "DEFAULT 0 - Saldo terkini"
        date as_of_date "NULLABLE - Tanggal saldo awal"
        boolean can_edit_opening_balance "DEFAULT TRUE"
        boolean is_suspended "DEFAULT FALSE - Akun dinonaktifkan"
        timestamp created_at "DEFAULT CURRENT_TIMESTAMP"
        varchar_255 created_by "NULLABLE - User ID/name"
        varchar_255 created_host "NULLABLE - IP/hostname"
        timestamp updated_at "DEFAULT CURRENT_TIMESTAMP ON UPDATE"
        varchar_255 updated_by "NULLABLE - User ID/name"
        varchar_255 updated_host "NULLABLE - IP/hostname"
        timestamp deleted_at "NULLABLE - Soft delete timestamp"
        varchar_255 deleted_by "NULLABLE - User ID/name"
        varchar_255 deleted_host "NULLABLE - IP/hostname"
        boolean is_deleted "DEFAULT FALSE - Soft delete flag"
    }

    currencies {
        bigint id PK "AUTO_INCREMENT"
        varchar_10 code "UNIQUE NOT NULL - ISO: IDR, USD, SGD"
        varchar_100 name "NOT NULL - Indonesian Rupiah, US Dollar"
        varchar_10 symbol "DEFAULT empty - Rp, $, ¥"
        boolean is_base_currency "DEFAULT FALSE - Hanya 1 yang TRUE"
        bigint default_ar_account_id FK "NULLABLE - Ref: gl_accounts (Piutang)"
        bigint default_ap_account_id FK "NULLABLE - Ref: gl_accounts (Hutang)"
        bigint default_adv_sales_account_id FK "NULLABLE - Uang Muka Penjualan"
        bigint default_adv_purchase_account_id FK "NULLABLE - Uang Muka Pembelian"
        bigint default_sales_disc_account_id FK "NULLABLE - Diskon Penjualan"
        bigint default_realized_gl_account_id FK "NULLABLE - Laba/Rugi Kurs Terealisasi"
        bigint default_unrealized_gl_account_id FK "NULLABLE - Laba/Rugi Kurs Belum Terealisasi"
        boolean is_active "DEFAULT TRUE"
        timestamp created_at "DEFAULT CURRENT_TIMESTAMP"
        varchar_255 created_by "NULLABLE - User ID/name"
        varchar_255 created_host "NULLABLE - IP/hostname"
        timestamp updated_at "DEFAULT CURRENT_TIMESTAMP ON UPDATE"
        varchar_255 updated_by "NULLABLE - User ID/name"
        varchar_255 updated_host "NULLABLE - IP/hostname"
        timestamp deleted_at "NULLABLE - Soft delete timestamp"
        varchar_255 deleted_by "NULLABLE - User ID/name"
        varchar_255 deleted_host "NULLABLE - IP/hostname"
        boolean is_deleted "DEFAULT FALSE - Soft delete flag"
    }

    exchange_rates {
        bigint id PK "AUTO_INCREMENT"
        bigint currency_id FK "NOT NULL - Ref: currencies"
        date rate_date "NOT NULL - Tanggal kurs berlaku"
        varchar_20 rate_type "DEFAULT TRANSACTION - CHECK: TRANSACTION | TAX"
        numeric_20_6 exchange_rate "NOT NULL - Nilai tukar ke base currency"
        timestamp created_at "DEFAULT CURRENT_TIMESTAMP"
        varchar_255 created_by "NULLABLE - User ID/name"
        varchar_255 created_host "NULLABLE - IP/hostname"
        timestamp updated_at "DEFAULT CURRENT_TIMESTAMP ON UPDATE"
        varchar_255 updated_by "NULLABLE - User ID/name"
        varchar_255 updated_host "NULLABLE - IP/hostname"
        timestamp deleted_at "NULLABLE - Soft delete timestamp"
        varchar_255 deleted_by "NULLABLE - User ID/name"
        varchar_255 deleted_host "NULLABLE - IP/hostname"
        boolean is_deleted "DEFAULT FALSE - Soft delete flag"
    }

    gl_account_monthly_balances {
        bigint id PK "AUTO_INCREMENT"
        bigint account_id FK "NOT NULL - Ref: gl_accounts"
        int period_year "NOT NULL - Tahun: 2026"
        int period_month "NOT NULL - Bulan: 1-12"
        numeric_25_4 opening_balance "DEFAULT 0 - Saldo awal bulan"
        numeric_25_4 debit_mutation "DEFAULT 0 - Total debit bulan ini"
        numeric_25_4 credit_mutation "DEFAULT 0 - Total kredit bulan ini"
        numeric_25_4 closing_balance "DEFAULT 0 - Saldo akhir bulan"
        timestamp created_at "DEFAULT CURRENT_TIMESTAMP"
        timestamp updated_at "DEFAULT CURRENT_TIMESTAMP ON UPDATE"
    }

    %% ==========================================
    %% 2. CORE: NUMBERING SYSTEM
    %% ==========================================

    transaction_types {
        varchar_10 id PK "Human Readable: JV, SI, PI, EXP, BVC"
        varchar_100 name "NOT NULL - Nama transaksi"
        varchar_50 module_category "NULLABLE - SALES, PURCHASE, CASH_BANK, etc"
        boolean is_active "DEFAULT TRUE"
    }

    transaction_numberings {
        bigint id PK "AUTO_INCREMENT"
        varchar_255 name "NOT NULL - Nama format penomoran"
        varchar_10 transaction_type_id FK "NOT NULL - Ref: transaction_types"
        varchar_1 auto_number_type "DEFAULT M - CHECK: M(Monthly)|Y(Yearly)|C(Continuous)"
        int counter_digit "DEFAULT 5 - Jumlah digit counter (00001)"
        boolean used_all_user "DEFAULT TRUE - Bisa dipakai semua user"
        boolean is_suspended "DEFAULT FALSE"
        int opt_lock "DEFAULT 0 - Optimistic locking"
        timestamp created_at "DEFAULT CURRENT_TIMESTAMP"
        varchar_255 created_by "NULLABLE - User ID/name"
        varchar_255 created_host "NULLABLE - IP/hostname"
        timestamp updated_at "DEFAULT CURRENT_TIMESTAMP ON UPDATE"
        varchar_255 updated_by "NULLABLE - User ID/name"
        varchar_255 updated_host "NULLABLE - IP/hostname"
        timestamp deleted_at "NULLABLE - Soft delete timestamp"
        varchar_255 deleted_by "NULLABLE - User ID/name"
        varchar_255 deleted_host "NULLABLE - IP/hostname"
        boolean is_deleted "DEFAULT FALSE - Soft delete flag"
    }

    transaction_numbering_details {
        bigint id PK "AUTO_INCREMENT"
        bigint transaction_numbering_id FK "NOT NULL - Ref: transaction_numberings"
        int sequence "NOT NULL - Urutan komponen (1,2,3)"
        varchar_20 component_type "NOT NULL - CHECK: STATIC_TEXT|YEAR|MONTH|DAY|COUNTER|ROMAN_MONTH"
        varchar_100 static_value "NULLABLE - Isi jika STATIC_TEXT"
    }

    transaction_numbering_counters {
        bigint id PK "AUTO_INCREMENT"
        bigint transaction_numbering_id FK "NOT NULL - Ref: transaction_numberings"
        int period_year "NULLABLE - NULL jika Continuous"
        int period_month "NULLABLE - NULL jika Yearly/Continuous"
        int period_day "NULLABLE - NULL jika bukan Daily"
        bigint last_position "DEFAULT 0 - Counter terakhir (Row Level Locking)"
    }

    %% ==========================================
    %% 3. TRANSACTION: JOURNAL (THE HUB)
    %% ==========================================

    gl_journal_vouchers {
        bigint id PK "AUTO_INCREMENT"
        varchar_50 transaction_number "UNIQUE NOT NULL - JV.2026.01.00001"
        date trans_date "NOT NULL - Tanggal transaksi"
        varchar_20 source_transaction_type "NULLABLE - JV, EXP, PE, SI, PI"
        bigint source_transaction_id "NULLABLE - Polymorphic ID ke tabel sumber"
        text description "NULLABLE - Keterangan jurnal"
        varchar_20 status "DEFAULT POSTED - CHECK: DRAFT|POSTED|VOID"
        numeric_25_4 total_debit "DEFAULT 0 - Total sisi debit"
        numeric_25_4 total_credit "DEFAULT 0 - Total sisi kredit"
        numeric_25_4 total_amount "DEFAULT 0 - Denormalized: total_debit (harus = total_credit)"
        bigint numbering_format_id FK "NULLABLE - Ref: transaction_numberings"
        bigint department_id FK "NULLABLE - Ref: departments (opsional)"
        bigint branch_id FK "NULLABLE - Ref: branches (opsional)"
        timestamp created_at "DEFAULT CURRENT_TIMESTAMP"
        varchar_255 created_by "NULLABLE - User ID/name"
        varchar_255 created_host "NULLABLE - IP/hostname"
        timestamp updated_at "DEFAULT CURRENT_TIMESTAMP ON UPDATE"
        varchar_255 updated_by "NULLABLE - User ID/name"
        varchar_255 updated_host "NULLABLE - IP/hostname"
        timestamp deleted_at "NULLABLE - Soft delete timestamp"
        varchar_255 deleted_by "NULLABLE - User ID/name"
        varchar_255 deleted_host "NULLABLE - IP/hostname"
        boolean is_deleted "DEFAULT FALSE - Soft delete flag"
    }

    gl_journal_details {
        bigint id PK "AUTO_INCREMENT"
        bigint journal_voucher_id FK "NOT NULL - Ref: gl_journal_vouchers ON DELETE CASCADE"
        int sequence "NOT NULL - Urutan baris (1,2,3)"
        bigint account_id FK "NOT NULL - Ref: gl_accounts"
        numeric_25_4 debit_amount "DEFAULT 0 - Nilai debit (CHECK: debit > 0 XOR credit > 0)"
        numeric_25_4 credit_amount "DEFAULT 0 - Nilai kredit"
        bigint currency_id FK "NOT NULL DEFAULT 50 - Ref: currencies"
        numeric_20_6 exchange_rate "DEFAULT 1 - Kurs saat transaksi"
        numeric_25_4 prime_amount "DEFAULT 0 - Nilai valas asli"
        numeric_25_4 base_amount "DEFAULT 0 - Konversi ke base currency (IDR)"
        varchar_20 subsidiary_type "NULLABLE - CHECK: CUSTOMER|VENDOR|EMPLOYEE"
        bigint subsidiary_id "NULLABLE - ID dari tabel terkait"
        varchar_255 memo "NULLABLE - Catatan per baris"
        timestamp created_at "DEFAULT CURRENT_TIMESTAMP"
    }

    %% ==========================================
    %% 4. TRANSACTION: EXPENSE ACCRUAL
    %% ==========================================

    expense_accruals {
        bigint id PK "AUTO_INCREMENT"
        varchar_50 transaction_number "UNIQUE NOT NULL - EXP.2026.01.00001"
        date trans_date "NOT NULL - Tanggal pencatatan"
        date due_date "NOT NULL - Tanggal jatuh tempo"
        bigint expense_payable_account_id FK "NOT NULL - Ref: gl_accounts (Kewajiban)"
        bigint currency_id FK "NOT NULL DEFAULT 50 - Ref: currencies"
        numeric_20_6 exchange_rate "DEFAULT 1 - Kurs transaksi"
        numeric_25_4 total_amount "NOT NULL DEFAULT 0 - Total nilai beban"
        numeric_25_4 paid_amount "NOT NULL DEFAULT 0 - Jumlah terbayar"
        varchar_20 status "DEFAULT ON_PROCESS - CHECK: ON_PROCESS|PARTIALLY_PAID|FULL_PAID"
        varchar_20 approval_status "DEFAULT DRAFT - CHECK: DRAFT|PENDING|APPROVED|REJECTED"
        text description "NULLABLE - Keterangan"
        bigint department_id FK "NULLABLE - Ref: departments (opsional)"
        bigint branch_id FK "NULLABLE - Ref: branches (opsional)"
        timestamp created_at "DEFAULT CURRENT_TIMESTAMP"
        varchar_255 created_by "NULLABLE - User ID/name"
        varchar_255 created_host "NULLABLE - IP/hostname"
        timestamp updated_at "DEFAULT CURRENT_TIMESTAMP ON UPDATE"
        varchar_255 updated_by "NULLABLE - User ID/name"
        varchar_255 updated_host "NULLABLE - IP/hostname"
        timestamp deleted_at "NULLABLE - Soft delete timestamp"
        varchar_255 deleted_by "NULLABLE - User ID/name"
        varchar_255 deleted_host "NULLABLE - IP/hostname"
        boolean is_deleted "DEFAULT FALSE - Soft delete flag"
    }

    expense_accrual_details {
        bigint id PK "AUTO_INCREMENT"
        bigint expense_accrual_id FK "NOT NULL - Ref: expense_accruals ON DELETE CASCADE"
        int sequence "NOT NULL - Urutan baris"
        bigint account_id FK "NOT NULL - Ref: gl_accounts (tipe Expense/COGS/Other Expense)"
        numeric_25_4 amount "NOT NULL DEFAULT 0 - Nilai beban (tidak boleh negatif)"
        varchar_255 memo "NULLABLE - Catatan per baris"
        timestamp created_at "DEFAULT CURRENT_TIMESTAMP"
    }

    %% ==========================================
    %% 5. CONTROL: BUDGETING
    %% ==========================================

    account_budget_targets {
        bigint id PK "AUTO_INCREMENT"
        int budget_year "NOT NULL - Tahun anggaran: 2026"
        int budget_month "NOT NULL - Bulan: 1-12"
        varchar_20 scope_type "DEFAULT GENERAL - CHECK: GENERAL|DEPARTMENT|PROJECT"
        bigint department_id FK "NULLABLE - Ref: departments (jika scope=DEPARTMENT)"
        bigint project_id FK "NULLABLE - Ref: projects (jika scope=PROJECT)"
        varchar_100 analyst_name "NULLABLE - Nama analis"
        text notes "NULLABLE - Catatan"
        timestamp created_at "DEFAULT CURRENT_TIMESTAMP"
        varchar_255 created_by "NULLABLE - User ID/name"
        varchar_255 created_host "NULLABLE - IP/hostname"
        timestamp updated_at "DEFAULT CURRENT_TIMESTAMP ON UPDATE"
        varchar_255 updated_by "NULLABLE - User ID/name"
        varchar_255 updated_host "NULLABLE - IP/hostname"
        timestamp deleted_at "NULLABLE - Soft delete timestamp"
        varchar_255 deleted_by "NULLABLE - User ID/name"
        varchar_255 deleted_host "NULLABLE - IP/hostname"
        boolean is_deleted "DEFAULT FALSE - Soft delete flag"
    }

    account_budget_target_details {
        bigint id PK "AUTO_INCREMENT"
        bigint account_budget_target_id FK "NOT NULL - Ref: account_budget_targets"
        bigint account_id FK "NOT NULL - Ref: gl_accounts"
        numeric_25_4 amount_period "NOT NULL DEFAULT 0 - Anggaran awal"
        numeric_25_4 used_amount "DEFAULT 0 - Realisasi (updated by trigger)"
        numeric_25_4 adjusted_amount "DEFAULT 0 - Setelah transfer anggaran"
        varchar_255 memo "NULLABLE - Catatan per akun"
        timestamp created_at "DEFAULT CURRENT_TIMESTAMP"
        timestamp updated_at "DEFAULT CURRENT_TIMESTAMP ON UPDATE"
    }

    account_budget_transfers {
        bigint id PK "AUTO_INCREMENT"
        varchar_50 transaction_number "UNIQUE NOT NULL - BTF.2026.01.00001"
        date trans_date "NOT NULL - Tanggal transfer"
        int transfer_year "NOT NULL - Tahun anggaran"
        int from_month "NOT NULL - Bulan sumber: 1-12"
        bigint from_account_id FK "NOT NULL - Ref: gl_accounts (akun sumber)"
        int to_month "NOT NULL - Bulan tujuan: 1-12"
        bigint to_account_id FK "NOT NULL - Ref: gl_accounts (akun tujuan)"
        numeric_25_4 transfer_amount "NOT NULL - Nilai transfer (tidak boleh > sisa)"
        text description "NULLABLE - Keterangan"
        timestamp created_at "DEFAULT CURRENT_TIMESTAMP"
        varchar_255 created_by "NULLABLE - User ID/name"
        varchar_255 created_host "NULLABLE - IP/hostname"
        timestamp updated_at "DEFAULT CURRENT_TIMESTAMP ON UPDATE"
        varchar_255 updated_by "NULLABLE - User ID/name"
        varchar_255 updated_host "NULLABLE - IP/hostname"
        timestamp deleted_at "NULLABLE - Soft delete timestamp"
        varchar_255 deleted_by "NULLABLE - User ID/name"
        varchar_255 deleted_host "NULLABLE - IP/hostname"
        boolean is_deleted "DEFAULT FALSE - Soft delete flag"
    }

    %% ==========================================
    %% 6. PROCESS: PERIOD END
    %% ==========================================

    period_ends {
        bigint id PK "AUTO_INCREMENT"
        varchar_50 transaction_number "UNIQUE NOT NULL - PE.2026.01"
        int period_month "NOT NULL - Bulan: 1-12"
        int period_year "NOT NULL - Tahun: 2026"
        varchar_20 status "DEFAULT CLOSED - CHECK: CLOSED|OPEN"
        bigint depreciation_journal_id FK "NULLABLE - Ref: gl_journal_vouchers (PED)"
        bigint unrealized_journal_id FK "NULLABLE - Ref: gl_journal_vouchers (PEU)"
        text notes "NULLABLE - Catatan tutup buku"
        timestamp created_at "DEFAULT CURRENT_TIMESTAMP"
        varchar_255 created_by "NULLABLE - User ID/name"
        varchar_255 created_host "NULLABLE - IP/hostname"
        timestamp updated_at "DEFAULT CURRENT_TIMESTAMP ON UPDATE"
        varchar_255 updated_by "NULLABLE - User ID/name"
        varchar_255 updated_host "NULLABLE - IP/hostname"
        timestamp deleted_at "NULLABLE - Soft delete timestamp"
        varchar_255 deleted_by "NULLABLE - User ID/name"
        varchar_255 deleted_host "NULLABLE - IP/hostname"
        boolean is_deleted "DEFAULT FALSE - Soft delete flag"
    }

    period_end_exchange_rates {
        bigint id PK "AUTO_INCREMENT"
        bigint period_end_id FK "NOT NULL - Ref: period_ends"
        bigint currency_id FK "NOT NULL - Ref: currencies"
        numeric_20_6 rate "NOT NULL - Kurs akhir bulan (CHECK: rate > 0)"
        timestamp created_at "DEFAULT CURRENT_TIMESTAMP"
    }

    %% ==========================================
    %% 7. SHARED: DOCUMENT ATTACHMENTS (CLOUDINARY)
    %% ==========================================

    transaction_documents {
        bigint id PK "AUTO_INCREMENT"
        varchar_50 document_type "NOT NULL - CHECK: JOURNAL|EXPENSE_ACCRUAL|BUDGET_TRANSFER|PERIOD_END"
        bigint document_id "NOT NULL - Polymorphic ID ke tabel transaksi"
        varchar_500 cloudinary_public_id "NOT NULL - ID unik dari Cloudinary"
        varchar_500 cloudinary_url "NOT NULL - Secure URL file"
        varchar_255 original_filename "NOT NULL - Nama file asli user"
        varchar_100 file_type "NOT NULL - image/jpeg, application/pdf, etc"
        bigint file_size "NOT NULL - Ukuran dalam bytes"
        varchar_255 description "NULLABLE - Keterangan dokumen"
        int sequence "DEFAULT 1 - Urutan dokumen"
        timestamp created_at "DEFAULT CURRENT_TIMESTAMP"
        varchar_255 created_by "NULLABLE - User ID/name (uploader)"
        varchar_255 created_host "NULLABLE - IP/hostname"
        timestamp updated_at "DEFAULT CURRENT_TIMESTAMP ON UPDATE"
        varchar_255 updated_by "NULLABLE - User ID/name"
        varchar_255 updated_host "NULLABLE - IP/hostname"
        timestamp deleted_at "NULLABLE - Soft delete timestamp"
        varchar_255 deleted_by "NULLABLE - User ID/name"
        varchar_255 deleted_host "NULLABLE - IP/hostname"
        boolean is_deleted "DEFAULT FALSE - Soft delete flag"
    }

    %% ==========================================
    %% 8. RELATIONSHIPS
    %% ==========================================

    %% Account Types -> GL Accounts (One-to-Many)
    account_types ||--|{ gl_accounts : "defines type"

    %% GL Accounts Self-Reference (Parent-Child Hierarchy)
    gl_accounts ||--o{ gl_accounts : "parent_child"

    %% Currencies -> GL Accounts (One-to-Many)
    currencies ||--|{ gl_accounts : "currency_def"

    %% GL Accounts -> Currencies (Circular: Default AR/AP mapping)
    gl_accounts |o--o{ currencies : "default_ar_ap_mapping"

    %% Currencies -> Exchange Rates (One-to-Many)
    currencies ||--o{ exchange_rates : "rate_history"

    %% GL Accounts -> Monthly Balances (One-to-Many - Reporting Cache)
    gl_accounts ||--o{ gl_account_monthly_balances : "balance_aggregates"

    %% Transaction Types -> Numberings (One-to-Many)
    transaction_types ||--|{ transaction_numberings : "configures_format"

    %% Numberings -> Details (One-to-Many)
    transaction_numberings ||--|{ transaction_numbering_details : "format_components"

    %% Numberings -> Counters (One-to-Many)
    transaction_numberings ||--o{ transaction_numbering_counters : "period_counters"

    %% Numberings -> Journal Vouchers (One-to-Many)
    transaction_numberings ||--o{ gl_journal_vouchers : "generates_number"

    %% GL Accounts -> Numberings (Cash/Bank Voucher binding)
    gl_accounts |o--o{ transaction_numberings : "bank_voucher_link"

    %% Journal Vouchers -> Details (One-to-Many with CASCADE)
    gl_journal_vouchers ||--|{ gl_journal_details : "journal_lines"

    %% GL Accounts -> Journal Details (One-to-Many)
    gl_accounts ||--o{ gl_journal_details : "ledger_entries"

    %% Currencies -> Journal Details (One-to-Many)
    currencies ||--o{ gl_journal_details : "transaction_currency"

    %% Expense Accruals -> Details (One-to-Many with CASCADE)
    expense_accruals ||--|{ expense_accrual_details : "expense_lines"

    %% GL Accounts -> Expense Accruals Header (Payable Account)
    gl_accounts ||--o{ expense_accruals : "payable_account"

    %% GL Accounts -> Expense Accrual Details (Expense Account)
    gl_accounts ||--o{ expense_accrual_details : "expense_account"

    %% Currencies -> Expense Accruals (One-to-Many)
    currencies ||--o{ expense_accruals : "expense_currency"

    %% Budget Targets -> Details (One-to-Many)
    account_budget_targets ||--|{ account_budget_target_details : "budget_breakdown"

    %% GL Accounts -> Budget Details (One-to-Many)
    gl_accounts ||--o{ account_budget_target_details : "budget_targets"

    %% GL Accounts -> Budget Transfers (Source & Destination)
    gl_accounts ||--o{ account_budget_transfers : "transfer_from"
    gl_accounts ||--o{ account_budget_transfers : "transfer_to"

    %% Period Ends -> Exchange Rates (One-to-Many)
    period_ends ||--|{ period_end_exchange_rates : "forex_snapshot"

    %% Currencies -> Period End Exchange Rates (One-to-Many)
    currencies ||--o{ period_end_exchange_rates : "currency_rate"

    %% Period Ends -> Journal Vouchers (Auto-generated Journals)
    period_ends |o--o| gl_journal_vouchers : "depreciation_journal"
    period_ends |o--o| gl_journal_vouchers : "unrealized_journal"

    %% Document Attachments (Polymorphic)
    gl_journal_vouchers ||--o{ transaction_documents : "journal_attachments"
    expense_accruals ||--o{ transaction_documents : "expense_attachments"
    account_budget_transfers ||--o{ transaction_documents : "budget_attachments"
    period_ends ||--o{ transaction_documents : "period_end_attachments"
```

---

## 9. Indexes & Constraints

### 9.1 Primary Keys & Unique Constraints

```sql
-- Account Types
ALTER TABLE account_types ADD CONSTRAINT pk_account_types PRIMARY KEY (id);

-- GL Accounts
ALTER TABLE gl_accounts ADD CONSTRAINT pk_gl_accounts PRIMARY KEY (id);
ALTER TABLE gl_accounts ADD CONSTRAINT uk_gl_account_no UNIQUE (account_no);

-- Currencies
ALTER TABLE currencies ADD CONSTRAINT pk_currencies PRIMARY KEY (id);
ALTER TABLE currencies ADD CONSTRAINT uk_currency_code UNIQUE (code);

-- Exchange Rates
ALTER TABLE exchange_rates ADD CONSTRAINT pk_exchange_rates PRIMARY KEY (id);
ALTER TABLE exchange_rates ADD CONSTRAINT uk_rate_date_type
    UNIQUE (currency_id, rate_date, rate_type);

-- Monthly Balances
ALTER TABLE gl_account_monthly_balances ADD CONSTRAINT pk_monthly_balances PRIMARY KEY (id);
ALTER TABLE gl_account_monthly_balances ADD CONSTRAINT uk_account_period
    UNIQUE (account_id, period_year, period_month);

-- Transaction Types
ALTER TABLE transaction_types ADD CONSTRAINT pk_transaction_types PRIMARY KEY (id);

-- Transaction Numberings
ALTER TABLE transaction_numberings ADD CONSTRAINT pk_transaction_numberings PRIMARY KEY (id);

-- Numbering Details
ALTER TABLE transaction_numbering_details ADD CONSTRAINT pk_numbering_details PRIMARY KEY (id);
ALTER TABLE transaction_numbering_details ADD CONSTRAINT uk_numbering_detail_seq
    UNIQUE (transaction_numbering_id, sequence);

-- Numbering Counters
ALTER TABLE transaction_numbering_counters ADD CONSTRAINT pk_numbering_counters PRIMARY KEY (id);
ALTER TABLE transaction_numbering_counters ADD CONSTRAINT uk_counter_period
    UNIQUE (transaction_numbering_id, period_year, period_month, period_day);

-- Journal Vouchers
ALTER TABLE gl_journal_vouchers ADD CONSTRAINT pk_journal_vouchers PRIMARY KEY (id);
ALTER TABLE gl_journal_vouchers ADD CONSTRAINT uk_journal_number UNIQUE (transaction_number);

-- Journal Details
ALTER TABLE gl_journal_details ADD CONSTRAINT pk_journal_details PRIMARY KEY (id);

-- Expense Accruals
ALTER TABLE expense_accruals ADD CONSTRAINT pk_expense_accruals PRIMARY KEY (id);
ALTER TABLE expense_accruals ADD CONSTRAINT uk_expense_number UNIQUE (transaction_number);

-- Expense Accrual Details
ALTER TABLE expense_accrual_details ADD CONSTRAINT pk_expense_details PRIMARY KEY (id);

-- Budget Targets
ALTER TABLE account_budget_targets ADD CONSTRAINT pk_budget_targets PRIMARY KEY (id);
ALTER TABLE account_budget_targets ADD CONSTRAINT uk_budget_period_scope
    UNIQUE (budget_year, budget_month, scope_type, department_id, project_id);

-- Budget Target Details
ALTER TABLE account_budget_target_details ADD CONSTRAINT pk_budget_details PRIMARY KEY (id);

-- Budget Transfers
ALTER TABLE account_budget_transfers ADD CONSTRAINT pk_budget_transfers PRIMARY KEY (id);
ALTER TABLE account_budget_transfers ADD CONSTRAINT uk_transfer_number UNIQUE (transaction_number);

-- Period Ends
ALTER TABLE period_ends ADD CONSTRAINT pk_period_ends PRIMARY KEY (id);
ALTER TABLE period_ends ADD CONSTRAINT uk_period_number UNIQUE (transaction_number);
ALTER TABLE period_ends ADD CONSTRAINT uk_period_month_year UNIQUE (period_month, period_year);

-- Period End Exchange Rates
ALTER TABLE period_end_exchange_rates ADD CONSTRAINT pk_period_rates PRIMARY KEY (id);
ALTER TABLE period_end_exchange_rates ADD CONSTRAINT uk_period_currency
    UNIQUE (period_end_id, currency_id);

-- Budget Target Details (prevent duplicate account in same budget)
ALTER TABLE account_budget_target_details ADD CONSTRAINT uk_budget_account
    UNIQUE (account_budget_target_id, account_id);

-- Transaction Documents
ALTER TABLE transaction_documents ADD CONSTRAINT pk_transaction_documents PRIMARY KEY (id);
ALTER TABLE transaction_documents ADD CONSTRAINT uk_cloudinary_public_id
    UNIQUE (cloudinary_public_id);
```

### 9.2 Foreign Keys

```sql
-- GL Accounts
ALTER TABLE gl_accounts ADD CONSTRAINT fk_gl_account_type
    FOREIGN KEY (account_type_id) REFERENCES account_types(id);
ALTER TABLE gl_accounts ADD CONSTRAINT fk_gl_currency
    FOREIGN KEY (currency_id) REFERENCES currencies(id);
ALTER TABLE gl_accounts ADD CONSTRAINT fk_gl_parent
    FOREIGN KEY (parent_id) REFERENCES gl_accounts(id) ON DELETE RESTRICT;
ALTER TABLE gl_accounts ADD CONSTRAINT fk_gl_auto_number
    FOREIGN KEY (auto_number_id) REFERENCES transaction_numberings(id);

-- Currencies (Circular - deferred constraint or application-level)
ALTER TABLE currencies ADD CONSTRAINT fk_currency_ar
    FOREIGN KEY (default_ar_account_id) REFERENCES gl_accounts(id);
ALTER TABLE currencies ADD CONSTRAINT fk_currency_ap
    FOREIGN KEY (default_ap_account_id) REFERENCES gl_accounts(id);
ALTER TABLE currencies ADD CONSTRAINT fk_currency_realized
    FOREIGN KEY (default_realized_gl_account_id) REFERENCES gl_accounts(id);
ALTER TABLE currencies ADD CONSTRAINT fk_currency_unrealized
    FOREIGN KEY (default_unrealized_gl_account_id) REFERENCES gl_accounts(id);
ALTER TABLE currencies ADD CONSTRAINT fk_currency_adv_sales
    FOREIGN KEY (default_adv_sales_account_id) REFERENCES gl_accounts(id);
ALTER TABLE currencies ADD CONSTRAINT fk_currency_adv_purchase
    FOREIGN KEY (default_adv_purchase_account_id) REFERENCES gl_accounts(id);
ALTER TABLE currencies ADD CONSTRAINT fk_currency_sales_disc
    FOREIGN KEY (default_sales_disc_account_id) REFERENCES gl_accounts(id);

-- Exchange Rates
ALTER TABLE exchange_rates ADD CONSTRAINT fk_rate_currency
    FOREIGN KEY (currency_id) REFERENCES currencies(id);

-- Monthly Balances
ALTER TABLE gl_account_monthly_balances ADD CONSTRAINT fk_balance_account
    FOREIGN KEY (account_id) REFERENCES gl_accounts(id);

-- Transaction Numberings
ALTER TABLE transaction_numberings ADD CONSTRAINT fk_numbering_type
    FOREIGN KEY (transaction_type_id) REFERENCES transaction_types(id);

-- Numbering Details (CASCADE: delete format components when numbering deleted)
ALTER TABLE transaction_numbering_details ADD CONSTRAINT fk_detail_numbering
    FOREIGN KEY (transaction_numbering_id) REFERENCES transaction_numberings(id) ON DELETE CASCADE;

-- Numbering Counters (CASCADE: delete counters when numbering deleted)
ALTER TABLE transaction_numbering_counters ADD CONSTRAINT fk_counter_numbering
    FOREIGN KEY (transaction_numbering_id) REFERENCES transaction_numberings(id) ON DELETE CASCADE;

-- Journal Vouchers
ALTER TABLE gl_journal_vouchers ADD CONSTRAINT fk_journal_numbering
    FOREIGN KEY (numbering_format_id) REFERENCES transaction_numberings(id);

-- Journal Details
ALTER TABLE gl_journal_details ADD CONSTRAINT fk_jd_journal
    FOREIGN KEY (journal_voucher_id) REFERENCES gl_journal_vouchers(id) ON DELETE CASCADE;
ALTER TABLE gl_journal_details ADD CONSTRAINT fk_jd_account
    FOREIGN KEY (account_id) REFERENCES gl_accounts(id);
ALTER TABLE gl_journal_details ADD CONSTRAINT fk_jd_currency
    FOREIGN KEY (currency_id) REFERENCES currencies(id);

-- Expense Accruals
ALTER TABLE expense_accruals ADD CONSTRAINT fk_expense_payable
    FOREIGN KEY (expense_payable_account_id) REFERENCES gl_accounts(id);
ALTER TABLE expense_accruals ADD CONSTRAINT fk_expense_currency
    FOREIGN KEY (currency_id) REFERENCES currencies(id);

-- Expense Accrual Details
ALTER TABLE expense_accrual_details ADD CONSTRAINT fk_ed_expense
    FOREIGN KEY (expense_accrual_id) REFERENCES expense_accruals(id) ON DELETE CASCADE;
ALTER TABLE expense_accrual_details ADD CONSTRAINT fk_ed_account
    FOREIGN KEY (account_id) REFERENCES gl_accounts(id);

-- Budget Targets (no FK to department/project as they might be in separate module)

-- Budget Target Details (CASCADE: delete details when budget header deleted)
ALTER TABLE account_budget_target_details ADD CONSTRAINT fk_bd_target
    FOREIGN KEY (account_budget_target_id) REFERENCES account_budget_targets(id) ON DELETE CASCADE;
ALTER TABLE account_budget_target_details ADD CONSTRAINT fk_bd_account
    FOREIGN KEY (account_id) REFERENCES gl_accounts(id);

-- Budget Transfers
ALTER TABLE account_budget_transfers ADD CONSTRAINT fk_bt_from_account
    FOREIGN KEY (from_account_id) REFERENCES gl_accounts(id);
ALTER TABLE account_budget_transfers ADD CONSTRAINT fk_bt_to_account
    FOREIGN KEY (to_account_id) REFERENCES gl_accounts(id);

-- Period Ends
ALTER TABLE period_ends ADD CONSTRAINT fk_pe_depreciation
    FOREIGN KEY (depreciation_journal_id) REFERENCES gl_journal_vouchers(id);
ALTER TABLE period_ends ADD CONSTRAINT fk_pe_unrealized
    FOREIGN KEY (unrealized_journal_id) REFERENCES gl_journal_vouchers(id);

-- Period End Exchange Rates (CASCADE: delete rates when period end deleted/rollback)
ALTER TABLE period_end_exchange_rates ADD CONSTRAINT fk_per_period
    FOREIGN KEY (period_end_id) REFERENCES period_ends(id) ON DELETE CASCADE;
ALTER TABLE period_end_exchange_rates ADD CONSTRAINT fk_per_currency
    FOREIGN KEY (currency_id) REFERENCES currencies(id);

-- Transaction Documents (Note: No FK to parent tables due to polymorphic design)
-- Referential integrity enforced at application level via document_type + document_id
-- Example: document_type='JOURNAL' AND document_id references gl_journal_vouchers.id
```

### 9.3 Check Constraints

```sql
-- Account Types
ALTER TABLE account_types ADD CONSTRAINT chk_report_type
    CHECK (report_type IN ('BALANCE_SHEET', 'INCOME_STATEMENT'));
ALTER TABLE account_types ADD CONSTRAINT chk_normal_balance
    CHECK (normal_balance IN ('DEBIT', 'CREDIT'));
ALTER TABLE account_types ADD CONSTRAINT chk_subledger_req
    CHECK (subledger_requirement IN ('NONE', 'CUSTOMER', 'VENDOR', 'ITEM', 'FIXED_ASSET'));

-- Transaction Numberings
ALTER TABLE transaction_numberings ADD CONSTRAINT chk_auto_number_type
    CHECK (auto_number_type IN ('M', 'Y', 'C'));

-- Transaction Numbering Details
ALTER TABLE transaction_numbering_details ADD CONSTRAINT chk_component_type
    CHECK (component_type IN ('STATIC_TEXT', 'YEAR', 'MONTH', 'DAY', 'COUNTER', 'ROMAN_MONTH'));

-- Journal Vouchers
ALTER TABLE gl_journal_vouchers ADD CONSTRAINT chk_journal_status
    CHECK (status IN ('DRAFT', 'POSTED', 'VOID'));

-- Journal Details (Either Debit OR Credit, not both)
ALTER TABLE gl_journal_details ADD CONSTRAINT chk_debit_credit
    CHECK ((debit_amount > 0 AND credit_amount = 0) OR (debit_amount = 0 AND credit_amount > 0));

-- Expense Accruals
ALTER TABLE expense_accruals ADD CONSTRAINT chk_expense_status
    CHECK (status IN ('ON_PROCESS', 'PARTIALLY_PAID', 'FULL_PAID'));
ALTER TABLE expense_accruals ADD CONSTRAINT chk_approval_status
    CHECK (approval_status IN ('DRAFT', 'PENDING', 'APPROVED', 'REJECTED'));

-- Exchange Rates
ALTER TABLE exchange_rates ADD CONSTRAINT chk_rate_type
    CHECK (rate_type IN ('TRANSACTION', 'TAX'));

-- Budget Targets
ALTER TABLE account_budget_targets ADD CONSTRAINT chk_scope_type
    CHECK (scope_type IN ('GENERAL', 'DEPARTMENT', 'PROJECT'));

-- Period Ends
ALTER TABLE period_ends ADD CONSTRAINT chk_period_status
    CHECK (status IN ('CLOSED', 'OPEN'));

-- Journal Details Subsidiary Type
ALTER TABLE gl_journal_details ADD CONSTRAINT chk_subsidiary_type
    CHECK (subsidiary_type IS NULL OR subsidiary_type IN ('CUSTOMER', 'VENDOR', 'EMPLOYEE'));

-- Exchange Rate Value (must be positive)
ALTER TABLE exchange_rates ADD CONSTRAINT chk_exchange_rate_positive
    CHECK (exchange_rate > 0);

-- Period End Exchange Rate (must be positive)
ALTER TABLE period_end_exchange_rates ADD CONSTRAINT chk_period_rate_positive
    CHECK (rate > 0);

-- Journal Exchange Rate (must be positive)
ALTER TABLE gl_journal_details ADD CONSTRAINT chk_jd_exchange_rate_positive
    CHECK (exchange_rate > 0);

-- Expense Exchange Rate (must be positive)
ALTER TABLE expense_accruals ADD CONSTRAINT chk_expense_exchange_rate_positive
    CHECK (exchange_rate > 0);

-- Budget Transfer Amount (must be positive)
ALTER TABLE account_budget_transfers ADD CONSTRAINT chk_transfer_amount_positive
    CHECK (transfer_amount > 0);

-- Expense Detail Amount (must be non-negative)
ALTER TABLE expense_accrual_details ADD CONSTRAINT chk_expense_detail_amount_positive
    CHECK (amount >= 0);

-- Period Month Range (1-12)
ALTER TABLE gl_account_monthly_balances ADD CONSTRAINT chk_balance_month_range
    CHECK (period_month >= 1 AND period_month <= 12);
ALTER TABLE account_budget_targets ADD CONSTRAINT chk_budget_month_range
    CHECK (budget_month >= 1 AND budget_month <= 12);
ALTER TABLE account_budget_transfers ADD CONSTRAINT chk_transfer_month_range
    CHECK (from_month >= 1 AND from_month <= 12 AND to_month >= 1 AND to_month <= 12);
ALTER TABLE period_ends ADD CONSTRAINT chk_period_end_month_range
    CHECK (period_month >= 1 AND period_month <= 12);

-- Counter Digit Range (1-10)
ALTER TABLE transaction_numberings ADD CONSTRAINT chk_counter_digit_range
    CHECK (counter_digit >= 1 AND counter_digit <= 10);

-- Depth Level (non-negative)
ALTER TABLE gl_accounts ADD CONSTRAINT chk_depth_level_positive
    CHECK (depth_level >= 0);

-- Sequence must be positive
ALTER TABLE gl_journal_details ADD CONSTRAINT chk_jd_sequence_positive
    CHECK (sequence > 0);
ALTER TABLE expense_accrual_details ADD CONSTRAINT chk_ed_sequence_positive
    CHECK (sequence > 0);
ALTER TABLE transaction_numbering_details ADD CONSTRAINT chk_nd_sequence_positive
    CHECK (sequence > 0);

-- Transaction Documents
ALTER TABLE transaction_documents ADD CONSTRAINT chk_doc_type
    CHECK (document_type IN ('JOURNAL', 'EXPENSE_ACCRUAL', 'BUDGET_TRANSFER', 'PERIOD_END'));
ALTER TABLE transaction_documents ADD CONSTRAINT chk_doc_sequence_positive
    CHECK (sequence > 0);
ALTER TABLE transaction_documents ADD CONSTRAINT chk_doc_file_size_positive
    CHECK (file_size > 0);

-- Journal Vouchers Monetary Values (non-negative)
ALTER TABLE gl_journal_vouchers ADD CONSTRAINT chk_jv_total_debit_positive
    CHECK (total_debit >= 0);
ALTER TABLE gl_journal_vouchers ADD CONSTRAINT chk_jv_total_credit_positive
    CHECK (total_credit >= 0);
ALTER TABLE gl_journal_vouchers ADD CONSTRAINT chk_jv_total_amount_positive
    CHECK (total_amount >= 0);

-- Journal Details Monetary Values (non-negative)
ALTER TABLE gl_journal_details ADD CONSTRAINT chk_jd_debit_positive
    CHECK (debit_amount >= 0);
ALTER TABLE gl_journal_details ADD CONSTRAINT chk_jd_credit_positive
    CHECK (credit_amount >= 0);
ALTER TABLE gl_journal_details ADD CONSTRAINT chk_jd_prime_positive
    CHECK (prime_amount >= 0);
ALTER TABLE gl_journal_details ADD CONSTRAINT chk_jd_base_positive
    CHECK (base_amount >= 0);

-- Expense Accruals Monetary Values (non-negative)
ALTER TABLE expense_accruals ADD CONSTRAINT chk_exp_total_positive
    CHECK (total_amount >= 0);
ALTER TABLE expense_accruals ADD CONSTRAINT chk_exp_paid_positive
    CHECK (paid_amount >= 0);
ALTER TABLE expense_accruals ADD CONSTRAINT chk_exp_paid_not_exceed
    CHECK (paid_amount <= total_amount);

-- Budget Detail Amounts (non-negative)
ALTER TABLE account_budget_target_details ADD CONSTRAINT chk_bd_amount_positive
    CHECK (amount_period >= 0);
ALTER TABLE account_budget_target_details ADD CONSTRAINT chk_bd_used_positive
    CHECK (used_amount >= 0);
ALTER TABLE account_budget_target_details ADD CONSTRAINT chk_bd_adjusted_positive
    CHECK (adjusted_amount >= 0);

-- GL Account Balances (can be negative for contra accounts)
-- Opening/Current balance allow negative for credit accounts

-- Monthly Balance Mutations (can be zero but not negative)
ALTER TABLE gl_account_monthly_balances ADD CONSTRAINT chk_mb_debit_positive
    CHECK (debit_mutation >= 0);
ALTER TABLE gl_account_monthly_balances ADD CONSTRAINT chk_mb_credit_positive
    CHECK (credit_mutation >= 0);
```

### 9.4 Performance Indexes

```sql
-- GL Accounts (Critical for COA queries)
CREATE INDEX idx_gl_account_no ON gl_accounts(account_no);
CREATE INDEX idx_gl_parent ON gl_accounts(parent_id);
CREATE INDEX idx_gl_type ON gl_accounts(account_type_id);
CREATE INDEX idx_gl_currency ON gl_accounts(currency_id);
CREATE INDEX idx_gl_header ON gl_accounts(is_header);
CREATE INDEX idx_gl_suspended ON gl_accounts(is_suspended);

-- Exchange Rates (Frequently queried by date)
CREATE INDEX idx_exchange_rate_date ON exchange_rates(rate_date);
CREATE INDEX idx_exchange_rate_currency ON exchange_rates(currency_id, rate_date);

-- Journal Vouchers (Heavy reporting)
CREATE INDEX idx_journal_trans_date ON gl_journal_vouchers(trans_date);
CREATE INDEX idx_journal_source_type ON gl_journal_vouchers(source_transaction_type);
CREATE INDEX idx_journal_status ON gl_journal_vouchers(status);

-- Journal Details (Joins with accounts)
CREATE INDEX idx_jd_journal ON gl_journal_details(journal_voucher_id);
CREATE INDEX idx_jd_account ON gl_journal_details(account_id);
CREATE INDEX idx_jd_subsidiary ON gl_journal_details(subsidiary_type, subsidiary_id);

-- Monthly Balances (Reporting cache)
CREATE INDEX idx_balance_period ON gl_account_monthly_balances(period_year, period_month);
CREATE INDEX idx_balance_account ON gl_account_monthly_balances(account_id);

-- Expense Accruals
CREATE INDEX idx_expense_date ON expense_accruals(trans_date);
CREATE INDEX idx_expense_due ON expense_accruals(due_date);
CREATE INDEX idx_expense_status ON expense_accruals(status);
CREATE INDEX idx_expense_number ON expense_accruals(transaction_number);

-- Budget
CREATE INDEX idx_budget_period ON account_budget_targets(budget_year, budget_month);
CREATE INDEX idx_budget_detail_account ON account_budget_target_details(account_id);

-- Period End
CREATE INDEX idx_period_end ON period_ends(period_year, period_month);

-- Numbering System (for format generation)
CREATE INDEX idx_numbering_type ON transaction_numberings(transaction_type_id);
CREATE INDEX idx_numbering_suspended ON transaction_numberings(is_suspended);
CREATE INDEX idx_numbering_detail_seq ON transaction_numbering_details(transaction_numbering_id, sequence);
CREATE INDEX idx_numbering_counter_period ON transaction_numbering_counters(transaction_numbering_id, period_year, period_month);

-- Journal Details (for running balance calculation)
CREATE INDEX idx_jd_account_date ON gl_journal_details(account_id, journal_voucher_id);

-- Expense Accruals (for AP aging report)
CREATE INDEX idx_expense_payable ON expense_accruals(expense_payable_account_id);
CREATE INDEX idx_expense_currency ON expense_accruals(currency_id);

-- Budget Transfers (for budget monitoring)
CREATE INDEX idx_budget_transfer_year ON account_budget_transfers(transfer_year);
CREATE INDEX idx_budget_transfer_from ON account_budget_transfers(from_account_id, from_month);
CREATE INDEX idx_budget_transfer_to ON account_budget_transfers(to_account_id, to_month);

-- Period End Exchange Rates
CREATE INDEX idx_period_rate_currency ON period_end_exchange_rates(currency_id);

-- Transaction Documents (Polymorphic lookup)
CREATE INDEX idx_doc_type_id ON transaction_documents(document_type, document_id);
CREATE INDEX idx_doc_cloudinary ON transaction_documents(cloudinary_public_id);
CREATE INDEX idx_doc_uploaded_by ON transaction_documents(uploaded_by);

-- Journal Vouchers (department/branch filtering)
CREATE INDEX idx_journal_department ON gl_journal_vouchers(department_id);
CREATE INDEX idx_journal_branch ON gl_journal_vouchers(branch_id);

-- Expense Accruals (department/branch filtering)
CREATE INDEX idx_expense_department ON expense_accruals(department_id);
CREATE INDEX idx_expense_branch ON expense_accruals(branch_id);

-- Detail Sequence Ordering (for consistent display)
CREATE INDEX idx_jd_sequence ON gl_journal_details(journal_voucher_id, sequence);
CREATE INDEX idx_ed_sequence ON expense_accrual_details(expense_accrual_id, sequence);
CREATE INDEX idx_bd_target ON account_budget_target_details(account_budget_target_id);

-- Soft Delete Indexes (Critical for filtering active records)
CREATE INDEX idx_gl_accounts_deleted ON gl_accounts(is_deleted);
CREATE INDEX idx_currencies_deleted ON currencies(is_deleted);
CREATE INDEX idx_exchange_rates_deleted ON exchange_rates(is_deleted);
CREATE INDEX idx_numberings_deleted ON transaction_numberings(is_deleted);
CREATE INDEX idx_journal_deleted ON gl_journal_vouchers(is_deleted);
CREATE INDEX idx_expense_deleted ON expense_accruals(is_deleted);
CREATE INDEX idx_budget_deleted ON account_budget_targets(is_deleted);
CREATE INDEX idx_budget_transfer_deleted ON account_budget_transfers(is_deleted);
CREATE INDEX idx_period_end_deleted ON period_ends(is_deleted);
CREATE INDEX idx_doc_deleted ON transaction_documents(is_deleted);

-- Composite Index for common queries (active records only)
CREATE INDEX idx_gl_accounts_active ON gl_accounts(is_deleted, is_suspended);
CREATE INDEX idx_journal_active_date ON gl_journal_vouchers(is_deleted, trans_date);
CREATE INDEX idx_expense_active_date ON expense_accruals(is_deleted, trans_date);
```

---

## 10. Data Types Reference

### 10.1 Numeric Precision Guidelines

| Use Case                  | Data Type       | Precision            | Example                           |
| :------------------------ | :-------------- | :------------------- | :-------------------------------- |
| **Monetary Values (IDR)** | `NUMERIC(25,4)` | 25 digits, 4 decimal | Rp 1,234,567,890,123,456,789.1234 |
| **Exchange Rates**        | `NUMERIC(20,6)` | 20 digits, 6 decimal | 15,678.123456                     |
| **Percentages**           | `NUMERIC(8,4)`  | 8 digits, 4 decimal  | 99.9999%                          |
| **Quantities**            | `NUMERIC(18,4)` | 18 digits, 4 decimal | 12,345,678,901,234.5678           |

### 10.2 String Types

| Use Case                | Data Type      | Example                        |
| :---------------------- | :------------- | :----------------------------- |
| **Human-Readable IDs**  | `VARCHAR(50)`  | CASH_BANK, JV, SI              |
| **Account Numbers**     | `VARCHAR(50)`  | 1101.01-00                     |
| **Transaction Numbers** | `VARCHAR(50)`  | JV.2026.01.00001               |
| **Names**               | `VARCHAR(255)` | Kas & Bank, Piutang Usaha      |
| **Short Labels**        | `VARCHAR(100)` | Indonesian Rupiah              |
| **Codes**               | `VARCHAR(10)`  | IDR, USD, SGD                  |
| **Long Text/Notes**     | `TEXT`         | Unlimited                      |
| **Cloudinary URL**      | `VARCHAR(500)` | https://res.cloudinary.com/... |

### 10.3 Date & Time Types

| Use Case             | Data Type   | Format              |
| :------------------- | :---------- | :------------------ |
| **Transaction Date** | `DATE`      | YYYY-MM-DD          |
| **Timestamps**       | `TIMESTAMP` | YYYY-MM-DD HH:MM:SS |
| **Period Year**      | `INT`       | 2026                |
| **Period Month**     | `INT`       | 1-12                |

---

## 11. Business Rules & Application-Level Validations

Beberapa validasi tidak bisa di-enforce di level database dan harus ditangani di
application layer:

### 11.1 Account Types & COA

| Rule ID | Validasi                                                                               | Level       |
| :------ | :------------------------------------------------------------------------------------- | :---------- |
| BR-001  | `gl_accounts.auto_number_id` hanya boleh diisi jika `account_type.is_cash_bank = TRUE` | Application |
| BR-002  | `gl_accounts.currency_id` harus sesuai dengan `account_type.allow_multicurrency`       | Application |
| BR-003  | Akun dengan `is_header = TRUE` tidak boleh digunakan di transaksi                      | Application |
| BR-004  | `parent_id` tidak boleh circular (akun A parent B, B parent A)                         | Application |
| BR-005  | `parent_id` harus menunjuk ke akun dengan `account_type_id` yang sama                  | Application |

### 11.2 Currencies

| Rule ID | Validasi                                                                      | Level               |
| :------ | :---------------------------------------------------------------------------- | :------------------ |
| BR-006  | Hanya boleh ada 1 currency dengan `is_base_currency = TRUE`                   | Application/Trigger |
| BR-007  | Base currency tidak boleh dihapus                                             | Application         |
| BR-008  | `default_ar_account_id` harus menunjuk ke akun dengan `currency_id` yang sama | Application         |
| BR-009  | `default_ap_account_id` harus menunjuk ke akun dengan `currency_id` yang sama | Application         |

### 11.3 Journal Vouchers

| Rule ID | Validasi                                                                               | Level                 |
| :------ | :------------------------------------------------------------------------------------- | :-------------------- |
| BR-010  | `total_debit` harus sama dengan `total_credit`                                         | Application + Trigger |
| BR-011  | Minimal 2 baris detail (1 debit + 1 kredit)                                            | Application           |
| BR-012  | Jika akun memiliki `subledger_requirement != 'NONE'`, maka `subsidiary_id` wajib diisi | Application           |
| BR-013  | `trans_date` tidak boleh di periode yang sudah CLOSED                                  | Application           |
| BR-014  | Journal dengan status `VOID` tidak boleh di-edit                                       | Application           |
| BR-015  | Auto-generated journal (source_transaction_type != 'JV') tidak boleh di-edit manual    | Application           |

### 11.4 Expense Accruals

| Rule ID | Validasi                                                               | Level                 |
| :------ | :--------------------------------------------------------------------- | :-------------------- |
| BR-016  | `expense_payable_account_id` harus tipe `OTHER_CURRENT_LIABILITY`      | Application           |
| BR-017  | Detail `account_id` harus tipe `EXPENSE`, `COGS`, atau `OTHER_EXPENSE` | Application           |
| BR-018  | `total_amount` harus sama dengan SUM(detail.amount)                    | Application + Trigger |
| BR-019  | Jika `status = 'FULL_PAID'`, tidak boleh di-edit                       | Application           |
| BR-020  | `paid_amount` tidak boleh lebih besar dari `total_amount`              | Application           |

### 11.5 Budget Management

| Rule ID | Validasi                                                          | Level       |
| :------ | :---------------------------------------------------------------- | :---------- |
| BR-021  | `transfer_amount` tidak boleh lebih besar dari sisa budget sumber | Application |
| BR-022  | Budget APPROVED tidak boleh di-edit                               | Application |
| BR-023  | Akun di budget harus tipe Income Statement (Revenue/Expense)      | Application |

### 11.6 Period End

| Rule ID | Validasi                                                            | Level       |
| :------ | :------------------------------------------------------------------ | :---------- |
| BR-024  | Tidak boleh tutup buku jika periode sebelumnya belum ditutup        | Application |
| BR-025  | Setelah CLOSED, tidak ada transaksi bisa dibuat di periode tersebut | Application |
| BR-026  | Unlock (OPEN kembali) hanya bisa dilakukan oleh Super Admin         | Application |
| BR-027  | Kurs akhir bulan wajib diinput untuk semua mata uang aktif non-base | Application |

### 11.7 Numbering System

| Rule ID | Validasi                                                                                     | Level       |
| :------ | :------------------------------------------------------------------------------------------- | :---------- |
| BR-028  | Komponen COUNTER wajib ada di setiap numbering format                                        | Application |
| BR-029  | `gl_accounts.auto_number_id` harus merujuk ke numbering dengan `transaction_type_id = 'BVC'` | Application |
| BR-030  | Generate number harus atomic (row-level locking pada counter)                                | Application |

### 11.8 Document Attachments (Cloudinary)

| Rule ID | Validasi                                                                         | Level       |
| :------ | :------------------------------------------------------------------------------- | :---------- |
| BR-031  | `cloudinary_public_id` harus unik dan tidak boleh kosong                         | Database    |
| BR-032  | `file_type` harus valid MIME type (image/jpeg, image/png, application/pdf, dll)  | Application |
| BR-033  | Max file size per upload: 10MB (configurable)                                    | Application |
| BR-034  | Saat transaksi di-delete, semua dokumen terkait harus dihapus dari Cloudinary    | Application |
| BR-035  | `document_type` + `document_id` kombinasi harus valid (ada di tabel terkait)     | Application |
| BR-036  | Hanya user dengan permission EDIT pada transaksi yang bisa upload/delete dokumen | Application |

### 11.9 Department & Branch (Optional)

| Rule ID | Validasi                                                                            | Level       |
| :------ | :---------------------------------------------------------------------------------- | :---------- |
| BR-037  | `department_id` dan `branch_id` bersifat NULLABLE, tidak wajib diisi                | Database    |
| BR-038  | Jika diisi, `department_id` harus valid (ada di tabel departments)                  | Application |
| BR-039  | Jika diisi, `branch_id` harus valid (ada di tabel branches)                         | Application |
| BR-040  | Filter report per department/branch opsional dan tidak mempengaruhi logic akuntansi | Application |

### 11.10 Soft Delete & Audit Trail

| Rule ID | Validasi                                                                                 | Level       |
| :------ | :--------------------------------------------------------------------------------------- | :---------- |
| BR-041  | Semua query SELECT harus filter `WHERE is_deleted = FALSE` (kecuali audit)               | Application |
| BR-042  | DELETE operation harus SET `is_deleted=TRUE, deleted_at=NOW(), deleted_by, deleted_host` | Application |
| BR-043  | Record dengan `is_deleted=TRUE` tidak boleh di-referensi di transaksi baru               | Application |
| BR-044  | `created_by`, `created_host` di-set saat INSERT dan tidak boleh diubah                   | Application |
| BR-045  | `updated_by`, `updated_host` di-set saat setiap UPDATE                                   | Application |
| BR-046  | Soft deleted record masih bisa di-restore oleh Admin (set `is_deleted=FALSE`)            | Application |
| BR-047  | Hard delete (permanent) hanya boleh dilakukan via database maintenance                   | Application |
| BR-048  | UNIQUE constraint harus consider `is_deleted` (e.g., soft deleted account_no bisa reuse) | Application |
| BR-049  | Child records (details) ikut status `is_deleted` dari parent                             | Application |
| BR-050  | Audit log terpisah direkomendasikan untuk compliance (opsional)                          | Application |

---

## 12. Migration & Setup Order

Urutan pembuatan tabel dan data awal untuk menghindari FK constraint errors:

```sql
-- Phase 1: Independent tables (no FK dependencies)
CREATE TABLE account_types (...);
CREATE TABLE transaction_types (...);

-- Phase 2: Tables with Phase 1 dependencies
CREATE TABLE currencies (...);  -- tanpa FK ke gl_accounts dulu
CREATE TABLE transaction_numberings (...);
CREATE TABLE transaction_numbering_details (...);
CREATE TABLE transaction_numbering_counters (...);

-- Phase 3: Core tables
CREATE TABLE gl_accounts (...);

-- Phase 4: Add circular FK to currencies
ALTER TABLE currencies ADD CONSTRAINT fk_currency_ar ...;
ALTER TABLE currencies ADD CONSTRAINT fk_currency_ap ...;
-- etc.

-- Phase 5: Transaction tables
CREATE TABLE gl_journal_vouchers (...);
CREATE TABLE gl_journal_details (...);
CREATE TABLE expense_accruals (...);
CREATE TABLE expense_accrual_details (...);

-- Phase 6: Supporting tables
CREATE TABLE exchange_rates (...);
CREATE TABLE gl_account_monthly_balances (...);
CREATE TABLE account_budget_targets (...);
CREATE TABLE account_budget_target_details (...);
CREATE TABLE account_budget_transfers (...);
CREATE TABLE period_ends (...);
CREATE TABLE period_end_exchange_rates (...);
CREATE TABLE transaction_documents (...);  -- Cloudinary attachments

-- Phase 7: Seed data
INSERT INTO account_types (...);  -- 16 tipe standar
INSERT INTO transaction_types (...);  -- System constants
INSERT INTO currencies (id, code, name, symbol, is_base_currency)
    VALUES (50, 'IDR', 'Indonesian Rupiah', 'Rp', TRUE);
```

---

## Changelog

| Versi | Tanggal    | Perubahan                                                                                                                                                                                                                                                                                               |
| :---- | :--------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1.0   | 2024-XX-XX | Initial ERD diagram                                                                                                                                                                                                                                                                                     |
| 2.0   | 2026-01-19 | Comprehensive restructuring: Added missing columns, indexes, constraints, data type references                                                                                                                                                                                                          |
| 2.1   | 2026-01-19 | Bug fixes: Added ON DELETE CASCADE, missing FK constraints, positive value checks, month range validations, sequence constraints, additional indexes, business rules summary, migration order guide                                                                                                     |
| 2.2   | 2026-01-19 | Added transaction_documents table for multi-document attachments (Cloudinary), added department_id/branch_id nullable fields to journal & expense tables, added business rules for documents                                                                                                            |
| 2.3   | 2026-01-19 | Recheck fixes: Added updated_at to transaction_numberings, timestamps to detail tables, memo to budget_details, UNIQUE constraint for numbering_details sequence, CHECK constraints for all monetary values (non-negative), CHECK for paid_amount <= total_amount, indexes for detail sequence ordering |
| 2.4   | 2026-01-19 | Full audit trail: Added created_by/host, updated_by/host, deleted_at/by/host, is_deleted to 10 main tables. Added soft delete indexes. Added 10 new business rules (BR-041 to BR-050) for soft delete & audit trail handling                                                                            |
