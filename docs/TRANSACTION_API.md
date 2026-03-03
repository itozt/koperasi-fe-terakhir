# General Ledger Transaction API Documentation

**Version:** 1.0  
**Last Updated:** 2026-01-05

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Global Standards](#global-standards)
3. [Journal API](#1-journal-api)
4. [Record Expense API](#2-record-expense-api)
5. [Common Patterns](#common-patterns)

---

## Architecture Overview

This API follows Clean Architecture principles with clear separation of
concerns:

### Layer Structure

```
┌─────────────────────────────────────────────┐
│  HTTP Layer (DTOs + Validation)             │
│  internal/adapters/primary/http/dto/        │
└────────────────┬────────────────────────────┘
                 │
                 ▼ Mapper
┌─────────────────────────────────────────────┐
│  Business Logic Layer (Contracts)           │
│  internal/core/contracts/                   │
└────────────────┬────────────────────────────┘
                 │
                 ▼ Use Cases
┌─────────────────────────────────────────────┐
│  Domain Layer (Entities)                    │
│  internal/core/domain/entities/             │
└─────────────────────────────────────────────┘
```

### Transaction Module Components

- **Journal** - General journal entries with multiple debits and credits
- **Record Expense** - Simplified expense recording that auto-generates journal
  entries

---

## Global Standards

### Base URL

```
/api/v1
```

### Authentication

All endpoints require JWT Bearer token:

```
Authorization: Bearer <your_access_token>
Content-Type: application/json
```

### Tenant ID Handling

> [!IMPORTANT] > **Automatic Tenant Isolation:** The `tenant_id` is
> automatically extracted from your authentication token. Do **NOT** include it
> in request payloads.

### Data Integrity & Safety

> [!WARNING] > **Update Restriction:** Records that have been soft-deleted
> (`is_deleted = true`) **cannot be updated**. Attempting to update a deleted
> record will result in a 404 or 500 error. To modify a deleted record, you must
> first **restore** it using the restore endpoint.

### Transaction Status Workflow

Both Journal and Record Expense follow this status workflow:

```
┌──────────┐     POST      ┌──────────┐     VOID      ┌──────────┐
│  Draft   │ ────────────► │  Posted  │ ────────────► │  Voided  │
└──────────┘               └──────────┘               └──────────┘
     │                          │
     │     DELETE               │     (Creates reversal journal)
     ▼                          ▼
┌──────────┐               ┌──────────┐
│ Deleted  │               │ Reversed │
└──────────┘               └──────────┘
```

> [!NOTE]
>
> - **Draft**: Can be edited, deleted, or posted
> - **Posted**: Affects account balances, can only be voided (not
>   edited/deleted)
> - **Voided**: Creates a reversal journal entry to undo the transaction

---

## 1. Journal API

**Base Path:** `/api/v1/journal`

### Data Structures

#### Contract (Business Logic Layer)

**File:** `internal/core/contracts/journal_contracts.go`

```go
// JournalInfo is the response DTO for journal
type JournalInfo struct {
	ID                   int64               `json:"id"`
	TenantID             int64               `json:"tenant_id"`
	Code                 string              `json:"code"`
	Ref                  string              `json:"ref"`
	PostDate             time.Time           `json:"post_date"`
	Notes                string              `json:"notes"`
	Amount               *decimal.Decimal    `json:"amount"`
	TotalDebit           decimal.Decimal     `json:"total_debit"`
	TotalCredit          decimal.Decimal     `json:"total_credit"`
	IsBalanced           bool                `json:"is_balanced"`
	ApprovalStatus       bool                `json:"approval_status"`
	PostStatus           bool                `json:"post_status"`
	AccountingPeriodID   *int64              `json:"accounting_period_id"`
	AccountingPeriodName *string             `json:"accounting_period_name"`
	NumberingID          int64               `json:"numbering_id"`
	TransactionTypeID    int64               `json:"transaction_type_id"`
	TransactionTypeName  string              `json:"transaction_type_name"`
	IsReversing          bool                `json:"is_reversing"`
	ReversedJournalID    *int64              `json:"reversed_journal_id"`
	ReversedJournalCode  *string             `json:"reversed_journal_code"`
	SourceModule         *string             `json:"source_module"`
	SourceDocType        *string             `json:"source_doc_type"`
	SourceDocID          *int64              `json:"source_doc_id"`
	IdempotencyKey       *string             `json:"idempotency_key"`
	Details              []JournalDetailInfo `json:"details"`
	CreatedAt            time.Time           `json:"created_at"`
	UpdatedAt            time.Time           `json:"updated_at"`
}

// JournalDetailInfo is the response DTO for journal detail
type JournalDetailInfo struct {
	ID           int64           `json:"id"`
	CoaID        int64           `json:"coa_id"`
	CoaNumber    string          `json:"coa_number"`
	CoaName      string          `json:"coa_name"`
	Debit        decimal.Decimal `json:"debit"`
	Credit       decimal.Decimal `json:"credit"`
	DebitCurr    decimal.Decimal `json:"debit_curr"`
	CreditCurr   decimal.Decimal `json:"credit_curr"`
	CurrencyID   *int64          `json:"currency_id"`
	CurrencyCode *string         `json:"currency_code"`
	Rate         decimal.Decimal `json:"rate"`
	Description  *string         `json:"description"`
	LineNumber   int             `json:"line_number"`
}

// CreateJournalRequest is the request DTO for creating a journal
type CreateJournalRequest struct {
	TenantID          int64
	PostDate          time.Time
	Notes             string
	Ref               string
	TransactionTypeID int64
	NumberingID       int64
	Details           []CreateJournalDetailRequest
	IdempotencyKey    *string
	SourceModule      *string
	SourceDocType     *string
	SourceDocID       *int64
}

// CreateJournalDetailRequest is the request DTO for creating a journal detail
type CreateJournalDetailRequest struct {
	CoaID       int64
	Debit       decimal.Decimal
	Credit      decimal.Decimal
	DebitCurr   decimal.Decimal
	CreditCurr  decimal.Decimal
	CurrencyID  *int64
	Rate        decimal.Decimal
	Description *string
}

// UpdateJournalRequest is the request DTO for updating a journal
type UpdateJournalRequest struct {
	PostDate *time.Time
	Notes    *string
	Ref      *string
	Details  *[]CreateJournalDetailRequest
}

// JournalFilter is the filter for journal queries
type JournalFilter struct {
	StartDate         *time.Time
	EndDate           *time.Time
	TransactionTypeID *int64
	PostStatus        *bool
	SourceModule      *string
	Search            string
}
```

#### DTO (HTTP Layer)

**File:** `internal/adapters/primary/http/dto/journal_dto.go`

```go
type CreateJournalRequest struct {
	PostDate          time.Time                    `json:"post_date" binding:"required"`
	Notes             string                       `json:"notes" binding:"max=1024"`
	Ref               string                       `json:"ref" binding:"max=255"`
	TransactionTypeID int64                        `json:"transaction_type_id" binding:"required"`
	NumberingID       int64                        `json:"numbering_id" binding:"required"`
	Details           []CreateJournalDetailRequest `json:"details" binding:"required,min=2,dive"`
	IdempotencyKey    *string                      `json:"idempotency_key" binding:"omitempty,max=191"`
	SourceModule      *string                      `json:"source_module" binding:"omitempty,max=64"`
	SourceDocType     *string                      `json:"source_doc_type" binding:"omitempty,max=64"`
	SourceDocID       *int64                       `json:"source_doc_id" binding:"omitempty"`
}

type CreateJournalDetailRequest struct {
	CoaID       int64   `json:"coa_id" binding:"required"`
	Debit       string  `json:"debit" binding:"required"`
	Credit      string  `json:"credit" binding:"required"`
	DebitCurr   string  `json:"debit_curr"`
	CreditCurr  string  `json:"credit_curr"`
	CurrencyID  *int64  `json:"currency_id" binding:"omitempty"`
	Rate        string  `json:"rate"`
	Description *string `json:"description" binding:"omitempty,max=1024"`
}

type UpdateJournalRequest struct {
	PostDate *time.Time                    `json:"post_date" binding:"omitempty"`
	Notes    *string                       `json:"notes" binding:"omitempty,max=1024"`
	Ref      *string                       `json:"ref" binding:"omitempty,max=255"`
	Details  *[]CreateJournalDetailRequest `json:"details" binding:"omitempty,min=2,dive"`
}

type PostJournalRequest struct {
	Reason string `json:"reason" binding:"max=255"`
}

type VoidJournalRequest struct {
	Reason       string     `json:"reason" binding:"max=255"`
	ReversalDate *time.Time `json:"reversal_date" binding:"omitempty"`
}

type JournalFilterRequest struct {
	StartDate         *string `form:"start_date" binding:"omitempty"`
	EndDate           *string `form:"end_date" binding:"omitempty"`
	TransactionTypeID *int64  `form:"transaction_type_id" binding:"omitempty"`
	PostStatus        *bool   `form:"post_status" binding:"omitempty"`
	SourceModule      *string `form:"source_module" binding:"omitempty"`
	Search            string  `form:"search" binding:"omitempty"`
}

type JournalResponse struct {
	ID                   int64                   `json:"id"`
	Code                 string                  `json:"code"`
	Ref                  string                  `json:"ref"`
	PostDate             time.Time               `json:"post_date"`
	Notes                string                  `json:"notes"`
	Amount               *string                 `json:"amount,omitempty"`
	TotalDebit           string                  `json:"total_debit"`
	TotalCredit          string                  `json:"total_credit"`
	IsBalanced           bool                    `json:"is_balanced"`
	ApprovalStatus       bool                    `json:"approval_status"`
	PostStatus           bool                    `json:"post_status"`
	AccountingPeriodID   *int64                  `json:"accounting_period_id,omitempty"`
	AccountingPeriodName *string                 `json:"accounting_period_name,omitempty"`
	TransactionTypeID    int64                   `json:"transaction_type_id"`
	TransactionTypeName  string                  `json:"transaction_type_name"`
	IsReversing          bool                    `json:"is_reversing"`
	ReversedJournalID    *int64                  `json:"reversed_journal_id,omitempty"`
	ReversedJournalCode  *string                 `json:"reversed_journal_code,omitempty"`
	SourceModule         *string                 `json:"source_module,omitempty"`
	IdempotencyKey       *string                 `json:"idempotency_key,omitempty"`
	Details              []JournalDetailResponse `json:"details"`
	CreatedAt            time.Time               `json:"created_at"`
	UpdatedAt            time.Time               `json:"updated_at"`
}

type JournalDetailResponse struct {
	ID           int64   `json:"id"`
	CoaID        int64   `json:"coa_id"`
	CoaNumber    string  `json:"coa_number"`
	CoaName      string  `json:"coa_name"`
	Debit        string  `json:"debit"`
	Credit       string  `json:"credit"`
	DebitCurr    string  `json:"debit_curr"`
	CreditCurr   string  `json:"credit_curr"`
	CurrencyID   *int64  `json:"currency_id,omitempty"`
	CurrencyCode *string `json:"currency_code,omitempty"`
	Rate         string  `json:"rate"`
	Description  *string `json:"description,omitempty"`
	LineNumber   int     `json:"line_number"`
}
```

### Endpoints Reference

| Method   | Route               | Description                            |
| :------- | :------------------ | :------------------------------------- |
| `GET`    | `/`                 | List all journals with pagination      |
| `GET`    | `/filter`           | List journals with advanced filters    |
| `GET`    | `/:id`              | Get journal by ID                      |
| `GET`    | `/code/:code`       | Get journal by transaction code        |
| `POST`   | `/`                 | Create new journal                     |
| `PUT`    | `/:id`              | Update journal (draft only)            |
| `DELETE` | `/soft/:id`         | Soft delete journal (draft only)       |
| `DELETE` | `/:id`              | Hard delete journal (draft only)       |
| `PUT`    | `/restore/:id`      | Restore soft-deleted journal           |
| `PUT`    | `/post/:id`         | Post journal (affects balances)        |
| `PUT`    | `/void/:id`         | Void posted journal (creates reversal) |
| `GET`    | `/period/:periodId` | Get journals by accounting period      |
| `GET`    | `/csv`              | Export journals to CSV                 |

---

### 1.1 List All Journals

**Endpoint:** `GET /`

**Query Parameters:**

| Parameter  | Type    | Default | Description           |
| :--------- | :------ | :------ | :-------------------- |
| `page`     | integer | `1`     | Page number           |
| `per_page` | integer | `10`    | Items per page        |
| `search`   | string  | `""`    | Search in code, notes |

**Response:**

```json
{
  "status": true,
  "message": "Data retrieved successfully",
  "data": {
    "data": [
      {
        "id": 1,
        "code": "JV/2024/01/000001",
        "ref": "INV-001",
        "post_date": "2024-01-15T00:00:00Z",
        "notes": "Monthly expense recording",
        "total_debit": "15000000.00",
        "total_credit": "15000000.00",
        "is_balanced": true,
        "approval_status": true,
        "post_status": true,
        "accounting_period_id": 1,
        "accounting_period_name": "January 2024",
        "transaction_type_id": 1,
        "transaction_type_name": "General Journal",
        "is_reversing": false,
        "details": [],
        "created_at": "2024-01-15T10:00:00Z",
        "updated_at": "2024-01-15T10:00:00Z"
      }
    ],
    "meta": {
      "page": 1,
      "per_page": 10,
      "total": 1,
      "total_pages": 1
    }
  }
}
```

---

### 1.2 List Journals with Filter

**Endpoint:** `GET /filter`

**Query Parameters:**

| Parameter             | Type    | Description                   |
| :-------------------- | :------ | :---------------------------- |
| `page`                | integer | Page number                   |
| `per_page`            | integer | Items per page                |
| `start_date`          | string  | Filter from date (YYYY-MM-DD) |
| `end_date`            | string  | Filter to date (YYYY-MM-DD)   |
| `transaction_type_id` | integer | Filter by transaction type    |
| `post_status`         | boolean | Filter by posted status       |
| `source_module`       | string  | Filter by source module       |
| `search`              | string  | Search term                   |

**Example:**

```
GET /api/v1/journal/filter?start_date=2024-01-01&end_date=2024-01-31&post_status=true
```

**Response:** Same as List All Journals

---

### 1.3 Get Journal by ID

**Endpoint:** `GET /:id`

**Path Parameters:**

| Parameter | Type    | Required | Description |
| :-------- | :------ | :------- | :---------- |
| `id`      | integer | Yes      | Journal ID  |

**Response:**

```json
{
  "status": true,
  "message": "Data retrieved successfully",
  "data": {
    "id": 1,
    "code": "JV/2024/01/000001",
    "ref": "INV-001",
    "post_date": "2024-01-15T00:00:00Z",
    "notes": "Monthly expense recording",
    "total_debit": "15000000.00",
    "total_credit": "15000000.00",
    "is_balanced": true,
    "approval_status": true,
    "post_status": true,
    "accounting_period_id": 1,
    "accounting_period_name": "January 2024",
    "transaction_type_id": 1,
    "transaction_type_name": "General Journal",
    "is_reversing": false,
    "details": [
      {
        "id": 1,
        "coa_id": 101,
        "coa_number": "5101",
        "coa_name": "Office Supplies Expense",
        "debit": "15000000.00",
        "credit": "0.00",
        "debit_curr": "15000000.00",
        "credit_curr": "0.00",
        "currency_id": 1,
        "currency_code": "IDR",
        "rate": "1.00",
        "description": "Office supplies for January",
        "line_number": 1
      },
      {
        "id": 2,
        "coa_id": 102,
        "coa_number": "1101",
        "coa_name": "Cash - IDR",
        "debit": "0.00",
        "credit": "15000000.00",
        "debit_curr": "0.00",
        "credit_curr": "15000000.00",
        "currency_id": 1,
        "currency_code": "IDR",
        "rate": "1.00",
        "description": null,
        "line_number": 2
      }
    ],
    "created_at": "2024-01-15T10:00:00Z",
    "updated_at": "2024-01-15T10:00:00Z"
  }
}
```

---

### 1.4 Get Journal by Code

**Endpoint:** `GET /code/:code`

**Path Parameters:**

| Parameter | Type   | Required | Description              |
| :-------- | :----- | :------- | :----------------------- |
| `code`    | string | Yes      | Journal transaction code |

**Response:** Same as Get Journal by ID

---

### 1.5 Create Journal

**Endpoint:** `POST /`

**Request Body:**

```json
{
  "post_date": "2024-01-15T00:00:00Z",
  "notes": "Monthly expense recording",
  "ref": "INV-001",
  "transaction_type_id": 1,
  "numbering_id": 1,
  "idempotency_key": "unique-key-12345",
  "source_module": "EXPENSE",
  "details": [
    {
      "coa_id": 101,
      "debit": "15000000.00",
      "credit": "0.00",
      "debit_curr": "15000000.00",
      "credit_curr": "0.00",
      "currency_id": 1,
      "rate": "1.00",
      "description": "Office supplies for January"
    },
    {
      "coa_id": 102,
      "debit": "0.00",
      "credit": "15000000.00",
      "debit_curr": "0.00",
      "credit_curr": "15000000.00",
      "currency_id": 1,
      "rate": "1.00"
    }
  ]
}
```

**Field Specifications:**

| Field                 | Type     | Required | Validation  | Description                   |
| :-------------------- | :------- | :------- | :---------- | :---------------------------- |
| `post_date`           | datetime | Yes      | -           | Transaction date              |
| `notes`               | string   | No       | max 1024    | Journal notes/memo            |
| `ref`                 | string   | No       | max 255     | Reference number              |
| `transaction_type_id` | integer  | Yes      | exists      | Transaction type ID           |
| `numbering_id`        | integer  | Yes      | exists      | Auto-numbering format ID      |
| `idempotency_key`     | string   | No       | max 191     | Prevent duplicate submissions |
| `source_module`       | string   | No       | max 64      | Source module (e.g., EXPENSE) |
| `source_doc_type`     | string   | No       | max 64      | Source document type          |
| `source_doc_id`       | integer  | No       | -           | Source document ID            |
| `details`             | array    | Yes      | min 2 items | Journal line items            |

**Detail Field Specifications:**

| Field         | Type    | Required | Validation | Description                    |
| :------------ | :------ | :------- | :--------- | :----------------------------- |
| `coa_id`      | integer | Yes      | exists     | Chart of Account ID            |
| `debit`       | string  | Yes      | numeric    | Debit amount (base currency)   |
| `credit`      | string  | Yes      | numeric    | Credit amount (base currency)  |
| `debit_curr`  | string  | No       | numeric    | Debit in transaction currency  |
| `credit_curr` | string  | No       | numeric    | Credit in transaction currency |
| `currency_id` | integer | No       | exists     | Currency ID (null = base curr) |
| `rate`        | string  | No       | numeric    | Exchange rate                  |
| `description` | string  | No       | max 1024   | Line description               |

> [!IMPORTANT] Journal entries must have at least 2 detail lines and the total
> debits must equal total credits (balanced).

**Success Response (201):**

```json
{
  "status": true,
  "message": "Data created successfully",
  "data": {
    "id": 1,
    "code": "JV/2024/01/000001",
    "post_status": false,
    "...": "..."
  }
}
```

---

### 1.6 Update Journal

**Endpoint:** `PUT /:id`

> [!WARNING] Only journals with `post_status: false` (draft) can be updated.

**Request Body (Partial Update):**

```json
{
  "notes": "Updated notes",
  "details": [
    {
      "coa_id": 101,
      "debit": "20000000.00",
      "credit": "0.00"
    },
    {
      "coa_id": 102,
      "debit": "0.00",
      "credit": "20000000.00"
    }
  ]
}
```

**Success Response (200):** Same as Create Response

---

### 1.7 Soft Delete Journal

**Endpoint:** `DELETE /soft/:id`

> [!WARNING] Only journals with `post_status: false` (draft) can be deleted.

**Response:**

```json
{
  "status": true,
  "message": "Data deleted successfully",
  "data": null
}
```

---

### 1.8 Hard Delete Journal

**Endpoint:** `DELETE /:id`

**Response:** Same as Soft Delete

---

### 1.9 Restore Journal

**Endpoint:** `PUT /restore/:id`

**Response:**

```json
{
  "status": true,
  "message": "Data restored successfully",
  "data": null
}
```

---

### 1.10 Post Journal

**Endpoint:** `PUT /post/:id`

> [!IMPORTANT] Posting a journal:
>
> - Changes `post_status` to `true`
> - Affects account balances
> - Assigns to an accounting period
> - Cannot be undone (only voided)

**Request Body:**

```json
{
  "reason": "Posted for month-end closing"
}
```

**Response:**

```json
{
  "status": true,
  "message": "Journal posted successfully",
  "data": {
    "id": 1,
    "code": "JV/2024/01/000001",
    "post_status": true,
    "accounting_period_id": 1,
    "accounting_period_name": "January 2024",
    "...": "..."
  }
}
```

---

### 1.11 Void Journal

**Endpoint:** `PUT /void/:id`

> [!IMPORTANT] Voiding a posted journal:
>
> - Creates a **reversal journal** with opposite debits/credits
> - Original journal is marked as reversed
> - Both journals remain in the system for audit trail

**Request Body:**

```json
{
  "reason": "Entry was incorrect - voiding for correction",
  "reversal_date": "2024-01-16T00:00:00Z"
}
```

| Field           | Type     | Required | Description                              |
| :-------------- | :------- | :------- | :--------------------------------------- |
| `reason`        | string   | No       | Reason for voiding (max 255)             |
| `reversal_date` | datetime | No       | Date for reversal entry (default: today) |

**Response:**

```json
{
  "status": true,
  "message": "Journal voided successfully",
  "data": {
    "id": 1,
    "code": "JV/2024/01/000001",
    "is_reversing": true,
    "reversed_journal_id": 2,
    "reversed_journal_code": "JV/2024/01/000002",
    "...": "..."
  }
}
```

---

### 1.12 Get Journals by Period

**Endpoint:** `GET /period/:periodId`

**Path Parameters:**

| Parameter  | Type    | Required | Description          |
| :--------- | :------ | :------- | :------------------- |
| `periodId` | integer | Yes      | Accounting Period ID |

**Response:**

```json
{
  "status": true,
  "message": "Data retrieved successfully",
  "data": [
    {
      "id": 1,
      "code": "JV/2024/01/000001",
      "...": "..."
    }
  ]
}
```

---

### 1.13 Export to CSV

**Endpoint:** `GET /csv`

**Query Parameters:**

| Parameter         | Type    | Default      | Description                               |
| :---------------- | :------ | :----------- | :---------------------------------------- |
| `include_deleted` | boolean | `false`      | Include soft-deleted records              |
| `only_deleted`    | boolean | `false`      | Return **only** soft-deleted records      |
| `format`          | string  | `"download"` | Output format: `download` or `raw`        |
| `columns`         | string  | `""`         | Comma-separated list of columns to export |

**Response:** Returns a `.csv` file download.

---

## 2. Record Expense API

**Base Path:** `/api/v1/recordexpense`

### Data Structures

#### Contract (Business Logic Layer)

**File:** `internal/core/contracts/record_expense_contracts.go`

```go
// RecordExpenseInfo is the response DTO for record expense
type RecordExpenseInfo struct {
	ID                   int64                     `json:"id"`
	TenantID             int64                     `json:"tenant_id"`
	Code                 string                    `json:"code"`
	PostDate             time.Time                 `json:"post_date"`
	Description          string                    `json:"description"`
	TotalAmount          decimal.Decimal           `json:"total_amount"`
	AccountingPeriodID   *int64                    `json:"accounting_period_id"`
	AccountingPeriodName *string                   `json:"accounting_period_name"`
	NumberingID          int64                     `json:"numbering_id"`
	PaymentCoaID         *int64                    `json:"payment_coa_id"`
	PaymentCoaNumber     *string                   `json:"payment_coa_number"`
	PaymentCoaName       *string                   `json:"payment_coa_name"`
	Status               string                    `json:"status"`
	JournalID            *int64                    `json:"journal_id"`
	JournalCode          *string                   `json:"journal_code"`
	Details              []RecordExpenseDetailInfo `json:"details"`
	CreatedAt            time.Time                 `json:"created_at"`
	UpdatedAt            time.Time                 `json:"updated_at"`
}

// RecordExpenseDetailInfo is the response DTO for record expense detail
type RecordExpenseDetailInfo struct {
	ID          int64           `json:"id"`
	CoaID       int64           `json:"coa_id"`
	CoaNumber   string          `json:"coa_number"`
	CoaName     string          `json:"coa_name"`
	Description *string         `json:"description"`
	Amount      decimal.Decimal `json:"amount"`
	LineNumber  int             `json:"line_number"`
}

// CreateRecordExpenseRequest is the request DTO for creating a record expense
type CreateRecordExpenseRequest struct {
	TenantID     int64
	PostDate     time.Time
	Description  string
	NumberingID  int64
	PaymentCoaID *int64
	Details      []CreateRecordExpenseDetailRequest
}

// CreateRecordExpenseDetailRequest is the request DTO for creating a record expense detail
type CreateRecordExpenseDetailRequest struct {
	CoaID       int64
	Description *string
	Amount      decimal.Decimal
}

// PostRecordExpenseRequest is the request DTO for posting a record expense
type PostRecordExpenseRequest struct {
	PaymentCoaID int64
	Reason       string
}

// VoidRecordExpenseRequest is the request DTO for voiding a record expense
type VoidRecordExpenseRequest struct {
	Reason string
}
```

#### DTO (HTTP Layer)

**File:** `internal/adapters/primary/http/dto/record_expense_dto.go`

```go
type CreateRecordExpenseRequest struct {
	PostDate     time.Time                          `json:"post_date" binding:"required"`
	Description  string                             `json:"description" binding:"max=1024"`
	NumberingID  int64                              `json:"numbering_id" binding:"required"`
	PaymentCoaID *int64                             `json:"payment_coa_id" binding:"omitempty"`
	Details      []CreateRecordExpenseDetailRequest `json:"details" binding:"required,min=1,dive"`
}

type CreateRecordExpenseDetailRequest struct {
	CoaID       int64   `json:"coa_id" binding:"required"`
	Description *string `json:"description" binding:"omitempty,max=1024"`
	Amount      string  `json:"amount" binding:"required"`
}

type UpdateRecordExpenseRequest struct {
	PostDate     *time.Time                          `json:"post_date" binding:"omitempty"`
	Description  *string                             `json:"description" binding:"omitempty,max=1024"`
	PaymentCoaID *int64                              `json:"payment_coa_id" binding:"omitempty"`
	Details      *[]CreateRecordExpenseDetailRequest `json:"details" binding:"omitempty,min=1,dive"`
}

type PostRecordExpenseRequest struct {
	PaymentCoaID int64  `json:"payment_coa_id" binding:"required"`
	Reason       string `json:"reason" binding:"max=255"`
}

type VoidRecordExpenseRequest struct {
	Reason string `json:"reason" binding:"max=255"`
}

type RecordExpenseResponse struct {
	ID                   int64                         `json:"id"`
	Code                 string                        `json:"code"`
	PostDate             time.Time                     `json:"post_date"`
	Description          string                        `json:"description"`
	TotalAmount          string                        `json:"total_amount"`
	AccountingPeriodID   *int64                        `json:"accounting_period_id,omitempty"`
	AccountingPeriodName *string                       `json:"accounting_period_name,omitempty"`
	NumberingID          int64                         `json:"numbering_id"`
	PaymentCoaID         *int64                        `json:"payment_coa_id,omitempty"`
	PaymentCoaNumber     *string                       `json:"payment_coa_number,omitempty"`
	PaymentCoaName       *string                       `json:"payment_coa_name,omitempty"`
	Status               string                        `json:"status"`
	JournalID            *int64                        `json:"journal_id,omitempty"`
	JournalCode          *string                       `json:"journal_code,omitempty"`
	Details              []RecordExpenseDetailResponse `json:"details"`
	CreatedAt            time.Time                     `json:"created_at"`
	UpdatedAt            time.Time                     `json:"updated_at"`
}

type RecordExpenseDetailResponse struct {
	ID          int64   `json:"id"`
	CoaID       int64   `json:"coa_id"`
	CoaNumber   string  `json:"coa_number"`
	CoaName     string  `json:"coa_name"`
	Description *string `json:"description,omitempty"`
	Amount      string  `json:"amount"`
	LineNumber  int     `json:"line_number"`
}
```

### Endpoints Reference

| Method   | Route                | Description                        |
| :------- | :------------------- | :--------------------------------- |
| `GET`    | `/`                  | List all record expenses           |
| `GET`    | `/:id`               | Get record expense by ID           |
| `GET`    | `/code/:code`        | Get record expense by code         |
| `POST`   | `/`                  | Create new record expense          |
| `PUT`    | `/:id`               | Update record expense (draft only) |
| `DELETE` | `/soft/:id`          | Soft delete (draft only)           |
| `DELETE` | `/:id`               | Hard delete (draft only)           |
| `PUT`    | `/restore/:id`       | Restore soft-deleted record        |
| `PUT`    | `/post/:id`          | Post expense (creates journal)     |
| `PUT`    | `/void/:id`          | Void posted expense                |
| `GET`    | `/period/:period_id` | Get expenses by accounting period  |
| `GET`    | `/export/csv`        | Export to CSV                      |

---

### 2.1 List All Record Expenses

**Endpoint:** `GET /`

**Query Parameters:**

| Parameter  | Type    | Default | Description          |
| :--------- | :------ | :------ | :------------------- |
| `page`     | integer | `1`     | Page number          |
| `per_page` | integer | `10`    | Items per page       |
| `search`   | string  | `""`    | Search in code, desc |

**Response:**

```json
{
  "status": true,
  "message": "Data retrieved successfully",
  "data": {
    "data": [
      {
        "id": 1,
        "code": "EXP/2024/01/000001",
        "post_date": "2024-01-15T00:00:00Z",
        "description": "Office supplies purchase",
        "total_amount": "500000.00",
        "accounting_period_id": 1,
        "accounting_period_name": "January 2024",
        "numbering_id": 2,
        "payment_coa_id": 102,
        "payment_coa_number": "1101",
        "payment_coa_name": "Cash - IDR",
        "status": "posted",
        "journal_id": 5,
        "journal_code": "JV/2024/01/000005",
        "details": [],
        "created_at": "2024-01-15T10:00:00Z",
        "updated_at": "2024-01-15T10:00:00Z"
      }
    ],
    "meta": {
      "page": 1,
      "per_page": 10,
      "total": 1,
      "total_pages": 1
    }
  }
}
```

---

### 2.2 Get Record Expense by ID

**Endpoint:** `GET /:id`

**Path Parameters:**

| Parameter | Type    | Required | Description       |
| :-------- | :------ | :------- | :---------------- |
| `id`      | integer | Yes      | Record Expense ID |

**Response:**

```json
{
  "status": true,
  "message": "Data retrieved successfully",
  "data": {
    "id": 1,
    "code": "EXP/2024/01/000001",
    "post_date": "2024-01-15T00:00:00Z",
    "description": "Office supplies purchase",
    "total_amount": "500000.00",
    "accounting_period_id": 1,
    "accounting_period_name": "January 2024",
    "numbering_id": 2,
    "payment_coa_id": 102,
    "payment_coa_number": "1101",
    "payment_coa_name": "Cash - IDR",
    "status": "posted",
    "journal_id": 5,
    "journal_code": "JV/2024/01/000005",
    "details": [
      {
        "id": 1,
        "coa_id": 501,
        "coa_number": "5101",
        "coa_name": "Office Supplies Expense",
        "description": "Pens and paper",
        "amount": "300000.00",
        "line_number": 1
      },
      {
        "id": 2,
        "coa_id": 502,
        "coa_number": "5102",
        "coa_name": "Printing Expense",
        "description": "Printer ink",
        "amount": "200000.00",
        "line_number": 2
      }
    ],
    "created_at": "2024-01-15T10:00:00Z",
    "updated_at": "2024-01-15T10:00:00Z"
  }
}
```

---

### 2.3 Get Record Expense by Code

**Endpoint:** `GET /code/:code`

**Path Parameters:**

| Parameter | Type   | Required | Description         |
| :-------- | :----- | :------- | :------------------ |
| `code`    | string | Yes      | Record expense code |

**Response:** Same as Get by ID

---

### 2.4 Create Record Expense

**Endpoint:** `POST /`

**Request Body:**

```json
{
  "post_date": "2024-01-15T00:00:00Z",
  "description": "Office supplies purchase",
  "numbering_id": 2,
  "payment_coa_id": 102,
  "details": [
    {
      "coa_id": 501,
      "description": "Pens and paper",
      "amount": "300000.00"
    },
    {
      "coa_id": 502,
      "description": "Printer ink",
      "amount": "200000.00"
    }
  ]
}
```

**Field Specifications:**

| Field            | Type     | Required | Validation | Description                         |
| :--------------- | :------- | :------- | :--------- | :---------------------------------- |
| `post_date`      | datetime | Yes      | -          | Expense date                        |
| `description`    | string   | No       | max 1024   | Expense description                 |
| `numbering_id`   | integer  | Yes      | exists     | Auto-numbering format ID            |
| `payment_coa_id` | integer  | No       | exists     | Payment account (required for post) |
| `details`        | array    | Yes      | min 1 item | Expense line items                  |

**Detail Field Specifications:**

| Field         | Type    | Required | Validation | Description        |
| :------------ | :------ | :------- | :--------- | :----------------- |
| `coa_id`      | integer | Yes      | exists     | Expense account ID |
| `description` | string  | No       | max 1024   | Line description   |
| `amount`      | string  | Yes      | numeric    | Expense amount     |

**Success Response (201):**

```json
{
  "status": true,
  "message": "Data created successfully",
  "data": {
    "id": 1,
    "code": "EXP/2024/01/000001",
    "status": "draft",
    "journal_id": null,
    "...": "..."
  }
}
```

---

### 2.5 Update Record Expense

**Endpoint:** `PUT /:id`

> [!WARNING] Only expenses with `status: draft` can be updated.

**Request Body (Partial Update):**

```json
{
  "description": "Updated description",
  "details": [
    {
      "coa_id": 501,
      "description": "Updated line",
      "amount": "400000.00"
    }
  ]
}
```

**Success Response (200):** Same as Create Response

---

### 2.6 Soft Delete

**Endpoint:** `DELETE /soft/:id`

**Response:**

```json
{
  "status": true,
  "message": "Data deleted successfully",
  "data": null
}
```

---

### 2.7 Hard Delete

**Endpoint:** `DELETE /:id`

**Response:** Same as Soft Delete

---

### 2.8 Restore

**Endpoint:** `PUT /restore/:id`

**Response:**

```json
{
  "status": true,
  "message": "Data restored successfully",
  "data": null
}
```

---

### 2.9 Post Record Expense

**Endpoint:** `PUT /post/:id`

> [!IMPORTANT] Posting a record expense:
>
> - Changes `status` to `posted`
> - **Automatically creates a journal entry** with:
>   - Debit: Each expense account with its amount
>   - Credit: Payment account with total amount
> - Links the expense to the generated journal

**Request Body:**

```json
{
  "payment_coa_id": 102,
  "reason": "Posting monthly expense"
}
```

| Field            | Type    | Required | Description                   |
| :--------------- | :------ | :------- | :---------------------------- |
| `payment_coa_id` | integer | Yes      | Account to credit (Cash/Bank) |
| `reason`         | string  | No       | Reason for posting (max 255)  |

**Response:**

```json
{
  "status": true,
  "message": "Expense posted successfully",
  "data": {
    "id": 1,
    "code": "EXP/2024/01/000001",
    "status": "posted",
    "payment_coa_id": 102,
    "payment_coa_number": "1101",
    "payment_coa_name": "Cash - IDR",
    "journal_id": 5,
    "journal_code": "JV/2024/01/000005",
    "...": "..."
  }
}
```

---

### 2.10 Void Record Expense

**Endpoint:** `PUT /void/:id`

> [!IMPORTANT] Voiding a posted record expense:
>
> - Changes `status` to `voided`
> - Voids the associated journal entry (creates reversal)
> - Both the expense and its journal are preserved for audit

**Request Body:**

```json
{
  "reason": "Entry was incorrect"
}
```

**Response:**

```json
{
  "status": true,
  "message": "Expense voided successfully",
  "data": {
    "id": 1,
    "status": "voided",
    "...": "..."
  }
}
```

---

### 2.11 Get Expenses by Period

**Endpoint:** `GET /period/:period_id`

**Path Parameters:**

| Parameter   | Type    | Required | Description          |
| :---------- | :------ | :------- | :------------------- |
| `period_id` | integer | Yes      | Accounting Period ID |

**Response:**

```json
{
  "status": true,
  "message": "Data retrieved successfully",
  "data": [
    {
      "id": 1,
      "code": "EXP/2024/01/000001",
      "...": "..."
    }
  ]
}
```

---

### 2.12 Export to CSV

**Endpoint:** `GET /export/csv`

**Query Parameters:**

| Parameter         | Type    | Default      | Description                               |
| :---------------- | :------ | :----------- | :---------------------------------------- |
| `include_deleted` | boolean | `false`      | Include soft-deleted records              |
| `only_deleted`    | boolean | `false`      | Return **only** soft-deleted records      |
| `format`          | string  | `"download"` | Output format: `download` or `raw`        |
| `columns`         | string  | `""`         | Comma-separated list of columns to export |

**Response:** Returns a `.csv` file download.

---

## Common Patterns

### Error Responses

#### Validation Error (400)

```json
{
  "status": false,
  "message": "Validation failed",
  "error": "Details must have at least 2 items for journal"
}
```

#### Not Found (404)

```json
{
  "status": false,
  "message": "Data not found",
  "error": "Record with ID 999 does not exist"
}
```

#### Unauthorized (401)

```json
{
  "status": false,
  "message": "Unauthorized",
  "error": "Tenant ID not found"
}
```

#### Business Rule Violation (500)

```json
{
  "status": false,
  "message": "Failed to post journal",
  "error": "Cannot post unbalanced journal entry"
}
```

#### Update on Deleted Record (500/404)

```json
{
  "status": false,
  "message": "Failed to update record",
  "error": "record not found, access denied, or record is deleted"
}
```

---

### Pagination Metadata

```json
"meta": {
	"page": 2,
	"per_page": 10,
	"total": 145,
	"total_pages": 15
}
```

---

### Transaction Status Values

| Status   | Description                                  |
| :------- | :------------------------------------------- |
| `draft`  | Initial state, can be edited or deleted      |
| `posted` | Affects account balances, can only be voided |
| `voided` | Has been reversed/cancelled                  |

---

### Multi-Currency Support (Journal Only)

Journal entries support multi-currency transactions:

| Field         | Description                        |
| :------------ | :--------------------------------- |
| `debit`       | Amount in **base currency**        |
| `credit`      | Amount in **base currency**        |
| `debit_curr`  | Amount in **transaction currency** |
| `credit_curr` | Amount in **transaction currency** |
| `currency_id` | Transaction currency ID            |
| `rate`        | Exchange rate (transaction → base) |

**Example Multi-Currency Entry:**

```json
{
  "coa_id": 101,
  "debit": "15000000.00",
  "credit": "0.00",
  "debit_curr": "1000.00",
  "credit_curr": "0.00",
  "currency_id": 2,
  "rate": "15000.00"
}
```

This represents USD 1,000 converted to IDR 15,000,000 at rate 15,000.

---

### Idempotency Key

Use `idempotency_key` to prevent duplicate journal entries from retried
requests:

```json
{
  "idempotency_key": "unique-request-id-12345",
  "...": "..."
}
```

If a request with the same `idempotency_key` is received again, the system
returns the existing record instead of creating a duplicate.
