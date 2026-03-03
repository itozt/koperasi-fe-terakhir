# Period Management API Documentation

**Version:** 1.0.0  
**Base Path:** `/general-ledger/api/v1`

---

## Table of Contents

1. [Fiscal Year Management](#1-fiscal-year-management)
2. [Accounting Period Management](#2-accounting-period-management)
3. [Opening Balance Management](#3-opening-balance-management)
4. [Closing Balance Management](#4-closing-balance-management)
5. [Budget Control Management](#5-budget-control-management)
6. [Common Patterns](#common-patterns)

---

## Overview

The Period Management module provides comprehensive functionality for managing
fiscal years, accounting periods, opening/closing balances, and budget controls.
This module ensures proper period-based accounting and financial control.

### Key Features

- **Fiscal Year Management**: Create and manage fiscal years with open/closed
  status
- **Accounting Period Management**: Define accounting periods within fiscal
  years
- **Opening Balances**: Set initial account balances for each period
- **Closing Balances**: Auto-calculate period-end balances with transaction
  summaries
- **Budget Control**: Set and monitor budget limits per account and period

---

## Common Patterns

### Split Delete Operations

All modules support consistent delete operations:

| Method   | Route          | Description                                     |
| :------- | :------------- | :---------------------------------------------- |
| `DELETE` | `/soft/:id`    | **Soft Delete**: Marks record as deleted        |
| `DELETE` | `/hard/:id`    | **Hard Delete**: Permanently removes record     |
| `DELETE` | `/:id`         | Alias for **Hard Delete** (Backward capability) |
| `PUT`    | `/restore/:id` | **Restore**: Recovers a soft-deleted record     |

### Bulk Operations

All modules support bulk operations for efficiency:

| Method   | Route           | Description      |
| :------- | :-------------- | :--------------- |
| `POST`   | `/bulk`         | Bulk Create      |
| `PUT`    | `/bulk`         | Bulk Update      |
| `DELETE` | `/bulk/soft`    | Bulk Soft Delete |
| `DELETE` | `/bulk/hard`    | Bulk Hard Delete |
| `PUT`    | `/bulk/restore` | Bulk Restore     |

---

## 1. Fiscal Year Management

**Base Path:** `/fiscalyear`

### 1.1 Data Models

#### Entity (Database)

```go
type FiscalYear struct {
	ID        int64      `json:"id"`
	TenantID  int64      `json:"tenant_id"`
	Name      string     `json:"name"`           // e.g., "FY 2024"
	StartDate time.Time  `json:"start_date"`     // Fiscal year start
	EndDate   time.Time  `json:"end_date"`       // Fiscal year end
	Status    string     `json:"status"`         // "Open" or "Closed"
	IsCurrent bool       `json:"is_current"`     // Only ONE can be current
	CreatedAt time.Time  `json:"created_at"`
	UpdatedAt time.Time  `json:"updated_at"`
}
```

#### DTO (HTTP Layer)

```go
type FiscalYearResponse struct {
	ID        int64     `json:"id"`
	Name      string    `json:"name"`
	StartDate time.Time `json:"start_date"`
	EndDate   time.Time `json:"end_date"`
	Status    string    `json:"status"`
	IsCurrent bool      `json:"is_current"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

type CreateFiscalYearRequest struct {
	Name      string    `json:"name" binding:"required,max=50"`
	StartDate time.Time `json:"start_date" binding:"required"`
	EndDate   time.Time `json:"end_date" binding:"required"`
}

type UpdateFiscalYearRequest struct {
	Name      *string    `json:"name" binding:"omitempty,max=50"`
	StartDate *time.Time `json:"start_date"`
	EndDate   *time.Time `json:"end_date"`
	IsCurrent *bool      `json:"is_current"`
}
```

### 1.2 Endpoints Reference

| Method   | Route           | Description                |
| :------- | :-------------- | :------------------------- |
| `GET`    | `/`             | List all fiscal years      |
| `GET`    | `/:id`          | Get fiscal year by ID      |
| `GET`    | `/current`      | Get current fiscal year    |
| `POST`   | `/`             | Create new fiscal year     |
| `PUT`    | `/:id`          | Update fiscal year         |
| `DELETE` | `/soft/:id`     | Soft delete fiscal year    |
| `DELETE` | `/hard/:id`     | Hard delete fiscal year    |
| `DELETE` | `/:id`          | Hard delete fiscal year    |
| `PUT`    | `/restore/:id`  | Restore soft-deleted year  |
| `PUT`    | `/current/:id`  | Set as current fiscal year |
| `PUT`    | `/close/:id`    | Close fiscal year          |
| `PUT`    | `/reopen/:id`   | Reopen closed fiscal year  |
| `POST`   | `/bulk`         | Bulk Create                |
| `PUT`    | `/bulk`         | Bulk Update                |
| `DELETE` | `/bulk/soft`    | Bulk Soft Delete           |
| `DELETE` | `/bulk/hard`    | Bulk Hard Delete           |
| `PUT`    | `/bulk/restore` | Bulk Restore               |

---

### 1.3 List All Fiscal Years

**Endpoint:** `GET /`

**Query Parameters:**

| Parameter  | Type    | Default | Description    |
| :--------- | :------ | :------ | :------------- |
| `page`     | integer | `1`     | Page number    |
| `per_page` | integer | `10`    | Items per page |
| `search`   | string  | `""`    | Search in name |

**Response:**

```json
{
  "status": true,
  "message": "Data retrieved successfully",
  "data": {
    "data": [
      {
        "id": 1,
        "name": "FY 2024",
        "start_date": "2024-01-01T00:00:00Z",
        "end_date": "2024-12-31T00:00:00Z",
        "status": "Open",
        "is_current": true,
        "created_at": "2024-01-01T10:00:00Z",
        "updated_at": "2024-01-01T10:00:00Z"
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

### 1.4 Get Fiscal Year by ID

**Endpoint:** `GET /:id`

**Path Parameters:**

| Parameter | Type    | Required | Description    |
| :-------- | :------ | :------- | :------------- |
| `id`      | integer | Yes      | Fiscal Year ID |

**Response:** Same as List (single item)

---

### 1.5 Get Current Fiscal Year

**Endpoint:** `GET /current`

**Response:**

```json
{
  "status": true,
  "message": "Data retrieved successfully",
  "data": {
    "id": 1,
    "name": "FY 2024",
    "start_date": "2024-01-01T00:00:00Z",
    "end_date": "2024-12-31T00:00:00Z",
    "status": "Open",
    "is_current": true,
    "created_at": "2024-01-01T10:00:00Z",
    "updated_at": "2024-01-01T10:00:00Z"
  }
}
```

---

### 1.6 Create Fiscal Year

**Endpoint:** `POST /`

**Request Body:**

```json
{
  "name": "FY 2025",
  "start_date": "2025-01-01T00:00:00Z",
  "end_date": "2025-12-31T00:00:00Z"
}
```

**Field Specifications:**

| Field        | Type     | Required | Validation | Description      |
| :----------- | :------- | :------- | :--------- | :--------------- |
| `name`       | string   | Yes      | max 50     | Fiscal year name |
| `start_date` | datetime | Yes      | -          | Start date       |
| `end_date`   | datetime | Yes      | > start    | End date         |

> [!IMPORTANT] The system enforces **overlap validation**. You cannot create a
> fiscal year that overlaps with an existing fiscal year's date range.

**Success Response (201):**

```json
{
  "status": true,
  "message": "Data created successfully",
  "data": {
    "id": 2,
    "name": "FY 2025",
    "status": "Open",
    "is_current": false
  }
}
```

---

### 1.7 Update Fiscal Year

**Endpoint:** `PUT /:id`

**Request Body (Partial Update):**

```json
{
  "name": "FY 2025 (Updated)",
  "end_date": "2025-12-31T23:59:59Z"
}
```

> [!NOTE] Updating date ranges also triggers **overlap validation**.

**Success Response (200):** Same as Create Response

---

### 1.8 Set Current Fiscal Year

**Endpoint:** `PUT /current/:id`

> [!IMPORTANT] Setting a fiscal year as current automatically unsets other
> fiscal years.

**Response:**

```json
{
  "status": true,
  "message": "Current fiscal year set successfully",
  "data": null
}
```

---

### 1.9 Close Fiscal Year

**Endpoint:** `PUT /close/:id`

> [!WARNING] Closing a fiscal year prevents further transactions in associated
> periods.

**Response:**

```json
{
  "status": true,
  "message": "Fiscal year closed successfully",
  "data": null
}
```

---

### 1.10 Reopen Fiscal Year

**Endpoint:** `PUT /reopen/:id`

**Response:**

```json
{
  "status": true,
  "message": "Fiscal year reopened successfully",
  "data": null
}
```

---

## 2. Accounting Period Management

**Base Path:** `/accountingperiod`

### 2.1 Data Models

#### Entity (Database)

```go
type AccountingPeriod struct {
	ID           int64     `json:"id"`
	TenantID     int64     `json:"tenant_id"`
	FiscalYearID *int64    `json:"fiscal_year_id"`  // Optional FK to FiscalYear
	Name         string    `json:"name"`            // e.g., "January 2024"
	StartDate    time.Time `json:"start_date"`
	EndDate      time.Time `json:"end_date"`
	Description  *string   `json:"description"`
	Status       string    `json:"status"`          // "Open", "Closed", "Archived"
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}
```

#### DTO (HTTP Layer)

```go
type AccountingPeriodResponse struct {
	ID             int64     `json:"id"`
	FiscalYearID   *int64    `json:"fiscal_year_id,omitempty"`
	FiscalYearName string    `json:"fiscal_year_name,omitempty"`
	Name           string    `json:"name"`
	StartDate      time.Time `json:"start_date"`
	EndDate        time.Time `json:"end_date"`
	Description    *string   `json:"description,omitempty"`
	Status         string    `json:"status"`
	CreatedAt      time.Time `json:"created_at"`
	UpdatedAt      time.Time `json:"updated_at"`
}

type CreateAccountingPeriodRequest struct {
	FiscalYearID *int64  `json:"fiscal_year_id,omitempty"`
	Name         string  `json:"name" binding:"required"`
	StartDate    string  `json:"start_date" binding:"required"`
	EndDate      string  `json:"end_date" binding:"required"`
	Description  *string `json:"description,omitempty"`
}

type CloseAccountingPeriodRequest struct {
	CalculateClosingBalances bool `json:"calculate_closing_balances"`
}
```

### 2.2 Endpoints Reference

| Method   | Route           | Description                       |
| :------- | :-------------- | :-------------------------------- |
| `GET`    | `/`             | List all accounting periods       |
| `GET`    | `/:id`          | Get period by ID                  |
| `GET`    | `/open`         | Get currently open period         |
| `GET`    | `/date`         | Get period containing a date      |
| `GET`    | `/dropdown`     | Get periods for dropdown (simple) |
| `POST`   | `/`             | Create new period                 |
| `PUT`    | `/:id`          | Update period                     |
| `DELETE` | `/soft/:id`     | Soft delete period                |
| `DELETE` | `/hard/:id`     | Hard delete period                |
| `DELETE` | `/:id`          | Hard delete period                |
| `PUT`    | `/restore/:id`  | Restore soft-deleted period       |
| `PUT`    | `/close/:id`    | Close period                      |
| `PUT`    | `/reopen/:id`   | Reopen closed period              |
| `POST`   | `/bulk`         | Bulk Create                       |
| `PUT`    | `/bulk`         | Bulk Update                       |
| `DELETE` | `/bulk/soft`    | Bulk Soft Delete                  |
| `DELETE` | `/bulk/hard`    | Bulk Hard Delete                  |
| `PUT`    | `/bulk/restore` | Bulk Restore                      |

> [!IMPORTANT] > **Deletion Logic**: You cannot delete (soft or hard) a budget
> control if its associated `AccountingPeriod` is Closed or Archived.

---

### 2.3 List All Accounting Periods

**Endpoint:** `GET /`

**Query Parameters:**

| Parameter  | Type    | Default | Description    |
| :--------- | :------ | :------ | :------------- |
| `page`     | integer | `1`     | Page number    |
| `per_page` | integer | `10`    | Items per page |
| `search`   | string  | `""`    | Search in name |

**Response:**

```json
{
  "status": true,
  "message": "Data retrieved successfully",
  "data": {
    "data": [
      {
        "id": 1,
        "fiscal_year_id": 1,
        "fiscal_year_name": "FY 2024",
        "name": "January 2024",
        "start_date": "2024-01-01T00:00:00Z",
        "end_date": "2024-01-31T23:59:59Z",
        "description": "First month of FY 2024",
        "status": "Open",
        "created_at": "2024-01-01T10:00:00Z",
        "updated_at": "2024-01-01T10:00:00Z"
      }
    ],
    "meta": {
      "page": 1,
      "per_page": 10,
      "total": 12,
      "total_pages": 2
    }
  }
}
```

---

### 2.4 Get Open Period

**Endpoint:** `GET /open`

**Response:**

```json
{
  "status": true,
  "message": "Data retrieved successfully",
  "data": {
    "id": 7,
    "name": "July 2024",
    "start_date": "2024-07-01T00:00:00Z",
    "end_date": "2024-07-31T23:59:59Z",
    "status": "Open"
  }
}
```

---

### 2.5 Get Period by Date

**Endpoint:** `GET /date`

**Query Parameters:**

| Parameter | Type   | Required | Description               |
| :-------- | :----- | :------- | :------------------------ |
| `date`    | string | Yes      | Date (format: YYYY-MM-DD) |

**Example:**

```
GET /accountingperiod/date?date=2024-07-15
```

**Response:**

```json
{
  "status": true,
  "message": "Data retrieved successfully",
  "data": {
    "id": 7,
    "name": "July 2024",
    "start_date": "2024-07-01T00:00:00Z",
    "end_date": "2024-07-31T23:59:59Z",
    "status": "Open"
  }
}
```

---

### 2.6 Get Dropdown List

**Endpoint:** `GET /dropdown`

**Response:**

```json
{
  "status": true,
  "message": "Data retrieved successfully",
  "data": [
    {
      "id": 1,
      "name": "January 2024",
      "start_date": "2024-01-01T00:00:00Z",
      "end_date": "2024-01-31T23:59:59Z",
      "status": "Open"
    }
  ]
}
```

---

### 2.7 Create Accounting Period

**Endpoint:** `POST /`

**Request Body:**

```json
{
  "fiscal_year_id": 1,
  "name": "August 2024",
  "start_date": "2024-08-01",
  "end_date": "2024-08-31",
  "description": "Eighth month of FY 2024"
}
```

**Field Specifications:**

| Field            | Type    | Required | Validation | Description             |
| :--------------- | :------ | :------- | :--------- | :---------------------- |
| `fiscal_year_id` | integer | No       | exists     | Link to fiscal year     |
| `name`           | string  | Yes      | -          | Period name             |
| `start_date`     | string  | Yes      | date       | Start date (YYYY-MM-DD) |
| `end_date`       | string  | Yes      | date       | End date (YYYY-MM-DD)   |
| `description`    | string  | No       | max 1024   | Optional description    |

**Success Response (201):**

```json
{
  "status": true,
  "message": "Data created successfully",
  "data": {
    "id": 8,
    "name": "August 2024",
    "status": "Open"
  }
}
```

---

### 2.8 Close Accounting Period

**Endpoint:** `PUT /close/:id`

> [!IMPORTANT] Closing a period:
>
> - Changes `status` to `Closed`
> - Optionally calculates closing balances automatically
> - Prevents further transactions in the period

**Request Body:**

```json
{
  "calculate_closing_balances": true
}
```

**Response:**

```json
{
  "status": true,
  "message": "Accounting period closed successfully",
  "data": null
}
```

---

### 2.9 Reopen Accounting Period

**Endpoint:** `PUT /reopen/:id`

**Request Body:**

```json
{
  "reason": "Period needs adjustment"
}
```

**Response:**

```json
{
  "status": true,
  "message": "Accounting period reopened successfully",
  "data": null
}
```

---

## 3. Opening Balance Management

**Base Path:** `/openingbalance`

### 3.1 Data Models

#### Entity (Database)

```go
type OpeningBalance struct {
	ID                 int64           `json:"id"`
	TenantID           int64           `json:"tenant_id"`
	AccountingPeriodID int64           `json:"accounting_period_id"`
	CoaID              int64           `json:"coa_id"`
	Balance            decimal.Decimal `json:"balance"`
	Description        *string         `json:"description"`
	CreatedAt          time.Time       `json:"created_at"`
	UpdatedAt          time.Time       `json:"updated_at"`
}
```

#### DTO (HTTP Layer)

```go
type OpeningBalanceResponse struct {
	ID                   int64     `json:"id"`
	AccountingPeriodID   int64     `json:"accounting_period_id"`
	AccountingPeriodName string    `json:"accounting_period_name"`
	CoaID                int64     `json:"coa_id"`
	CoaNumber            string    `json:"coa_number"`
	CoaName              string    `json:"coa_name"`
	NormalBalance        string    `json:"normal_balance"`
	Balance              string    `json:"balance"`
	Description          *string   `json:"description,omitempty"`
	CreatedAt            time.Time `json:"created_at"`
	UpdatedAt            time.Time `json:"updated_at"`
}

type CreateOpeningBalanceRequest struct {
	AccountingPeriodID int64   `json:"accounting_period_id" binding:"required"`
	CoaID              int64   `json:"coa_id" binding:"required"`
	Balance            string  `json:"balance" binding:"required"`
	Description        *string `json:"description,omitempty"`
}

type CarryForwardRequest struct {
	FromPeriodID int64 `json:"from_period_id" binding:"required"`
	ToPeriodID   int64 `json:"to_period_id" binding:"required"`
}
```

### 3.2 Endpoints Reference

| Method   | Route                 | Description                        |
| :------- | :-------------------- | :--------------------------------- |
| `GET`    | `/`                   | List all opening balances          |
| `GET`    | `/:id`                | Get opening balance by ID          |
| `GET`    | `/period/:period_id`  | Get balances for a period          |
| `POST`   | `/`                   | Create opening balance             |
| `PUT`    | `/:id`                | Update opening balance             |
| `DELETE` | `/soft/:id`           | Soft delete opening balance        |
| `DELETE` | `/hard/:id`           | Hard delete opening balance        |
| `DELETE` | `/:id`                | Hard delete opening balance        |
| `PUT`    | `/restore/:id`        | Restore soft-deleted balance       |
| `POST`   | `/carry-forward`      | Carry forward from previous period |
| `GET`    | `/summary/:period_id` | Get balance summary                |
| `PUT`    | `/bulk`               | Bulk Update                        |
| `DELETE` | `/bulk/soft`          | Bulk Soft Delete                   |
| `DELETE` | `/bulk/hard`          | Bulk Hard Delete                   |
| `PUT`    | `/bulk/restore`       | Bulk Restore                       |

---

### 3.3 List Opening Balances

**Endpoint:** `GET /`

**Query Parameters:**

| Parameter  | Type    | Default | Description    |
| :--------- | :------ | :------ | :------------- |
| `page`     | integer | `1`     | Page number    |
| `per_page` | integer | `10`    | Items per page |

**Response:**

```json
{
  "status": true,
  "message": "Data retrieved successfully",
  "data": {
    "data": [
      {
        "id": 1,
        "accounting_period_id": 1,
        "accounting_period_name": "January 2024",
        "coa_id": 10,
        "coa_number": "1101",
        "coa_name": "Cash - IDR",
        "normal_balance": "Debit",
        "balance": "50000000.00",
        "description": "Opening cash balance",
        "created_at": "2024-01-01T10:00:00Z",
        "updated_at": "2024-01-01T10:00:00Z"
      }
    ],
    "meta": {
      "page": 1,
      "per_page": 10,
      "total": 45,
      "total_pages": 5
    }
  }
}
```

---

### 3.4 Get Opening Balances by Period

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
      "coa_number": "1101",
      "coa_name": "Cash - IDR",
      "balance": "50000000.00"
    }
  ]
}
```

---

### 3.5 Create Opening Balance

**Endpoint:** `POST /`

**Request Body:**

```json
{
  "accounting_period_id": 1,
  "coa_id": 10,
  "balance": "50000000.00",
  "description": "Opening cash balance"
}
```

**Field Specifications:**

| Field                  | Type    | Required | Validation | Description            |
| :--------------------- | :------ | :------- | :--------- | :--------------------- |
| `accounting_period_id` | integer | Yes      | exists     | Period ID              |
| `coa_id`               | integer | Yes      | exists     | Chart of Account ID    |
| `balance`              | string  | Yes      | numeric    | Opening balance amount |
| `description`          | string  | No       | max 500    | Optional description   |

**Success Response (201):**

```json
{
  "status": true,
  "message": "Data created successfully",
  "data": {
    "id": 1,
    "balance": "50000000.00"
  }
}
```

---

### 3.6 Update Opening Balance

**Endpoint:** `PUT /:id`

**Request Body:** Same as Create (Partial Update)

> [!NOTE] You cannot update an opening balance if the associated Accounting
> Period is Closed.

---

### 3.7 Delete Opening Balance

**Endpoints:**

- `DELETE /soft/:id` (Soft Delete)
- `DELETE /hard/:id` (Hard Delete)
- `DELETE /:id` (Hard Delete Alias)

> [!IMPORTANT] > **Deletion Logic**: You cannot delete (soft or hard) an opening
> balance if the associated `AccountingPeriod` is Closed or Archived.

---

### 3.8 Restore Opening Balance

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

### 3.9 Carry Forward Balances

**Endpoint:** `POST /carry-forward`

> [!IMPORTANT] Carry Forward feature:
>
> - Copies closing balances from one period as opening balances to another
> - Automatically creates opening balance records for all accounts

**Request Body:**

```json
{
  "from_period_id": 1,
  "to_period_id": 2
}
```

**Response:**

```json
{
  "status": true,
  "message": "Balances carried forward successfully",
  "data": {
    "accounts_processed": 45,
    "total_debit": "125000000.00",
    "total_credit": "125000000.00"
  }
}
```

---

### 3.10 Bulk Operations

**Endpoints:**

- `PUT /bulk` (Bulk Update)
- `DELETE /bulk/soft` (Bulk Soft Delete)
- `DELETE /bulk/hard` (Bulk Hard Delete)
- `PUT /bulk/restore` (Bulk Restore)

**Request Body (Bulk Update):**

```json
[
  {
    "id": 1,
    "data": { "balance": "15000000.00" }
  },
  {
    "id": 2,
    "data": { "balance": "2500000.00" }
  }
]
```

**Request Body (Bulk Delete/Restore):**

```json
{
  "ids": [1, 2, 3]
}
```

---

## 4. Closing Balance Management

**Base Path:** `/closingbalance`

### 4.1 Data Models

#### Entity (Database)

```go
type ClosingBalance struct {
	ID                 int64           `json:"id"`
	TenantID           int64           `json:"tenant_id"`
	AccountingPeriodID int64           `json:"accounting_period_id"`
	CoaID              int64           `json:"coa_id"`
	BalanceStart       decimal.Decimal `json:"balance_start"`   // Opening Balance
	In                 decimal.Decimal `json:"in"`              // Total Debit (or Credit for Liability/Equity)
	Out                decimal.Decimal `json:"out"`             // Total Credit (or Debit for Liability/Equity)
	BalanceEnd         decimal.Decimal `json:"balance_end"`     // Calculated End Balance
	CreatedAt          time.Time       `json:"created_at"`
	UpdatedAt          time.Time       `json:"updated_at"`
}
```

#### DTO (HTTP Layer)

```go
type ClosingBalanceResponse struct {
	ID                   int64     `json:"id"`
	AccountingPeriodID   int64     `json:"accounting_period_id"`
	AccountingPeriodName string    `json:"accounting_period_name"`
	CoaID                int64     `json:"coa_id"`
	CoaNumber            string    `json:"coa_number"`
	CoaName              string    `json:"coa_name"`
	NormalBalance        string    `json:"normal_balance"`
	Date                 time.Time `json:"date"`
	BalanceStart         string    `json:"balance_start"`
	In                   string    `json:"in"`
	Out                  string    `json:"out"`
	BalanceEnd           string    `json:"balance_end"`
	NetChange            string    `json:"net_change"`
	CreatedAt            time.Time `json:"created_at"`
	UpdatedAt            time.Time `json:"updated_at"`
}
```

### 4.2 Endpoints Reference

| Method | Route                | Description                       |
| :----- | :------------------- | :-------------------------------- |
| `GET`  | `/`                  | List all closing balances         |
| `GET`  | `/:id`               | Get closing balance by ID         |
| `GET`  | `/period/:period_id` | Get closing balances for a period |

> [!NOTE] Closing balances are typically **auto-generated** when closing an
> accounting period. However, manual adjustments may be necessary in specific
> cases.
>
> **Important:** Changes to closing balances are **strictly prohibited** if the
> associated Accounting Period is **Closed** or **Archived**.

---

### 4.3 List Closing Balances

**Endpoint:** `GET /`

**Query Parameters:**

| Parameter  | Type    | Default | Description    |
| :--------- | :------ | :------ | :------------- |
| `page`     | integer | `1`     | Page number    |
| `per_page` | integer | `10`    | Items per page |

**Response:**

```json
{
  "status": true,
  "message": "Data retrieved successfully",
  "data": {
    "data": [
      {
        "id": 1,
        "accounting_period_id": 1,
        "accounting_period_name": "January 2024",
        "coa_id": 10,
        "coa_number": "1101",
        "coa_name": "Cash - IDR",
        "normal_balance": "Debit",
        "date": "2024-01-31T00:00:00Z",
        "balance_start": "50000000.00",
        "in": "75000000.00",
        "out": "45000000.00",
        "balance_end": "80000000.00",
        "net_change": "30000000.00",
        "created_at": "2024-02-01T10:00:00Z",
        "updated_at": "2024-02-01T10:00:00Z"
      }
    ],
    "meta": {
      "page": 1,
      "per_page": 10,
      "total": 45,
      "total_pages": 5
    }
  }
}
```

---

### 4.4 Get Closing Balances by Period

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
      "coa_number": "1101",
      "coa_name": "Cash - IDR",
      "balance_start": "50000000.00",
      "in": "75000000.00",
      "out": "45000000.00",
      "balance_end": "80000000.00"
    }
  ]
}
```

---

### 4.5 Create Closing Balance

**Endpoint:** `POST /`

**Request Body:**

```json
{
  "accounting_period_id": 1,
  "coa_id": 10,
  "balance_start": "50000000.00",
  "in": "75000000.00",
  "out": "45000000.00",
  "balance_end": "80000000.00"
}
```

**Success Response (201):**

```json
{
  "status": true,
  "message": "Data created successfully",
  "data": { "id": 1, "balance_end": "80000000.00" }
}
```

---

### 4.6 Update Closing Balance

**Endpoint:** `PUT /:id`

**Request Body:**

```json
{
  "balance_end": "85000000.00"
}
```

---

### 4.7 Delete Closing Balance

**Endpoints:**

- `DELETE /soft/:id` (Soft Delete)
- `DELETE /hard/:id` (Hard Delete)
- `DELETE /:id` (Hard Delete Alias)

---

### 4.8 Restore Closing Balance

**Endpoint:** `PUT /restore/:id`

---

### 4.9 Bulk Operations

**Endpoints:**

- `POST /bulk` (Bulk Create)
- `PUT /bulk` (Bulk Update)
- `DELETE /bulk/soft` (Bulk Soft Delete)
- `DELETE /bulk/hard` (Bulk Hard Delete)
- `PUT /bulk/restore` (Bulk Restore)

**Request Body (Bulk Create):**

```json
{
  "accounting_period_id": 1,
  "balances": [
    { "coa_id": 10, "date": "2024-01-31", "balance_end": "500.00" },
    { "coa_id": 11, "date": "2024-01-31", "balance_end": "600.00" }
  ]
}
```

**Endpoint:** `GET /`

**Query Parameters:**

| Parameter  | Type    | Default | Description    |
| :--------- | :------ | :------ | :------------- |
| `page`     | integer | `1`     | Page number    |
| `per_page` | integer | `10`    | Items per page |

**Response:**

```json
{
  "status": true,
  "message": "Data retrieved successfully",
  "data": {
    "data": [
      {
        "id": 1,
        "accounting_period_id": 1,
        "accounting_period_name": "January 2024",
        "coa_id": 10,
        "coa_number": "1101",
        "coa_name": "Cash - IDR",
        "normal_balance": "Debit",
        "date": "2024-01-31T00:00:00Z",
        "balance_start": "50000000.00",
        "in": "75000000.00",
        "out": "45000000.00",
        "balance_end": "80000000.00",
        "net_change": "30000000.00",
        "created_at": "2024-02-01T10:00:00Z",
        "updated_at": "2024-02-01T10:00:00Z"
      }
    ],
    "meta": {
      "page": 1,
      "per_page": 10,
      "total": 45,
      "total_pages": 5
    }
  }
}
```

---

### 4.4 Get Closing Balances by Period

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
      "coa_number": "1101",
      "coa_name": "Cash - IDR",
      "balance_start": "50000000.00",
      "in": "75000000.00",
      "out": "45000000.00",
      "balance_end": "80000000.00"
    }
  ]
}
```

---

## 5. Budget Control Management

**Base Path:** `/budgetcontrol`

### 5.1 Data Models

#### Entity (Database)

```go
type BudgetControl struct {
	ID                 int64           `json:"id"`
	TenantID           int64           `json:"tenant_id"`
	AccountingPeriodID int64           `json:"accounting_period_id"`
	CoaID              int64           `json:"coa_id"`
	Amount             decimal.Decimal `json:"amount"`            // Budget limit
	ThresholdPercent   *int            `json:"threshold_percent"` // Warning threshold (e.g., 80%)
	Description        *string         `json:"description"`
	CreatedAt          time.Time       `json:"created_at"`
	UpdatedAt          time.Time       `json:"updated_at"`
}
```

#### DTO (HTTP Layer)

```go
type BudgetControlResponse struct {
	ID                   int64     `json:"id"`
	AccountingPeriodID   int64     `json:"accounting_period_id"`
	AccountingPeriodName string    `json:"accounting_period_name"`
	CoaID                int64     `json:"coa_id"`
	CoaNumber            string    `json:"coa_number"`
	CoaName              string    `json:"coa_name"`
	Amount               string    `json:"amount"`
	ThresholdPercent     *int      `json:"threshold_percent,omitempty"`
	ThresholdAmount      string    `json:"threshold_amount"`
	Description          *string   `json:"description,omitempty"`
	ActualAmount         string    `json:"actual_amount"`
	RemainingBudget      string    `json:"remaining_budget"`
	UsagePercent         string    `json:"usage_percent"`
	IsOverThreshold      bool      `json:"is_over_threshold"`
	IsExceeded           bool      `json:"is_exceeded"`
	CreatedAt            time.Time `json:"created_at"`
	UpdatedAt            time.Time `json:"updated_at"`
}

type CreateBudgetControlRequest struct {
	AccountingPeriodID int64   `json:"accounting_period_id" binding:"required"`
	CoaID              int64   `json:"coa_id" binding:"required"`
	Amount             string  `json:"amount" binding:"required"`
	ThresholdPercent   *int    `json:"threshold_percent,omitempty"`
	Description        *string `json:"description,omitempty"`
}

type CheckBudgetRequest struct {
	AccountingPeriodID int64  `json:"accounting_period_id" binding:"required"`
	CoaID              int64  `json:"coa_id" binding:"required"`
	Amount             string `json:"amount" binding:"required"`
}
```

### 5.2 Endpoints Reference

| Method   | Route                | Description                     |
| :------- | :------------------- | :------------------------------ |
| `GET`    | `/`                  | List all budget controls        |
| `GET`    | `/:id`               | Get budget control by ID        |
| `GET`    | `/period/:period_id` | Get budgets for a period        |
| `GET`    | `/check`             | Check budget before transaction |
| `POST`   | `/`                  | Create budget control           |
| `PUT`    | `/:id`               | Update budget control           |
| `DELETE` | `/soft/:id`          | Soft delete budget control      |
| `DELETE` | `/hard/:id`          | Hard delete budget control      |
| `DELETE` | `/:id`               | Hard delete budget control      |
| `PUT`    | `/restore/:id`       | Restore soft-deleted budget     |
| `POST`   | `/bulk`              | Bulk Create                     |
| `PUT`    | `/bulk`              | Bulk Update                     |
| `DELETE` | `/bulk/soft`         | Bulk Soft Delete                |
| `DELETE` | `/bulk/hard`         | Bulk Hard Delete                |
| `PUT`    | `/bulk/restore`      | Bulk Restore                    |

---

### 5.3 List Budget Controls

**Endpoint:** `GET /`

**Response:**

```json
{
  "status": true,
  "message": "Data retrieved successfully",
  "data": {
    "data": [
      {
        "id": 1,
        "accounting_period_id": 1,
        "accounting_period_name": "January 2024",
        "coa_id": 501,
        "coa_number": "5101",
        "coa_name": "Office Supplies Expense",
        "amount": "10000000.00",
        "threshold_percent": 80,
        "threshold_amount": "8000000.00",
        "description": "Monthly office supplies budget",
        "actual_amount": "7500000.00",
        "remaining_budget": "2500000.00",
        "usage_percent": "75.00",
        "is_over_threshold": false,
        "is_exceeded": false,
        "created_at": "2024-01-01T10:00:00Z",
        "updated_at": "2024-01-15T10:00:00Z"
      }
    ],
    "meta": {
      "page": 1,
      "per_page": 10,
      "total": 15,
      "total_pages": 2
    }
  }
}
```

---

### 5.4 Get Budget Controls by Period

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
      "coa_number": "5101",
      "coa_name": "Office Supplies Expense",
      "amount": "10000000.00",
      "actual_amount": "7500000.00",
      "remaining_budget": "2500000.00",
      "usage_percent": "75.00",
      "is_exceeded": false
    }
  ]
}
```

---

### 5.5 Create Budget Control

**Endpoint:** `POST /`

**Request Body:**

```json
{
  "accounting_period_id": 1,
  "coa_id": 501,
  "amount": "10000000.00",
  "threshold_percent": 80,
  "description": "Monthly office supplies budget"
}
```

**Field Specifications:**

| Field                  | Type    | Required | Validation  | Description                     |
| :--------------------- | :------ | :------- | :---------- | :------------------------------ |
| `accounting_period_id` | integer | Yes      | exists      | Period ID                       |
| `coa_id`               | integer | Yes      | exists      | Chart of Account ID             |
| `amount`               | string  | Yes      | numeric > 0 | Budget limit                    |
| `threshold_percent`    | integer | No       | 0-100       | Warning threshold (default: 80) |
| `description`          | string  | No       | max 500     | Optional description            |

**Success Response (201):**

```json
{
  "status": true,
  "message": "Data created successfully",
  "data": {
    "id": 1,
    "amount": "10000000.00",
    "threshold_amount": "8000000.00"
  }
}
```

---

### 5.6 Update Budget Control

**Endpoint:** `PUT /:id`

**Request Body (Partial):**

```json
{
  "amount": "12000000.00"
}
```

---

### 5.7 Delete Budget Control

**Endpoints:**

- `DELETE /soft/:id` (Soft Delete)
- `DELETE /hard/:id` (Hard Delete)
- `DELETE /:id` (Hard Delete Alias)

> [!IMPORTANT] You cannot delete a budget control if its associated
> `AccountingPeriod` is **Closed** or **Archived**.

---

### 5.8 Restore Budget Control

**Endpoint:** `PUT /restore/:id`

---

### 5.9 Check Budget Before Transaction

**Endpoint:** `GET /check`

**Query Parameters:**

| Parameter              | Type    | Required | Description         |
| :--------------------- | :------ | :------- | :------------------ |
| `accounting_period_id` | integer | Yes      | Period ID           |
| `coa_id`               | integer | Yes      | Chart of Account ID |
| `amount`               | string  | Yes      | Proposed amount     |

**Example:**

```
GET /budgetcontrol/check?accounting_period_id=1&coa_id=501&amount=1500000.00
```

**Response (Budget Available):**

```json
{
  "status": true,
  "message": "Budget check passed",
  "data": {
    "budget_amount": "10000000.00",
    "actual_amount": "7500000.00",
    "proposed_amount": "1500000.00",
    "total_after": "9000000.00",
    "remaining_budget": "1000000.00",
    "usage_percent": "90.00",
    "is_over_threshold": true,
    "is_exceeded": false,
    "alert_type": "warning",
    "message": "Budget usage will exceed threshold (90%)"
  }
}
```

**Response (Budget Exceeded):**

```json
{
  "status": false,
  "message": "Budget check failed",
  "data": {
    "budget_amount": "10000000.00",
    "actual_amount": "9500000.00",
    "proposed_amount": "1000000.00",
    "total_after": "10500000.00",
    "remaining_budget": "-500000.00",
    "usage_percent": "105.00",
    "is_exceeded": true,
    "alert_type": "error",
    "message": "Budget limit exceeded by 500000.00"
  }
}
```

---

### 5.10 Bulk Operations

**Endpoints:**

- `POST /bulk` (Bulk Create)
- `PUT /bulk` (Bulk Update)
- `DELETE /bulk/soft` (Bulk Soft Delete)
- `DELETE /bulk/hard` (Bulk Hard Delete)
- `PUT /bulk/restore` (Bulk Restore)

**Request Body (Bulk Update):**

```json
[
  {
    "id": 1,
    "data": { "amount": "15000000.00" }
  },
  {
    "id": 2,
    "data": { "amount": "20000000.00", "threshold_percent": 90 }
  }
]
```

---

**Endpoint:** `GET /`

**Response:**

```json
{
  "status": true,
  "message": "Data retrieved successfully",
  "data": {
    "data": [
      {
        "id": 1,
        "accounting_period_id": 1,
        "accounting_period_name": "January 2024",
        "coa_id": 501,
        "coa_number": "5101",
        "coa_name": "Office Supplies Expense",
        "amount": "10000000.00",
        "threshold_percent": 80,
        "threshold_amount": "8000000.00",
        "description": "Monthly office supplies budget",
        "actual_amount": "7500000.00",
        "remaining_budget": "2500000.00",
        "usage_percent": "75.00",
        "is_over_threshold": false,
        "is_exceeded": false,
        "created_at": "2024-01-01T10:00:00Z",
        "updated_at": "2024-01-15T10:00:00Z"
      }
    ],
    "meta": {
      "page": 1,
      "per_page": 10,
      "total": 15,
      "total_pages": 2
    }
  }
}
```

---

### 5.4 Get Budget Controls by Period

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
      "coa_number": "5101",
      "coa_name": "Office Supplies Expense",
      "amount": "10000000.00",
      "actual_amount": "7500000.00",
      "remaining_budget": "2500000.00",
      "usage_percent": "75.00",
      "is_exceeded": false
    }
  ]
}
```

---

### 5.5 Create Budget Control

**Endpoint:** `POST /`

**Request Body:**

```json
{
  "accounting_period_id": 1,
  "coa_id": 501,
  "amount": "10000000.00",
  "threshold_percent": 80,
  "description": "Monthly office supplies budget"
}
```

**Field Specifications:**

| Field                  | Type    | Required | Validation  | Description                     |
| :--------------------- | :------ | :------- | :---------- | :------------------------------ |
| `accounting_period_id` | integer | Yes      | exists      | Period ID                       |
| `coa_id`               | integer | Yes      | exists      | Chart of Account ID             |
| `amount`               | string  | Yes      | numeric > 0 | Budget limit                    |
| `threshold_percent`    | integer | No       | 0-100       | Warning threshold (default: 80) |
| `description`          | string  | No       | max 500     | Optional description            |

**Success Response (201):**

```json
{
  "status": true,
  "message": "Data created successfully",
  "data": {
    "id": 1,
    "amount": "10000000.00",
    "threshold_amount": "8000000.00"
  }
}
```

---

### 5.6 Check Budget Before Transaction

**Endpoint:** `GET /check`

**Query Parameters:**

| Parameter              | Type    | Required | Description         |
| :--------------------- | :------ | :------- | :------------------ |
| `accounting_period_id` | integer | Yes      | Period ID           |
| `coa_id`               | integer | Yes      | Chart of Account ID |
| `amount`               | string  | Yes      | Proposed amount     |

**Example:**

```
GET /budgetcontrol/check?accounting_period_id=1&coa_id=501&amount=1500000.00
```

**Response (Budget Available):**

```json
{
  "status": true,
  "message": "Budget check passed",
  "data": {
    "budget_amount": "10000000.00",
    "actual_amount": "7500000.00",
    "proposed_amount": "1500000.00",
    "total_after": "9000000.00",
    "remaining_budget": "1000000.00",
    "usage_percent": "90.00",
    "is_over_threshold": true,
    "is_exceeded": false,
    "alert_type": "warning",
    "message": "Budget usage will exceed threshold (90%)"
  }
}
```

**Response (Budget Exceeded):**

```json
{
  "status": false,
  "message": "Budget check failed",
  "data": {
    "budget_amount": "10000000.00",
    "actual_amount": "9500000.00",
    "proposed_amount": "1000000.00",
    "total_after": "10500000.00",
    "remaining_budget": "-500000.00",
    "usage_percent": "105.00",
    "is_exceeded": true,
    "alert_type": "error",
    "message": "Budget limit exceeded by 500000.00"
  }
}
```

---

## Common Patterns

### Error Responses

#### Validation Error (400)

```json
{
  "status": false,
  "message": "Validation failed",
  "error": "End date must be after start date"
}
```

#### Not Found (404)

```json
{
  "status": false,
  "message": "Data not found",
  "error": "Fiscal year with ID 999 does not exist"
}
```

#### Business Rule Violation (500)

```json
{
  "status": false,
  "message": "Failed to close period",
  "error": "Cannot close period with unbalanced opening balances"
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

### Period Status Values

| Status     | Description                            |
| :--------- | :------------------------------------- |
| `Open`     | Active period, transactions allowed    |
| `Closed`   | Period closed, no transactions allowed |
| `Archived` | Permanently archived (cannot reopen)   |

---

### Budget Alert Types

| Type      | Condition                  |
| :-------- | :------------------------- |
| `info`    | Usage below threshold      |
| `warning` | Usage exceeds threshold    |
| `error`   | Usage exceeds budget limit |

---

## Best Practices

### 1. Fiscal Year Setup

- Create fiscal years before creating accounting periods
- Set one fiscal year as current
- Ensure fiscal year dates don't overlap

### 2. Accounting Period Management

- Create periods within fiscal year boundaries
- Only one period should be `Open` at a time
- Always close previous period before opening next

### 3. Opening Balance Entry

- Use `Carry Forward` feature to auto-populate from previous period
- Ensure total debits equal total credits
- Verify balances match prior period closing balances

### 4. Closing Period Process

1. Verify all transactions are posted
2. Run Period Close with `calculate_closing_balances: true`
3. Review closing balance reports
4. Carry forward to next period

### 5. Budget Control

- Set budgets at the start of each period
- Use threshold warnings (e.g., 80%) to get early alerts
- Check budget before posting large transactions
- Review budget usage regularly

---

## Workflow Examples

### Month-End Close Workflow

```
1. GET /accountingperiod/open → Get current open period
2. PUT /journal/:id/post → Post all draft journals
3. PUT /accountingperiod/close/:id → Close period with balances
   {
     "calculate_closing_balances": true
   }
4. GET /closingbalance/period/:id → Review closing balances
5. POST /openingbalance/carry-forward → Carry to next period
   {
     "from_period_id": 1,
     "to_period_id": 2
   }
6. PUT /accountingperiod/reopen/:id (if needed) → Reopen for adjustments
```

### Budget Setup Workflow

```
1. POST /accountingperiod → Create new period
2. POST /budgetcontrol → Create budget for each expense account
   {
     "accounting_period_id": 1,
     "coa_id": 501,
     "amount": "10000000.00",
     "threshold_percent": 80
   }
3. GET /budgetcontrol/check → Check before posting expense
4. GET /budgetcontrol/period/:id → Monitor budget usage
```

---

**End of Documentation**
