# General Ledger Master Data API Documentation

**Version:** 2.0  
**Last Updated:** 2026-01-05

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Global Standards](#global-standards)
3. [Account Type API](#1-account-type-api)
4. [COA Group API](#2-coa-group-api)
5. [Chart of Accounts API](#3-chart-of-accounts-coa-api)
6. [Journal Source API](#4-journal-source-api)
7. [Transaction Type API](#5-transaction-type-api)
8. [Currency API](#6-currency-api)
9. [Numbering API](#7-numbering-api)
10. [Common Patterns](#common-patterns)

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

### Component Responsibilities

- **Contracts** (`internal/core/contracts/`) - Define business logic interfaces
  and data structures
- **DTOs** (`internal/adapters/primary/http/dto/`) - HTTP request/response
  models with validation tags
- **Mappers** (`internal/adapters/primary/http/mappers/`) - Transform between
  HTTP DTOs and business Contracts

Each module (Account Type, COA Group, etc.) has its own contract, DTO, and
mapper files following this consistent pattern.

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

### Common Query Parameters

#### For List Endpoints (`GET /`)

| Parameter         | Type    | Default | Validation      | Description                                      |
| :---------------- | :------ | :------ | :-------------- | :----------------------------------------------- |
| `page`            | integer | `1`     | >= 1            | Current page number                              |
| `per_page`        | integer | `10`    | 1-100 or -1     | Items per page. Use `-1` for all                 |
| `search`          | string  | `""`    | max 255         | Search term (searches name, code, number fields) |
| `include_deleted` | boolean | `false` | -               | Include soft-deleted records                     |
| `only_deleted`    | boolean | `false` | -               | Return **ONLY** deleted records                  |
| `sort_by`         | string  | `"id"`  | -               | Field name to sort by                            |
| `sort_order`      | string  | `"asc"` | `asc` or `desc` | Sort direction                                   |

**Filtering Behavior:**

- `only_deleted=true` → Returns **ONLY** deleted records (overrides
  `include_deleted`)
- `include_deleted=true, only_deleted=false` → Returns **both** active and
  deleted records
- `include_deleted=false, only_deleted=false` (default) → Returns **only**
  active records

**Examples:**

```
# Get only deleted account types
GET /api/v1/accounttype?only_deleted=true

# Get all records (active + deleted)
GET /api/v1/accounttype?include_deleted=true

# Get only active records (default)
GET /api/v1/accounttype
```

#### For Dropdown Endpoints (`GET /dropdown`)

| Parameter         | Type    | Default | Description             |
| :---------------- | :------ | :------ | :---------------------- |
| `search`          | string  | `""`    | Filter by search term   |
| `include_deleted` | boolean | `false` | Include deleted items   |
| `limit`           | integer | `100`   | Maximum items to return |

---

## 1. Account Type API

**Base Path:** `/api/v1/accounttype`

### Data Structures

#### Contract (Business Logic Layer)

**File:** `internal/core/contracts/account_type_contracts.go`

```go
// AccountTypeInfo is the response DTO for Account Type
type AccountTypeInfo struct {
	ID            int64          `json:"id"`
	TenantID      int64          `json:"tenant_id"`
	Code          string         `json:"code"`
	Name          string         `json:"name"`
	NormalBalance string         `json:"normal_balance"`
	Description   *string        `json:"description"`
	CanRemove     bool           `json:"can_remove"`
	IsActive      bool           `json:"is_active"`
	IsDeleted     bool           `json:"is_deleted"`
	CreatedAt     time.Time      `json:"created_at"`
	UpdatedAt     time.Time      `json:"updated_at"`
	CoaGroups     []CoaGroupInfo `json:"coa_groups,omitempty"`
	Coas          []CoaInfo      `json:"coas,omitempty"`
}

// CreateAccountTypeRequest is the request DTO for creating Account Type
type CreateAccountTypeRequest struct {
	TenantID      int64   `json:"tenant_id"`
	Code          string  `json:"code"`
	Name          string  `json:"name"`
	NormalBalance string  `json:"normal_balance"`
	Description   *string `json:"description"`
	CanRemove     bool    `json:"can_remove"`
}

// UpdateAccountTypeRequest is the request DTO for updating Account Type
type UpdateAccountTypeRequest struct {
	Code          *string `json:"code"`
	Name          *string `json:"name"`
	NormalBalance *string `json:"normal_balance"`
	Description   *string `json:"description"`
	IsActive      *bool   `json:"is_active"`
	CanRemove     *bool   `json:"can_remove"`
}

// AccountTypeDropdown is the minimal DTO for dropdown
type AccountTypeDropdown struct {
	ID            int64  `json:"id"`
	Code          string `json:"code"`
	Name          string `json:"name"`
	NormalBalance string `json:"normal_balance"`
}

// BulkUpdateAccountTypeItem is the item for bulk update
type BulkUpdateAccountTypeItem struct {
	ID   int64                    `json:"id"`
	Data UpdateAccountTypeRequest `json:"data"`
}
```

#### DTO (HTTP Layer)

**File:** `internal/adapters/primary/http/dto/account_type_dto.go`

```go
type CreateAccountTypeRequest struct {
	Name          string  `json:"name" binding:"required,max=255"`
	Code          string  `json:"code" binding:"required,max=255"`
	NormalBalance string  `json:"normal_balance" binding:"required,oneof=Debit Credit"`
	Description   *string `json:"description"`
	CanRemove     *bool   `json:"can_remove"`
}

type UpdateAccountTypeRequest struct {
	Name          *string `json:"name" binding:"omitempty,max=255"`
	Code          *string `json:"code" binding:"omitempty,max=255"`
	NormalBalance *string `json:"normal_balance" binding:"omitempty,oneof=Debit Credit"`
	Description   *string `json:"description"`
	CanRemove     *bool   `json:"can_remove"`
}

type AccountTypeResponse struct {
	ID            int64                         `json:"id"`
	Code          string                        `json:"code"`
	Name          string                        `json:"name"`
	NormalBalance string                        `json:"normal_balance"`
	Description   *string                       `json:"description"`
	CanRemove     bool                          `json:"can_remove"`
	IsDeleted     bool                          `json:"is_deleted"`
	CreatedAt     time.Time                     `json:"created_at"`
	UpdatedAt     time.Time                     `json:"updated_at"`
	CoaGroups     []AccountTypeCoaGroupResponse `json:"coa_groups,omitempty"`
	Coas          []AccountTypeCoaResponse      `json:"coas,omitempty"`
}

type AccountTypeDropdownResponse struct {
	ID            int64  `json:"id"`
	Code          string `json:"code"`
	Name          string `json:"name"`
	NormalBalance string `json:"normal_balance"`
}
```

#### Mapper

**File:** `internal/adapters/primary/http/mappers/account_type_mapper.go`

```go
type AccountTypeMapper interface {
	ToCreateContract(req *dto.CreateAccountTypeRequest, tenantID int64) *contracts.CreateAccountTypeRequest
	ToUpdateContract(req *dto.UpdateAccountTypeRequest) *contracts.UpdateAccountTypeRequest
	ToResponse(info *contracts.AccountTypeInfo) *dto.AccountTypeResponse
	ToDropdownResponse(info *contracts.AccountTypeDropdown) *dto.AccountTypeDropdownResponse
}

// ToCreateContract - DTO → Contract (Create)
func (m *accountTypeMapper) ToCreateContract(req *dto.CreateAccountTypeRequest, tenantID int64) *contracts.CreateAccountTypeRequest {
	canRemove := true
	if req.CanRemove != nil {
		canRemove = *req.CanRemove
	}
	return &contracts.CreateAccountTypeRequest{
		TenantID:      tenantID,
		Name:          req.Name,
		Code:          req.Code,
		NormalBalance: req.NormalBalance,
		Description:   req.Description,
		CanRemove:     canRemove,
	}
}

// ToUpdateContract - DTO → Contract (Update)
func (m *accountTypeMapper) ToUpdateContract(req *dto.UpdateAccountTypeRequest) *contracts.UpdateAccountTypeRequest {
	return &contracts.UpdateAccountTypeRequest{
		Name:          req.Name,
		Code:          req.Code,
		NormalBalance: req.NormalBalance,
		Description:   req.Description,
		CanRemove:     req.CanRemove,
	}
}

// ToResponse - Contract → DTO (Response)
func (m *accountTypeMapper) ToResponse(info *contracts.AccountTypeInfo) *dto.AccountTypeResponse {
	// ... mapping logic for CoaGroups and Coas
	return &dto.AccountTypeResponse{
		ID:            info.ID,
		Code:          info.Code,
		Name:          info.Name,
		NormalBalance: info.NormalBalance,
		Description:   info.Description,
		CanRemove:     info.CanRemove,
		IsDeleted:     info.IsDeleted,
		CreatedAt:     info.CreatedAt,
		UpdatedAt:     info.UpdatedAt,
		CoaGroups:     coaGroups,
		Coas:          coas,
	}
}

// ToDropdownResponse - Contract → DTO (Dropdown)
func (m *accountTypeMapper) ToDropdownResponse(info *contracts.AccountTypeDropdown) *dto.AccountTypeDropdownResponse {
	return &dto.AccountTypeDropdownResponse{
		ID:            info.ID,
		Code:          info.Code,
		Name:          info.Name,
		NormalBalance: info.NormalBalance,
	}
}
```

### 1.1 List All Account Types

**Endpoint:** `GET /`

**Query Parameters:** See [Common Query Parameters](#common-query-parameters)

**Response:**

```json
{
  "status": true,
  "message": "Data retrieved successfully",
  "data": {
    "data": [
      {
        "id": 1,
        "code": "ASSET",
        "name": "Assets",
        "normal_balance": "Debit",
        "can_remove": true,
        "is_deleted": false,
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

### 1.2 Get Account Type by ID

**Endpoint:** `GET /:id`

**Path Parameters:** | Parameter | Type | Required | Description |
|:---|:---|:---|:---| | `id` | integer | Yes | Account Type ID |

**Query Parameters:** | Parameter | Type | Default | Description |
|:---|:---|:---|:---| | `include_deleted` | boolean | `false` | Allow fetching
deleted record |

**Response:**

```json
{
  "status": true,
  "message": "Data retrieved successfully",
  "data": {
    "id": 1,
    "code": "ASSET",
    "name": "Assets",
    "normal_balance": "Debit",
    "can_remove": true,
    "is_deleted": false,
    "created_at": "2024-01-01T10:00:00Z",
    "updated_at": "2024-01-01T10:00:00Z",
    "coa_groups": [{ "id": 1, "code": "CA", "name": "Current Assets" }],
    "coas": [
      { "id": 1, "number": "1101", "name": "Cash", "normal_balance": "Debit" }
    ]
  }
}
```

---

### 1.3 Create Account Type

**Endpoint:** `POST /`

**Request Body:**

```json
{
  "code": "EXPENSE",
  "name": "Expenses",
  "normal_balance": "Debit",
  "can_remove": true
}
```

**Field Specifications:** | Field | Type | Required | Validation | Description |
|:---|:---|:---|:---|:---| | `code` | string | Yes | max 255, unique | Unique
code identifier | | `name` | string | Yes | max 255 | Display name | |
`normal_balance` | string | Yes | enum: `Debit` or `Credit` | Account's normal
balance side | | `can_remove` | boolean | No | - | Whether user can delete this
type |

**Success Response (201):**

```json
{
  "status": true,
  "message": "Data created successfully",
  "data": {
    "id": 5,
    "code": "EXPENSE",
    "name": "Expenses",
    "normal_balance": "Debit",
    "can_remove": true,
    "is_deleted": false,
    "created_at": "2024-01-03T20:00:00Z",
    "updated_at": "2024-01-03T20:00:00Z"
  }
}
```

---

### 1.4 Update Account Type

**Endpoint:** `PUT /:id`

**Request Body (Partial Update):**

```json
{
  "name": "Fixed Assets",
  "can_remove": false
}
```

**Field Specifications:** | Field | Type | Required | Validation |
|:---|:---|:---|:---| | `code` | string | No | max 255, unique | | `name` |
string | No | max 255 | | `normal_balance` | string | No | `Debit` or `Credit` |
| `can_remove` | boolean | No | - |

**Success Response (200):** Same as Create Response

---

### 1.5 Soft Delete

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

### 1.6 Hard Delete

**Endpoint:** `DELETE /hard/:id`

**Response:** Same as Soft Delete

---

### 1.7 Restore Deleted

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

### 1.8 Get Dropdown List

**Endpoint:** `GET /dropdown`

**Query Parameters:** See
[Dropdown Parameters](#for-dropdown-endpoints-get-dropdown)

**Response:**

```json
{
  "status": true,
  "message": "Data retrieved successfully",
  "data": [
    {
      "id": 1,
      "code": "ASSET",
      "name": "Assets",
      "normal_balance": "Debit"
    }
  ]
}
```

---

### 1.9 Bulk Create

**Endpoint:** `POST /bulk`

**Request Body:**

```json
[
  {
    "code": "REVENUE",
    "name": "Revenue",
    "normal_balance": "Credit",
    "can_remove": true
  },
  {
    "code": "EQUITY",
    "name": "Equity",
    "normal_balance": "Credit",
    "can_remove": false
  }
]
```

**Success Response:**

```json
{
  "status": true,
  "message": "Bulk operation completed",
  "data": {
    "total_requested": 2,
    "total_success": 2,
    "total_failed": 0,
    "results": [
      {
        "id": 6,
        "success": true,
        "error": "",
        "data": {
          "id": 6,
          "code": "REVENUE",
          "name": "Revenue",
          "normal_balance": "Credit"
        }
      },
      {
        "id": 7,
        "success": true,
        "error": "",
        "data": {...}
      }
    ]
  }
}
```

---

### 1.10 Bulk Update

**Endpoint:** `PUT /bulk`

**Request Body:**

```json
[
  {
    "id": 1,
    "data": { "name": "Updated Assets" }
  },
  {
    "id": 2,
    "data": { "can_remove": false }
  }
]
```

**Response:** Same structure as Bulk Create

---

### 1.11 Bulk Soft Delete

**Endpoint:** `DELETE /bulk/soft`

**Request Body:**

```json
{
  "ids": [1, 2, 3]
}
```

**Response:**

```json
{
  "status": true,
  "message": "Bulk delete completed",
  "data": {
    "total_requested": 3,
    "total_success": 3,
    "total_failed": 0,
    "results": [
      { "id": 1, "success": true },
      { "id": 2, "success": true },
      { "id": 3, "success": true }
    ]
  }
}
```

---

### 1.12 Bulk Hard Delete

**Endpoint:** `DELETE /bulk/hard`

**Request/Response:** Same as Bulk Soft Delete

---

### 1.13 Bulk Restore

**Endpoint:** `PUT /bulk/restore`

**Request Body:**

```json
{
  "ids": [1, 2, 3]
}
```

**Response:** Same structure as Bulk Delete

---

### 1.14 Export to CSV

**Endpoint:** `GET /export/csv`

**Query Parameters:** | Parameter | Type | Default | Description |
|:---|:---|:---|:---| | `include_deleted` | boolean | `false` | Include deleted
records | | `format` | string | `download` | `download` or `raw` |

**Response (format=download):** Binary file download with headers:

```
Content-Type: text/csv
Content-Disposition: attachment; filename="account_types_2024-01-03.csv"
```

---

## 2. COA Group API

**Base Path:** `/api/v1/coagroup`

### Data Structures

#### Contract (Business Logic Layer)

**File:** `internal/core/contracts/coa_group_contracts.go`

```go
// CoaGroupInfo is the response DTO for COA group
type CoaGroupInfo struct {
	ID              int64     `json:"id"`
	TenantID        int64     `json:"tenant_id"`
	Code            string    `json:"code"`
	Name            string    `json:"name"`
	Calc            string    `json:"calc"`
	Description     *string   `json:"description"`
	AccountTypeID   int64     `json:"account_type_id"`
	AccountTypeName string    `json:"account_type_name"`
	NormalBalance   string    `json:"normal_balance"`
	IsDeleted       bool      `json:"is_deleted"`
	CreatedAt       time.Time `json:"created_at"`
	UpdatedAt       time.Time `json:"updated_at"`
}

// CreateCoaGroupRequest is the request DTO for creating COA group
type CreateCoaGroupRequest struct {
	TenantID      int64
	Code          string
	Name          string
	Calc          string
	Description   *string
	AccountTypeID int64
}

// UpdateCoaGroupRequest is the request DTO for updating COA group
type UpdateCoaGroupRequest struct {
	Code          *string
	Name          *string
	Calc          *string
	Description   *string
	AccountTypeID *int64
}

// CoaGroupDropdown is the minimal DTO for dropdown
type CoaGroupDropdown struct {
	ID   int64  `json:"id"`
	Code string `json:"code"`
	Name string `json:"name"`
}

// BulkUpdateCoaGroupItem represents an item for bulk update
type BulkUpdateCoaGroupItem struct {
	ID   int64                 `json:"id"`
	Data UpdateCoaGroupRequest `json:"data"`
}
```

#### DTO (HTTP Layer)

**File:** `internal/adapters/primary/http/dto/coa_group_dto.go`

```go
type CreateCoaGroupRequest struct {
	Code          string  `json:"code" binding:"required,max=255"`
	Name          string  `json:"name" binding:"required,max=255"`
	Calc          string  `json:"calc" binding:"omitempty,max=255"`
	Description   *string `json:"description" binding:"omitempty,max=255"`
	AccountTypeID int64   `json:"account_type_id" binding:"required"`
}

type UpdateCoaGroupRequest struct {
	Code          *string `json:"code" binding:"omitempty,max=255"`
	Name          *string `json:"name" binding:"omitempty,max=255"`
	Calc          *string `json:"calc" binding:"omitempty,max=255"`
	Description   *string `json:"description" binding:"omitempty,max=255"`
	AccountTypeID *int64  `json:"account_type_id" binding:"omitempty"`
}

type CoaGroupResponse struct {
	ID              int64     `json:"id"`
	Code            string    `json:"code"`
	Name            string    `json:"name"`
	Calc            string    `json:"calc"`
	Description     *string   `json:"description,omitempty"`
	AccountTypeID   int64     `json:"account_type_id"`
	AccountTypeName string    `json:"account_type_name,omitempty"`
	IsDeleted       bool      `json:"is_deleted"`
	CreatedAt       time.Time `json:"created_at"`
	UpdatedAt       time.Time `json:"updated_at"`
}

type CoaGroupDropdownResponse struct {
	ID   int64  `json:"id"`
	Code string `json:"code"`
	Name string `json:"name"`
}
```

#### Mapper

**File:** `internal/adapters/primary/http/mappers/coa_group_mapper.go`

```go
type CoaGroupMapper interface {
	ToCreateContract(req *dto.CreateCoaGroupRequest, tenantID int64) *contracts.CreateCoaGroupRequest
	ToUpdateContract(req *dto.UpdateCoaGroupRequest) *contracts.UpdateCoaGroupRequest
	ToResponse(info *contracts.CoaGroupInfo) *dto.CoaGroupResponse
	ToDropdownResponse(info *contracts.CoaGroupDropdown) *dto.CoaGroupDropdownResponse
}

// ToCreateContract - DTO → Contract (Create)
func (m *coaGroupMapper) ToCreateContract(req *dto.CreateCoaGroupRequest, tenantID int64) *contracts.CreateCoaGroupRequest {
	return &contracts.CreateCoaGroupRequest{
		TenantID:      tenantID,
		Code:          req.Code,
		Name:          req.Name,
		Calc:          req.Calc,
		Description:   req.Description,
		AccountTypeID: req.AccountTypeID,
	}
}

// ToUpdateContract - DTO → Contract (Update)
func (m *coaGroupMapper) ToUpdateContract(req *dto.UpdateCoaGroupRequest) *contracts.UpdateCoaGroupRequest {
	return &contracts.UpdateCoaGroupRequest{
		Code:          req.Code,
		Name:          req.Name,
		Calc:          req.Calc,
		Description:   req.Description,
		AccountTypeID: req.AccountTypeID,
	}
}

// ToResponse - Contract → DTO (Response)
func (m *coaGroupMapper) ToResponse(info *contracts.CoaGroupInfo) *dto.CoaGroupResponse {
	return &dto.CoaGroupResponse{
		ID:              info.ID,
		Code:            info.Code,
		Name:            info.Name,
		Calc:            info.Calc,
		Description:     info.Description,
		AccountTypeID:   info.AccountTypeID,
		AccountTypeName: info.AccountTypeName,
		IsDeleted:       info.IsDeleted,
		CreatedAt:       info.CreatedAt,
		UpdatedAt:       info.UpdatedAt,
	}
}

// ToDropdownResponse - Contract → DTO (Dropdown)
func (m *coaGroupMapper) ToDropdownResponse(info *contracts.CoaGroupDropdown) *dto.CoaGroupDropdownResponse {
	return &dto.CoaGroupDropdownResponse{
		ID:   info.ID,
		Code: info.Code,
		Name: info.Name,
	}
}
```

### Endpoints Reference

| Method   | Route           | Description         |
| :------- | :-------------- | :------------------ |
| `GET`    | `/`             | List all COA Groups |
| `GET`    | `/:id`          | Get by ID           |
| `POST`   | `/`             | Create new          |
| `PUT`    | `/:id`          | Update existing     |
| `DELETE` | `/soft/:id`     | Soft delete         |
| `DELETE` | `/hard/:id`     | Hard delete         |
| `PUT`    | `/restore/:id`  | Restore             |
| `GET`    | `/dropdown`     | Dropdown list       |
| `POST`   | `/bulk`         | Bulk create         |
| `PUT`    | `/bulk`         | Bulk update         |
| `DELETE` | `/bulk/soft`    | Bulk soft delete    |
| `DELETE` | `/bulk/hard`    | Bulk hard delete    |
| `PUT`    | `/bulk/restore` | Bulk restore        |
| `GET`    | `/export/csv`   | Export to CSV       |

---

### 2.1 List All COA Groups

**Endpoint:** `GET /`

**Query Parameters:** See [Common Query Parameters](#common-query-parameters)

**Response:**

```json
{
  "status": true,
  "message": "Data retrieved successfully",
  "data": {
    "data": [
      {
        "id": 1,
        "code": "BANK",
        "name": "Bank Accounts",
        "calc": "+",
        "description": "All bank accounts",
        "account_type_id": 1,
        "account_type_name": "Assets",
        "is_deleted": false,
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

### 2.2 Get COA Group by ID

**Endpoint:** `GET /:id`

**Path Parameters:** | Parameter | Type | Required | Description |
|:---|:---|:---|:---| | `id` | integer | Yes | COA Group ID |

**Query Parameters:** | Parameter | Type | Default | Description |
|:---|:---|:---|:---| | `include_deleted` | boolean | `false` | Allow fetching
deleted record |

**Response:**

```json
{
  "status": true,
  "message": "Data retrieved successfully",
  "data": {
    "id": 1,
    "code": "BANK",
    "name": "Bank Accounts",
    "calc": "+",
    "description": "All bank accounts",
    "account_type_id": 1,
    "account_type_name": "Assets",
    "is_deleted": false,
    "created_at": "2024-01-01T10:00:00Z",
    "updated_at": "2024-01-01T10:00:00Z"
  }
}
```

---

### 2.3 Create COA Group

**Endpoint:** `POST /`

**Request Body:**

```json
{
  "code": "BANK",
  "name": "Bank Accounts",
  "calc": "+",
  "description": "All bank accounts",
  "account_type_id": 1
}
```

**Field Specifications:** | Field | Type | Required | Validation | Description |
|:---|:---|:---|:---|:---| | `code` | string | Yes | max 255, unique | Group
code | | `name` | string | Yes | max 255 | Group name | | `calc` | string | No |
max 255 | Calculation type (usually `+` or `-`) | | `description` | string | No
| max 255 | Optional description | | `account_type_id` | integer | Yes | exists
in account_type | Parent Account Type |

**Response:**

```json
{
  "status": true,
  "message": "Data created successfully",
  "data": {
    "id": 1,
    "code": "BANK",
    "name": "Bank Accounts",
    "calc": "+",
    "description": "All bank accounts",
    "account_type_id": 1,
    "account_type_name": "Assets",
    "is_deleted": false,
    "created_at": "2024-01-03T20:00:00Z",
    "updated_at": "2024-01-03T20:00:00Z"
  }
}
```

---

### 2.4 Update COA Group

**Endpoint:** `PUT /:id`

**Request Body (Partial Update):**

```json
{
  "name": "Current Bank Accounts",
  "calc": "-"
}
```

**Field Specifications:** | Field | Type | Required | Validation |
|:---|:---|:---|:---| | `code` | string | No | max 255, unique | | `name` |
string | No | max 255 | | `calc` | string | No | max 255 | | `description` |
string | No | max 255 | | `account_type_id` | integer | No | exists in
account_type |

**Success Response (200):** Same as Create Response

---

### 2.5 Soft Delete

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

### 2.6 Hard Delete

**Endpoint:** `DELETE /hard/:id`

**Response:** Same as Soft Delete

---

### 2.7 Restore Deleted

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

### 2.8 Get Dropdown List

**Endpoint:** `GET /dropdown`

**Query Parameters:** See
[Dropdown Parameters](#for-dropdown-endpoints-get-dropdown)

**Response:**

```json
{
  "status": true,
  "message": "Data retrieved successfully",
  "data": [
    {
      "id": 1,
      "code": "BANK",
      "name": "Bank Accounts"
    }
  ]
}
```

---

### 2.9 Bulk Create

**Endpoint:** `POST /bulk`

**Request Body:**

```json
[
  {
    "code": "CASH",
    "name": "Cash Accounts",
    "calc": "+",
    "account_type_id": 1
  },
  {
    "code": "AR",
    "name": "Accounts Receivable",
    "calc": "+",
    "account_type_id": 1
  }
]
```

**Response:** Same structure as Account Type Bulk Create

---

### 2.10 Bulk Update

**Endpoint:** `PUT /bulk`

**Request Body:**

```json
[
  {
    "id": 1,
    "data": { "name": "Updated Bank Accounts" }
  },
  {
    "id": 2,
    "data": { "calc": "-" }
  }
]
```

**Response:** Same structure as Bulk Create

---

### 2.11 Bulk Soft Delete

**Endpoint:** `DELETE /bulk/soft`

**Request Body:**

```json
{
  "ids": [1, 2, 3]
}
```

**Response:** Same structure as Account Type Bulk Delete

---

### 2.12 Bulk Hard Delete

**Endpoint:** `DELETE /bulk/hard`

**Request/Response:** Same as Bulk Soft Delete

---

### 2.13 Bulk Restore

**Endpoint:** `PUT /bulk/restore`

**Request Body:**

```json
{
  "ids": [1, 2, 3]
}
```

**Response:** Same structure as Bulk Delete

---

### 2.14 Export to CSV

**Endpoint:** `GET /export/csv`

**Query Parameters:** | Parameter | Type | Default | Description |
|:---|:---|:---|:---| | `include_deleted` | boolean | `false` | Include deleted
records | | `format` | string | `download` | `download` or `raw` |

**Response (format=download):** Binary file download with headers:

```
Content-Type: text/csv
Content-Disposition: attachment; filename="coa_groups_2024-01-03.csv"
```

---

## 3. Chart of Accounts (COA) API

**Base Path:** `/api/v1/coa`

### Data Structures

#### Contract (Business Logic Layer)

**File:** `internal/core/contracts/coa_contracts.go`

```go
// CoaInfo is the response DTO for Chart of Accounts
type CoaInfo struct {
	ID                  int64     `json:"id"`
	TenantID            int64     `json:"tenant_id"`
	Number              string    `json:"number"`
	Name                string    `json:"name"`
	NormalBalance       string    `json:"normal_balance"`
	Description         *string   `json:"description"`
	CoaGroupID          int64     `json:"coa_group_id"`
	CoaGroupName        string    `json:"coa_group_name"`
	AccountTypeID       int64     `json:"account_type_id"`
	AccountTypeName     string    `json:"account_type_name"`
	TransactionTypeID   *int64    `json:"transaction_type_id"`
	TransactionTypeName *string   `json:"transaction_type_name"`
	CurrencyID          *int64    `json:"currency_id"`
	CurrencyCode        *string   `json:"currency_code"`
	IsCashEquivalent    bool      `json:"is_cash_equivalent"`
	IsBankAccount       bool      `json:"is_bank_account"`
	IsActive            bool      `json:"is_active"`
	IsDeleted           bool      `json:"is_deleted"`
	CreatedAt           time.Time `json:"created_at"`
	UpdatedAt           time.Time `json:"updated_at"`
}

// CreateCoaRequest is the request DTO for creating COA
type CreateCoaRequest struct {
	TenantID          int64
	Number            string
	Name              string
	NormalBalance     string
	Description       *string
	CoaGroupID        int64
	AccountTypeID     int64
	TransactionTypeID *int64
	CurrencyID        *int64
	IsCashEquivalent  bool
	IsBankAccount     bool
}

// UpdateCoaRequest is the request DTO for updating COA
type UpdateCoaRequest struct {
	Number            *string
	Name              *string
	NormalBalance     *string
	Description       *string
	CoaGroupID        *int64
	AccountTypeID     *int64
	TransactionTypeID *int64
	CurrencyID        *int64
	IsCashEquivalent  *bool
	IsBankAccount     *bool
	IsActive          *bool
}
```

#### DTO (HTTP Layer)

**File:** `internal/adapters/primary/http/dto/coa_dto.go`

```go
type CreateCoaRequest struct {
	Number            string  `json:"number" binding:"required,max=64"`
	Name              string  `json:"name" binding:"required,max=255"`
	NormalBalance     string  `json:"normal_balance" binding:"required,oneof=Debit Credit"`
	Description       *string `json:"description" binding:"omitempty,max=1024"`
	CoaGroupID        int64   `json:"coa_group_id" binding:"required"`
	AccountTypeID     int64   `json:"account_type_id" binding:"required"`
	TransactionTypeID *int64  `json:"transaction_type_id" binding:"omitempty"`
	CurrencyID        *int64  `json:"currency_id" binding:"omitempty"`
	IsCashEquivalent  bool    `json:"is_cash_equivalent"`
	IsBankAccount     bool    `json:"is_bank_account"`
}

type UpdateCoaRequest struct {
	Number            *string `json:"number" binding:"omitempty,max=64"`
	Name              *string `json:"name" binding:"omitempty,max=255"`
	NormalBalance     *string `json:"normal_balance" binding:"omitempty,oneof=Debit Credit"`
	Description       *string `json:"description" binding:"omitempty,max=1024"`
	CoaGroupID        *int64  `json:"coa_group_id" binding:"omitempty"`
	AccountTypeID     *int64  `json:"account_type_id" binding:"omitempty"`
	TransactionTypeID *int64  `json:"transaction_type_id" binding:"omitempty"`
	CurrencyID        *int64  `json:"currency_id" binding:"omitempty"`
	IsCashEquivalent  *bool   `json:"is_cash_equivalent"`
	IsBankAccount     *bool   `json:"is_bank_account"`
	IsActive          *bool   `json:"is_active"`
}
```

### Endpoints Reference

| Method   | Route           | Description      |
| :------- | :-------------- | :--------------- |
| `GET`    | `/`             | List all COAs    |
| `GET`    | `/:id`          | Get by ID        |
| `POST`   | `/`             | Create new       |
| `PUT`    | `/:id`          | Update existing  |
| `DELETE` | `/soft/:id`     | Soft delete      |
| `DELETE` | `/hard/:id`     | Hard delete      |
| `PUT`    | `/restore/:id`  | Restore          |
| `GET`    | `/dropdown`     | Dropdown list    |
| `POST`   | `/bulk`         | Bulk create      |
| `PUT`    | `/bulk`         | Bulk update      |
| `DELETE` | `/bulk/soft`    | Bulk soft delete |
| `DELETE` | `/bulk/hard`    | Bulk hard delete |
| `PUT`    | `/bulk/restore` | Bulk restore     |
| `GET`    | `/export/csv`   | Export to CSV    |

---

### 3.1 List All COAs

**Endpoint:** `GET /`

**Query Parameters:** See [Common Query Parameters](#common-query-parameters)

**Response:**

```json
{
  "status": true,
  "message": "Data retrieved successfully",
  "data": {
    "data": [
      {
        "id": 1,
        "number": "1101",
        "name": "BCA - IDR Main Account",
        "normal_balance": "Debit",
        "description": "Primary operating account",
        "coa_group_id": 1,
        "coa_group_name": "Bank Accounts",
        "account_type_id": 1,
        "account_type_name": "Assets",
        "transaction_type_id": null,
        "transaction_type_name": null,
        "currency_id": 1,
        "currency_code": "IDR",
        "is_cash_equivalent": true,
        "is_bank_account": true,
        "is_active": true,
        "is_deleted": false,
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

### 3.2 Get COA by ID

**Endpoint:** `GET /:id`

**Path Parameters:** | Parameter | Type | Required | Description |
|:---|:---|:---|:---| | `id` | integer | Yes | COA ID |

**Query Parameters:** | Parameter | Type | Default | Description |
|:---|:---|:---|:---| | `include_deleted` | boolean | `false` | Allow fetching
deleted record |

**Response:**

```json
{
  "status": true,
  "message": "Data retrieved successfully",
  "data": {
    "id": 1,
    "number": "1101",
    "name": "BCA - IDR Main Account",
    "normal_balance": "Debit",
    "description": "Primary operating account",
    "coa_group_id": 1,
    "coa_group_name": "Bank Accounts",
    "coa_group": {
      "id": 1,
      "code": "BANK",
      "name": "Bank Accounts"
    },
    "account_type_id": 1,
    "account_type_name": "Assets",
    "account_type": {
      "id": 1,
      "code": "ASSET",
      "name": "Assets"
    },
    "transaction_type_id": null,
    "currency_id": 1,
    "currency_code": "IDR",
    "currency": {
      "id": 1,
      "code": "IDR",
      "name": "Indonesian Rupiah",
      "symbol": "Rp"
    },
    "is_cash_equivalent": true,
    "is_bank_account": true,
    "is_active": true,
    "is_deleted": false,
    "created_at": "2024-01-01T10:00:00Z",
    "updated_at": "2024-01-01T10:00:00Z"
  }
}
```

> [!NOTE] When fetching by ID, the response includes complete nested objects
> (`coa_group`, `account_type`, `currency`, `transaction_type`) in addition to
> the flat field names for backward compatibility.

---

### 3.3 Create COA

**Endpoint:** `POST /`

**Request Body:**

```json
{
  "number": "1101",
  "name": "BCA - IDR Main Account",
  "normal_balance": "Debit",
  "description": "Primary operating account",
  "coa_group_id": 1,
  "account_type_id": 1,
  "transaction_type_id": null,
  "currency_id": 1,
  "is_cash_equivalent": true,
  "is_bank_account": true
}
```

**Field Specifications:** | Field | Type | Required | Validation | Description |
|:---|:---|:---|:---|:---| | `number` | string | Yes | max 64, unique | Account
number/code | | `name` | string | Yes | max 255 | Account name | |
`normal_balance` | string | Yes | `Debit` or `Credit` | Normal balance side | |
`description` | string | No | max 1024 | Description | | `coa_group_id` |
integer | Yes | exists | COA Group ID | | `account_type_id` | integer | Yes |
exists | Account Type ID | | `transaction_type_id` | integer | No | exists |
Optional Transaction Type | | `currency_id` | integer | No | exists | Optional
Currency (null = multi-currency) | | `is_cash_equivalent` | boolean | No | - |
Used in Cash Flow reports | | `is_bank_account` | boolean | No | - | Identifies
bank accounts |

**Response:**

```json
{
  "status": true,
  "message": "Data created successfully",
  "data": {
    "id": 1,
    "number": "1101",
    "name": "BCA - IDR Main Account",
    "normal_balance": "Debit",
    "description": "Primary operating account",
    "coa_group_id": 1,
    "coa_group_name": "Bank Accounts",
    "account_type_id": 1,
    "account_type_name": "Assets",
    "transaction_type_id": null,
    "transaction_type_name": null,
    "currency_id": 1,
    "currency_code": "IDR",
    "is_cash_equivalent": true,
    "is_bank_account": true,
    "is_active": true,
    "is_deleted": false,
    "created_at": "2024-01-03T20:00:00Z",
    "updated_at": "2024-01-03T20:00:00Z"
  }
}
```

---

### 3.4 Update COA

**Endpoint:** `PUT /:id`

**Request Body (Partial Update):**

```json
{
  "name": "BCA - IDR Main Account (Updated)",
  "is_active": false
}
```

**Field Specifications:** | Field | Type | Required | Validation |
|:---|:---|:---|:---| | `number` | string | No | max 64, unique | | `name` |
string | No | max 255 | | `normal_balance` | string | No | `Debit` or `Credit` |
| `description` | string | No | max 1024 | | `coa_group_id` | integer | No |
exists | | `account_type_id` | integer | No | exists | | `transaction_type_id` |
integer | No | exists | | `currency_id` | integer | No | exists | |
`is_cash_equivalent` | boolean | No | - | | `is_bank_account` | boolean | No | -
| | `is_active` | boolean | No | - |

**Success Response (200):** Same as Create Response

---

### 3.5 Soft Delete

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

### 3.6 Hard Delete

**Endpoint:** `DELETE /hard/:id`

**Response:** Same as Soft Delete

---

### 3.7 Restore Deleted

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

### 3.8 Get Dropdown List

**Endpoint:** `GET /dropdown`

**Query Parameters:** See
[Dropdown Parameters](#for-dropdown-endpoints-get-dropdown)

**Response:**

```json
{
  "status": true,
  "message": "Data retrieved successfully",
  "data": [
    {
      "id": 1,
      "number": "1101",
      "name": "BCA - IDR Main Account",
      "normal_balance": "Debit"
    }
  ]
}
```

---

### 3.9 Bulk Create

**Endpoint:** `POST /bulk`

**Request Body:**

```json
[
  {
    "number": "1102",
    "name": "Mandiri - IDR",
    "normal_balance": "Debit",
    "coa_group_id": 1,
    "account_type_id": 1,
    "is_bank_account": true
  },
  {
    "number": "1103",
    "name": "BNI - IDR",
    "normal_balance": "Debit",
    "coa_group_id": 1,
    "account_type_id": 1,
    "is_bank_account": true
  }
]
```

**Response:** Same structure as Account Type Bulk Create

---

### 3.10 Bulk Update

**Endpoint:** `PUT /bulk`

**Request Body:**

```json
[
  {
    "id": 1,
    "data": { "name": "Updated Account Name" }
  },
  {
    "id": 2,
    "data": { "is_active": false }
  }
]
```

**Response:** Same structure as Bulk Create

---

### 3.11 Bulk Soft Delete

**Endpoint:** `DELETE /bulk/soft`

**Request Body:**

```json
{
  "ids": [1, 2, 3]
}
```

**Response:** Same structure as Account Type Bulk Delete

---

### 3.12 Bulk Hard Delete

**Endpoint:** `DELETE /bulk/hard`

**Request/Response:** Same as Bulk Soft Delete

---

### 3.13 Bulk Restore

**Endpoint:** `PUT /bulk/restore`

**Request Body:**

```json
{
  "ids": [1, 2, 3]
}
```

**Response:** Same structure as Bulk Delete

---

### 3.14 Export to CSV

**Endpoint:** `GET /export/csv`

**Query Parameters:** | Parameter | Type | Default | Description |
|:---|:---|:---|:---| | `include_deleted` | boolean | `false` | Include deleted
records | | `format` | string | `download` | `download` or `raw` |

**Response (format=download):** Binary file download with headers:

```
Content-Type: text/csv
Content-Disposition: attachment; filename="coas_2024-01-03.csv"
```

---

## 4. Journal Source API

**Base Path:** `/api/v1/journalsource`

### Data Structures

#### Contract (Business Logic Layer)

**File:** `internal/core/contracts/journal_source_contracts.go`

```go
// JournalSourceInfo is the response DTO for journal source
type JournalSourceInfo struct {
	ID          int64     `json:"id"`
	TenantID    int64     `json:"tenant_id"`
	Module      string    `json:"module"`
	Description string    `json:"description"`
	IsDeleted   bool      `json:"is_deleted"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
}

// CreateJournalSourceRequest is the request DTO for creating journal source
type CreateJournalSourceRequest struct {
	TenantID    int64
	Module      string
	Description string
}

// UpdateJournalSourceRequest is the request DTO for updating journal source
type UpdateJournalSourceRequest struct {
	Module      *string
	Description *string
}
```

#### DTO (HTTP Layer)

**File:** `internal/adapters/primary/http/dto/journal_source_dto.go`

```go
type CreateJournalSourceRequest struct {
	Module      string `json:"module" binding:"required,max=255"`
	Description string `json:"description" binding:"required,max=255"`
}

type UpdateJournalSourceRequest struct {
	Module      *string `json:"module" binding:"omitempty,max=255"`
	Description *string `json:"description" binding:"omitempty,max=255"`
}

type JournalSourceResponse struct {
	ID          int64     `json:"id"`
	Module      string    `json:"module"`
	Description string    `json:"description"`
	IsDeleted   bool      `json:"is_deleted"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
}
```

### Endpoints Reference

| Method   | Route           | Description              |
| :------- | :-------------- | :----------------------- |
| `GET`    | `/`             | List all Journal Sources |
| `GET`    | `/:id`          | Get by ID                |
| `POST`   | `/`             | Create new               |
| `PUT`    | `/:id`          | Update existing          |
| `DELETE` | `/soft/:id`     | Soft delete              |
| `DELETE` | `/hard/:id`     | Hard delete              |
| `PUT`    | `/restore/:id`  | Restore                  |
| `GET`    | `/dropdown`     | Dropdown list            |
| `POST`   | `/bulk`         | Bulk create              |
| `PUT`    | `/bulk`         | Bulk update              |
| `DELETE` | `/bulk/soft`    | Bulk soft delete         |
| `DELETE` | `/bulk/hard`    | Bulk hard delete         |
| `PUT`    | `/bulk/restore` | Bulk restore             |
| `GET`    | `/export/csv`   | Export to CSV            |

---

### 4.1 List All Journal Sources

**Endpoint:** `GET /`

**Query Parameters:** See [Common Query Parameters](#common-query-parameters)

**Response:**

```json
{
  "status": true,
  "message": "Data retrieved successfully",
  "data": {
    "data": [
      {
        "id": 1,
        "module": "SALES",
        "description": "Sales and Invoicing Module",
        "is_deleted": false,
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

### 4.2 Get Journal Source by ID

**Endpoint:** `GET /:id`

**Path Parameters:** | Parameter | Type | Required | Description |
|:---|:---|:---|:---| | `id` | integer | Yes | Journal Source ID |

**Query Parameters:** | Parameter | Type | Default | Description |
|:---|:---|:---|:---| | `include_deleted` | boolean | `false` | Allow fetching
deleted record |

**Response:**

```json
{
  "status": true,
  "message": "Data retrieved successfully",
  "data": {
    "id": 1,
    "module": "SALES",
    "description": "Sales and Invoicing Module",
    "is_deleted": false,
    "created_at": "2024-01-01T10:00:00Z",
    "updated_at": "2024-01-01T10:00:00Z"
  }
}
```

---

### 4.3 Create Journal Source

**Endpoint:** `POST /`

**Request Body:**

```json
{
  "module": "SALES",
  "description": "Sales and Invoicing Module"
}
```

**Field Specifications:** | Field | Type | Required | Validation |
|:---|:---|:---|:---| | `module` | string | Yes | max 255, unique | |
`description` | string | Yes | max 255 |

**Response:**

```json
{
  "status": true,
  "message": "Data created successfully",
  "data": {
    "id": 1,
    "module": "SALES",
    "description": "Sales and Invoicing Module",
    "is_deleted": false,
    "created_at": "2024-01-03T20:00:00Z",
    "updated_at": "2024-01-03T20:00:00Z"
  }
}
```

---

### 4.4 Update Journal Source

**Endpoint:** `PUT /:id`

**Request Body (Partial Update):**

```json
{
  "description": "Updated Sales Module"
}
```

**Field Specifications:** | Field | Type | Required | Validation |
|:---|:---|:---|:---| | `module` | string | No | max 255, unique | |
`description` | string | No | max 255 |

**Success Response (200):** Same as Create Response

---

### 4.5 Soft Delete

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

### 4.6 Hard Delete

**Endpoint:** `DELETE /hard/:id`

**Response:** Same as Soft Delete

---

### 4.7 Restore Deleted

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

### 4.8 Get Dropdown List

**Endpoint:** `GET /dropdown`

**Query Parameters:** See
[Dropdown Parameters](#for-dropdown-endpoints-get-dropdown)

**Response:**

```json
{
  "status": true,
  "message": "Data retrieved successfully",
  "data": [
    {
      "id": 1,
      "module": "SALES"
    }
  ]
}
```

---

### 4.9 Bulk Create

**Endpoint:** `POST /bulk`

**Request Body:**

```json
[
  {
    "module": "PURCHASE",
    "description": "Purchase and Procurement Module"
  },
  {
    "module": "INVENTORY",
    "description": "Inventory Management Module"
  }
]
```

**Response:** Same structure as Account Type Bulk Create

---

### 4.10 Bulk Update

**Endpoint:** `PUT /bulk`

**Request Body:**

```json
[
  {
    "id": 1,
    "data": { "description": "Updated Description" }
  }
]
```

**Response:** Same structure as Bulk Create

---

### 4.11 Bulk Soft Delete

**Endpoint:** `DELETE /bulk/soft`

**Request Body:**

```json
{
  "ids": [1, 2, 3]
}
```

**Response:** Same structure as Account Type Bulk Delete

---

### 4.12 Bulk Hard Delete

**Endpoint:** `DELETE /bulk/hard`

**Request/Response:** Same as Bulk Soft Delete

---

### 4.13 Bulk Restore

**Endpoint:** `PUT /bulk/restore`

**Request Body:**

```json
{
  "ids": [1, 2, 3]
}
```

**Response:** Same structure as Bulk Delete

---

### 4.14 Export to CSV

**Endpoint:** `GET /export/csv`

**Query Parameters:** | Parameter | Type | Default | Description |
|:---|:---|:---|:---| | `include_deleted` | boolean | `false` | Include deleted
records | | `format` | string | `download` | `download` or `raw` |

**Response (format=download):** Binary file download with headers:

```
Content-Type: text/csv
Content-Disposition: attachment; filename="journal_sources_2024-01-03.csv"
```

---

## 5. Transaction Type API

**Base Path:** `/api/v1/transactiontype`

### Data Structures

#### Contract (Business Logic Layer)

**File:** `internal/core/contracts/transaction_type_contracts.go`

```go
// TransactionTypeInfo is the response DTO for transaction type
type TransactionTypeInfo struct {
	ID                int64     `json:"id"`
	TenantID          int64     `json:"tenant_id"`
	Name              string    `json:"name"`
	JournalSourceID   *int64    `json:"journal_source_id"`
	JournalSourceName *string   `json:"journal_source_name"`
	IsDeleted         bool      `json:"is_deleted"`
	CreatedAt         time.Time `json:"created_at"`
	UpdatedAt         time.Time `json:"updated_at"`
}

// CreateTransactionTypeRequest is the request DTO for creating transaction type
type CreateTransactionTypeRequest struct {
	TenantID        int64
	Name            string
	JournalSourceID *int64
}

// UpdateTransactionTypeRequest is the request DTO for updating transaction type
type UpdateTransactionTypeRequest struct {
	Name            *string
	JournalSourceID *int64
}
```

#### DTO (HTTP Layer)

**File:** `internal/adapters/primary/http/dto/transaction_type_dto.go`

```go
type CreateTransactionTypeRequest struct {
	Name            string `json:"name" binding:"required,max=255"`
	JournalSourceID *int64 `json:"journal_source_id" binding:"omitempty"`
}

type UpdateTransactionTypeRequest struct {
	Name            *string `json:"name" binding:"omitempty,max=255"`
	JournalSourceID *int64  `json:"journal_source_id" binding:"omitempty"`
}

type TransactionTypeResponse struct {
	ID                int64     `json:"id"`
	Name              string    `json:"name"`
	JournalSourceID   *int64    `json:"journal_source_id,omitempty"`
	JournalSourceName *string   `json:"journal_source_name,omitempty"`
	IsDeleted         bool      `json:"is_deleted"`
	CreatedAt         time.Time `json:"created_at"`
	UpdatedAt         time.Time `json:"updated_at"`
}
```

### Endpoints Reference

| Method   | Route           | Description                |
| :------- | :-------------- | :------------------------- |
| `GET`    | `/`             | List all Transaction Types |
| `GET`    | `/:id`          | Get by ID                  |
| `POST`   | `/`             | Create new                 |
| `PUT`    | `/:id`          | Update existing            |
| `DELETE` | `/soft/:id`     | Soft delete                |
| `DELETE` | `/hard/:id`     | Hard delete                |
| `PUT`    | `/restore/:id`  | Restore                    |
| `GET`    | `/dropdown`     | Dropdown list              |
| `POST`   | `/bulk`         | Bulk create                |
| `PUT`    | `/bulk`         | Bulk update                |
| `DELETE` | `/bulk/soft`    | Bulk soft delete           |
| `DELETE` | `/bulk/hard`    | Bulk hard delete           |
| `PUT`    | `/bulk/restore` | Bulk restore               |
| `GET`    | `/export/csv`   | Export to CSV              |

---

### 5.1 List All Transaction Types

**Endpoint:** `GET /`

**Query Parameters:** See [Common Query Parameters](#common-query-parameters)

**Response:**

```json
{
  "status": true,
  "message": "Data retrieved successfully",
  "data": {
    "data": [
      {
        "id": 1,
        "name": "Sales Invoice",
        "journal_source_id": 1,
        "journal_source_name": "SALES",
        "is_deleted": false,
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

### 5.2 Get Transaction Type by ID

**Endpoint:** `GET /:id`

**Path Parameters:** | Parameter | Type | Required | Description |
|:---|:---|:---|:---| | `id` | integer | Yes | Transaction Type ID |

**Query Parameters:** | Parameter | Type | Default | Description |
|:---|:---|:---|:---| | `include_deleted` | boolean | `false` | Allow fetching
deleted record |

**Response:**

```json
{
  "status": true,
  "message": "Data retrieved successfully",
  "data": {
    "id": 1,
    "name": "Sales Invoice",
    "journal_source_id": 1,
    "journal_source_name": "SALES",
    "is_deleted": false,
    "created_at": "2024-01-01T10:00:00Z",
    "updated_at": "2024-01-01T10:00:00Z"
  }
}
```

---

### 5.3 Create Transaction Type

**Endpoint:** `POST /`

**Request Body:**

```json
{
  "name": "Sales Invoice",
  "journal_source_id": 1
}
```

**Field Specifications:** | Field | Type | Required | Validation |
|:---|:---|:---|:---| | `name` | string | Yes | max 255 | | `journal_source_id`
| integer | No | exists in journal_source |

**Response:**

```json
{
  "status": true,
  "message": "Data created successfully",
  "data": {
    "id": 1,
    "name": "Sales Invoice",
    "journal_source_id": 1,
    "journal_source_name": "SALES",
    "is_deleted": false,
    "created_at": "2024-01-03T20:00:00Z",
    "updated_at": "2024-01-03T20:00:00Z"
  }
}
```

---

### 5.4 Update Transaction Type

**Endpoint:** `PUT /:id`

**Request Body (Partial Update):**

```json
{
  "name": "Updated Sales Invoice"
}
```

**Field Specifications:** | Field | Type | Required | Validation |
|:---|:---|:---|:---| | `name` | string | No | max 255 | | `journal_source_id` |
integer | No | exists in journal_source |

**Success Response (200):** Same as Create Response

---

### 5.5 Soft Delete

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

### 5.6 Hard Delete

**Endpoint:** `DELETE /hard/:id`

**Response:** Same as Soft Delete

---

### 5.7 Restore Deleted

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

### 5.8 Get Dropdown List

**Endpoint:** `GET /dropdown`

**Query Parameters:** See
[Dropdown Parameters](#for-dropdown-endpoints-get-dropdown)

**Response:**

```json
{
  "status": true,
  "message": "Data retrieved successfully",
  "data": [
    {
      "id": 1,
      "name": "Sales Invoice"
    }
  ]
}
```

---

### 5.9 Bulk Create

**Endpoint:** `POST /bulk`

**Request Body:**

```json
[
  {
    "name": "Purchase Invoice",
    "journal_source_id": 2
  },
  {
    "name": "Credit Memo",
    "journal_source_id": 1
  }
]
```

**Response:** Same structure as Account Type Bulk Create

---

### 5.10 Bulk Update

**Endpoint:** `PUT /bulk`

**Request Body:**

```json
[
  {
    "id": 1,
    "data": { "name": "Updated Transaction Type" }
  }
]
```

**Response:** Same structure as Bulk Create

---

### 5.11 Bulk Soft Delete

**Endpoint:** `DELETE /bulk/soft`

**Request Body:**

```json
{
  "ids": [1, 2, 3]
}
```

**Response:** Same structure as Account Type Bulk Delete

---

### 5.12 Bulk Hard Delete

**Endpoint:** `DELETE /bulk/hard`

**Request/Response:** Same as Bulk Soft Delete

---

### 5.13 Bulk Restore

**Endpoint:** `PUT /bulk/restore`

**Request Body:**

```json
{
  "ids": [1, 2, 3]
}
```

**Response:** Same structure as Bulk Delete

---

### 5.14 Export to CSV

**Endpoint:** `GET /export/csv`

**Query Parameters:** | Parameter | Type | Default | Description |
|:---|:---|:---|:---| | `include_deleted` | boolean | `false` | Include deleted
records | | `format` | string | `download` | `download` or `raw` |

**Response (format=download):** Binary file download with headers:

```
Content-Type: text/csv
Content-Disposition: attachment; filename="transaction_types_2024-01-03.csv"
```

---

## 6. Currency API

**Base Path:** `/api/v1/currency`

### Data Structures

#### Contract (Business Logic Layer)

**File:** `internal/core/contracts/currency_contracts.go`

```go
// CurrencyInfo is the response DTO for currency
type CurrencyInfo struct {
	ID            int64     `json:"id"`
	TenantID      int64     `json:"tenant_id"`
	Code          string    `json:"code"`
	Name          string    `json:"name"`
	Symbol        string    `json:"symbol"`
	DecimalPlaces int       `json:"decimal_places"`
	IsBase        bool      `json:"is_base"`
	IsActive      bool      `json:"is_active"`
	IsDeleted     bool      `json:"is_deleted"`
	CreatedAt     time.Time `json:"created_at"`
	UpdatedAt     time.Time `json:"updated_at"`
}

// CreateCurrencyRequest is the request DTO for creating currency
type CreateCurrencyRequest struct {
	TenantID      int64
	Code          string
	Name          string
	Symbol        string
	DecimalPlaces int
	IsBase        bool
}

// UpdateCurrencyRequest is the request DTO for updating currency
type UpdateCurrencyRequest struct {
	Code          *string
	Name          *string
	Symbol        *string
	DecimalPlaces *int
	IsBase        *bool
	IsActive      *bool
}
```

#### DTO (HTTP Layer)

**File:** `internal/adapters/primary/http/dto/currency_dto.go`

```go
type CreateCurrencyRequest struct {
	Code          string `json:"code" binding:"required,len=3"`
	Name          string `json:"name" binding:"required,max=100"`
	Symbol        string `json:"symbol" binding:"required,max=10"`
	DecimalPlaces int    `json:"decimal_places" binding:"min=0,max=6"`
	IsBase        bool   `json:"is_base"`
}

type UpdateCurrencyRequest struct {
	Code          *string `json:"code" binding:"omitempty,len=3"`
	Name          *string `json:"name" binding:"omitempty,max=100"`
	Symbol        *string `json:"symbol" binding:"omitempty,max=10"`
	DecimalPlaces *int    `json:"decimal_places" binding:"omitempty,min=0,max=6"`
	IsBase        *bool   `json:"is_base"`
	IsActive      *bool   `json:"is_active"`
}

type CurrencyResponse struct {
	ID            int64     `json:"id"`
	Code          string    `json:"code"`
	Name          string    `json:"name"`
	Symbol        string    `json:"symbol"`
	DecimalPlaces int       `json:"decimal_places"`
	IsBase        bool      `json:"is_base"`
	IsActive      bool      `json:"is_active"`
	IsDeleted     bool      `json:"is_deleted"`
	CreatedAt     time.Time `json:"created_at"`
	UpdatedAt     time.Time `json:"updated_at"`
}
```

### Endpoints Reference

| Method   | Route           | Description         |
| :------- | :-------------- | :------------------ |
| `GET`    | `/`             | List all Currencies |
| `GET`    | `/:id`          | Get by ID           |
| `POST`   | `/`             | Create new          |
| `PUT`    | `/:id`          | Update existing     |
| `DELETE` | `/soft/:id`     | Soft delete         |
| `DELETE` | `/hard/:id`     | Hard delete         |
| `PUT`    | `/restore/:id`  | Restore             |
| `GET`    | `/dropdown`     | Dropdown list       |
| `POST`   | `/bulk`         | Bulk create         |
| `PUT`    | `/bulk`         | Bulk update         |
| `DELETE` | `/bulk/soft`    | Bulk soft delete    |
| `DELETE` | `/bulk/hard`    | Bulk hard delete    |
| `PUT`    | `/bulk/restore` | Bulk restore        |
| `GET`    | `/export/csv`   | Export to CSV       |

---

### 6.1 List All Currencies

**Endpoint:** `GET /`

**Query Parameters:** See [Common Query Parameters](#common-query-parameters)

**Response:**

```json
{
  "status": true,
  "message": "Data retrieved successfully",
  "data": {
    "data": [
      {
        "id": 1,
        "code": "IDR",
        "name": "Indonesian Rupiah",
        "symbol": "Rp",
        "decimal_places": 0,
        "is_base": true,
        "is_active": true,
        "is_deleted": false,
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

### 6.2 Get Currency by ID

**Endpoint:** `GET /:id`

**Path Parameters:** | Parameter | Type | Required | Description |
|:---|:---|:---|:---| | `id` | integer | Yes | Currency ID |

**Query Parameters:** | Parameter | Type | Default | Description |
|:---|:---|:---|:---| | `include_deleted` | boolean | `false` | Allow fetching
deleted record |

**Response:**

```json
{
  "status": true,
  "message": "Data retrieved successfully",
  "data": {
    "id": 1,
    "code": "IDR",
    "name": "Indonesian Rupiah",
    "symbol": "Rp",
    "decimal_places": 0,
    "is_base": true,
    "is_active": true,
    "is_deleted": false,
    "created_at": "2024-01-01T10:00:00Z",
    "updated_at": "2024-01-01T10:00:00Z"
  }
}
```

---

### 6.3 Create Currency

**Endpoint:** `POST /`

**Request Body:**

```json
{
  "code": "IDR",
  "name": "Indonesian Rupiah",
  "symbol": "Rp",
  "decimal_places": 0,
  "is_base": true
}
```

**Field Specifications:** | Field | Type | Required | Validation | Description |
|:---|:---|:---|:---|:---| | `code` | string | Yes | len=3, unique | ISO
currency code | | `name` | string | Yes | max 100 | Currency name | | `symbol` |
string | Yes | max 10 | Symbol (e.g., $, Rp) | | `decimal_places` | integer |
Yes | 0-6 | Number of decimal places | | `is_base` | boolean | No | - | Base
currency flag (only one allowed) |

**Response:**

```json
{
  "status": true,
  "message": "Data created successfully",
  "data": {
    "id": 1,
    "code": "IDR",
    "name": "Indonesian Rupiah",
    "symbol": "Rp",
    "decimal_places": 0,
    "is_base": true,
    "is_active": true,
    "is_deleted": false,
    "created_at": "2024-01-03T20:00:00Z",
    "updated_at": "2024-01-03T20:00:00Z"
  }
}
```

---

### 6.4 Update Currency

**Endpoint:** `PUT /:id`

**Request Body (Partial Update):**

```json
{
  "name": "Indonesian New Rupiah",
  "is_active": false
}
```

**Field Specifications:** | Field | Type | Required | Validation |
|:---|:---|:---|:---| | `code` | string | No | len=3, unique | | `name` | string
| No | max 100 | | `symbol` | string | No | max 10 | | `decimal_places` |
integer | No | 0-6 | | `is_base` | boolean | No | - | | `is_active` | boolean |
No | - |

**Success Response (200):** Same as Create Response

---

### 6.5 Soft Delete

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

### 6.6 Hard Delete

**Endpoint:** `DELETE /hard/:id`

**Response:** Same as Soft Delete

---

### 6.7 Restore Deleted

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

### 6.8 Get Dropdown List

**Endpoint:** `GET /dropdown`

**Query Parameters:** See
[Dropdown Parameters](#for-dropdown-endpoints-get-dropdown)

**Response:**

```json
{
  "status": true,
  "message": "Data retrieved successfully",
  "data": [
    {
      "id": 1,
      "code": "IDR",
      "name": "Indonesian Rupiah",
      "symbol": "Rp"
    }
  ]
}
```

---

### 6.9 Bulk Create

**Endpoint:** `POST /bulk`

**Request Body:**

```json
[
  {
    "code": "USD",
    "name": "US Dollar",
    "symbol": "$",
    "decimal_places": 2,
    "is_base": false
  },
  {
    "code": "SGD",
    "name": "Singapore Dollar",
    "symbol": "S$",
    "decimal_places": 2,
    "is_base": false
  }
]
```

**Response:** Same structure as Account Type Bulk Create

---

### 6.10 Bulk Update

**Endpoint:** `PUT /bulk`

**Request Body:**

```json
[
  {
    "id": 1,
    "data": { "is_active": true }
  }
]
```

**Response:** Same structure as Bulk Create

---

### 6.11 Bulk Soft Delete

**Endpoint:** `DELETE /bulk/soft`

**Request Body:**

```json
{
  "ids": [1, 2, 3]
}
```

**Response:** Same structure as Account Type Bulk Delete

---

### 6.12 Bulk Hard Delete

**Endpoint:** `DELETE /bulk/hard`

**Request/Response:** Same as Bulk Soft Delete

---

### 6.13 Bulk Restore

**Endpoint:** `PUT /bulk/restore`

**Request Body:**

```json
{
  "ids": [1, 2, 3]
}
```

**Response:** Same structure as Bulk Delete

---

### 6.14 Export to CSV

**Endpoint:** `GET /export/csv`

**Query Parameters:** | Parameter | Type | Default | Description |
|:---|:---|:---|:---| | `include_deleted` | boolean | `false` | Include deleted
records | | `format` | string | `download` | `download` or `raw` |

**Response (format=download):** Binary file download with headers:

```
Content-Type: text/csv
Content-Disposition: attachment; filename="currencies_2024-01-03.csv"
```

---

## 7. Numbering API

**Base Path:** `/api/v1/numbering`

### Data Structures

#### Contract (Business Logic Layer)

**File:** `internal/core/contracts/numbering_contracts.go`

```go
// NumberingInfo is the response DTO for numbering
type NumberingInfo struct {
	ID                  int64     `json:"id"`
	TenantID            int64     `json:"tenant_id"`
	Name                string    `json:"name"`
	Prefix              string    `json:"prefix"`
	Type                string    `json:"type"`
	DigitCounter        int       `json:"digit_counter"`
	Component           string    `json:"component"`
	IsActive            bool      `json:"is_active"`
	IsDeleted           bool      `json:"is_deleted"`
	TransactionTypeID   *int64    `json:"transaction_type_id"`
	TransactionTypeName *string   `json:"transaction_type_name"`
	CreatedAt           time.Time `json:"created_at"`
	UpdatedAt           time.Time `json:"updated_at"`
}

// CreateNumberingRequest is the request DTO for creating numbering
type CreateNumberingRequest struct {
	TenantID          int64
	Name              string
	Prefix            string
	Type              string
	DigitCounter      int
	Component         string
	TransactionTypeID *int64
}

// UpdateNumberingRequest is the request DTO for updating numbering
type UpdateNumberingRequest struct {
	Name              *string
	Prefix            *string
	Type              *string
	DigitCounter      *int
	Component         *string
	IsActive          *bool
	TransactionTypeID *int64
}
```

#### DTO (HTTP Layer)

**File:** `internal/adapters/primary/http/dto/numbering_dto.go`

```go
type CreateNumberingRequest struct {
	Name              string `json:"name" binding:"required,max=100"`
	Prefix            string `json:"prefix" binding:"required,max=20"`
	Type              string `json:"type" binding:"required"`
	DigitCounter      int    `json:"digit_counter" binding:"required,min=1"`
	Component         string `json:"component" binding:"required,max=32"`
	TransactionTypeID *int64 `json:"transaction_type_id" binding:"omitempty"`
}

type UpdateNumberingRequest struct {
	Name              *string `json:"name" binding:"omitempty,max=100"`
	Prefix            *string `json:"prefix" binding:"omitempty,max=20"`
	Type              *string `json:"type" binding:"omitempty"`
	DigitCounter      *int    `json:"digit_counter" binding:"omitempty,min=1"`
	Component         *string `json:"component" binding:"omitempty,max=32"`
	IsActive          *bool   `json:"is_active"`
	TransactionTypeID *int64  `json:"transaction_type_id" binding:"omitempty"`
}

type NumberingResponse struct {
	ID                  int64     `json:"id"`
	Name                string    `json:"name"`
	Prefix              string    `json:"prefix"`
	Type                string    `json:"type"`
	DigitCounter        int       `json:"digit_counter"`
	Component           string    `json:"component"`
	IsActive            bool      `json:"is_active"`
	IsDeleted           bool      `json:"is_deleted"`
	TransactionTypeID   *int64    `json:"transaction_type_id,omitempty"`
	TransactionTypeName *string   `json:"transaction_type_name,omitempty"`
	CreatedAt           time.Time `json:"created_at"`
	UpdatedAt           time.Time `json:"updated_at"`
}
```

### Endpoints Reference

| Method   | Route           | Description                |
| :------- | :-------------- | :------------------------- |
| `GET`    | `/`             | List all Numbering Formats |
| `GET`    | `/:id`          | Get by ID                  |
| `POST`   | `/`             | Create new                 |
| `PUT`    | `/:id`          | Update existing            |
| `DELETE` | `/soft/:id`     | Soft delete                |
| `DELETE` | `/hard/:id`     | Hard delete                |
| `PUT`    | `/restore/:id`  | Restore                    |
| `GET`    | `/dropdown`     | Dropdown list              |
| `POST`   | `/bulk`         | Bulk create                |
| `PUT`    | `/bulk`         | Bulk update                |
| `DELETE` | `/bulk/soft`    | Bulk soft delete           |
| `DELETE` | `/bulk/hard`    | Bulk hard delete           |
| `PUT`    | `/bulk/restore` | Bulk restore               |
| `GET`    | `/export/csv`   | Export to CSV              |

---

### 7.1 List All Numbering Formats

**Endpoint:** `GET /`

**Query Parameters:** See [Common Query Parameters](#common-query-parameters)

**Response:**

```json
{
  "status": true,
  "message": "Data retrieved successfully",
  "data": {
    "data": [
      {
        "id": 1,
        "name": "Journal Voucher Numbering",
        "prefix": "JV/{YYYY}/{MM}/",
        "type": "Auto",
        "digit_counter": 6,
        "component": "JOURNAL",
        "is_active": true,
        "is_deleted": false,
        "transaction_type_id": null,
        "transaction_type_name": null,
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

### 7.2 Get Numbering by ID

**Endpoint:** `GET /:id`

**Path Parameters:** | Parameter | Type | Required | Description |
|:---|:---|:---|:---| | `id` | integer | Yes | Numbering ID |

**Query Parameters:** | Parameter | Type | Default | Description |
|:---|:---|:---|:---| | `include_deleted` | boolean | `false` | Allow fetching
deleted record |

**Response:**

```json
{
  "status": true,
  "message": "Data retrieved successfully",
  "data": {
    "id": 1,
    "name": "Journal Voucher Numbering",
    "prefix": "JV/{YYYY}/{MM}/",
    "type": "Auto",
    "digit_counter": 6,
    "component": "JOURNAL",
    "is_active": true,
    "is_deleted": false,
    "transaction_type_id": null,
    "transaction_type_name": null,
    "created_at": "2024-01-01T10:00:00Z",
    "updated_at": "2024-01-01T10:00:00Z"
  }
}
```

---

### 7.3 Create Numbering Format

**Endpoint:** `POST /`

**Request Body:**

```json
{
  "name": "Journal Voucher Numbering",
  "prefix": "JV/{YYYY}/{MM}/",
  "type": "Auto",
  "digit_counter": 6,
  "component": "JOURNAL",
  "transaction_type_id": null
}
```

**Field Specifications:** | Field | Type | Required | Validation | Description |
|:---|:---|:---|:---|:---| | `name` | string | Yes | max 100 | Format name | |
`prefix` | string | Yes | max 20 | Prefix with placeholders | | `type` | string
| Yes | - | Numbering type (usually `Auto`) | | `digit_counter` | integer | Yes
| min 1 | Number of digits for counter | | `component` | string | Yes | max 32 |
Component/module name | | `transaction_type_id` | integer | No | exists |
Optional transaction type |

**Prefix Placeholders:**

- `{YYYY}` - Full year (2024)
- `{YY}` - Short year (24)
- `{MM}` - Month with leading zero (01-12)
- `{DD}` - Day with leading zero (01-31)

**Response:**

```json
{
  "status": true,
  "message": "Data created successfully",
  "data": {
    "id": 1,
    "name": "Journal Voucher Numbering",
    "prefix": "JV/{YYYY}/{MM}/",
    "type": "Auto",
    "digit_counter": 6,
    "component": "JOURNAL",
    "is_active": true,
    "is_deleted": false,
    "transaction_type_id": null,
    "transaction_type_name": null,
    "created_at": "2024-01-03T20:00:00Z",
    "updated_at": "2024-01-03T20:00:00Z"
  }
}
```

---

### 7.4 Update Numbering Format

**Endpoint:** `PUT /:id`

**Request Body (Partial Update):**

```json
{
  "prefix": "JV/{YYYY}/",
  "digit_counter": 8
}
```

**Field Specifications:** | Field | Type | Required | Validation |
|:---|:---|:---|:---| | `name` | string | No | max 100 | | `prefix` | string |
No | max 20 | | `type` | string | No | - | | `digit_counter` | integer | No |
min 1 | | `component` | string | No | max 32 | | `is_active` | boolean | No | -
| | `transaction_type_id` | integer | No | exists |

**Success Response (200):** Same as Create Response

---

### 7.5 Soft Delete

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

### 7.6 Hard Delete

**Endpoint:** `DELETE /hard/:id`

**Response:** Same as Soft Delete

---

### 7.7 Restore Deleted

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

### 7.8 Get Dropdown List

**Endpoint:** `GET /dropdown`

**Query Parameters:** See
[Dropdown Parameters](#for-dropdown-endpoints-get-dropdown)

**Response:**

```json
{
  "status": true,
  "message": "Data retrieved successfully",
  "data": [
    {
      "id": 1,
      "name": "Journal Voucher Numbering",
      "prefix": "JV/{YYYY}/{MM}/",
      "component": "JOURNAL"
    }
  ]
}
```

> [!NOTE] The Numbering dropdown response includes `prefix` and `component`
> fields in addition to `id` and `name` to help identify the numbering format.

---

### 7.9 Bulk Create

**Endpoint:** `POST /bulk`

**Request Body:**

```json
[
  {
    "name": "Sales Invoice Numbering",
    "prefix": "INV/{YYYY}/",
    "type": "Auto",
    "digit_counter": 6,
    "component": "SALES"
  },
  {
    "name": "Purchase Order Numbering",
    "prefix": "PO/{YYYY}/{MM}/",
    "type": "Auto",
    "digit_counter": 5,
    "component": "PURCHASE"
  }
]
```

**Response:** Same structure as Account Type Bulk Create

---

### 7.10 Bulk Update

**Endpoint:** `PUT /bulk`

**Request Body:**

```json
[
  {
    "id": 1,
    "data": { "digit_counter": 8 }
  }
]
```

**Response:** Same structure as Bulk Create

---

### 7.11 Bulk Soft Delete

**Endpoint:** `DELETE /bulk/soft`

**Request Body:**

```json
{
  "ids": [1, 2, 3]
}
```

**Response:** Same structure as Account Type Bulk Delete

---

### 7.12 Bulk Hard Delete

**Endpoint:** `DELETE /bulk/hard`

**Request/Response:** Same as Bulk Soft Delete

---

### 7.13 Bulk Restore

**Endpoint:** `PUT /bulk/restore`

**Request Body:**

```json
{
  "ids": [1, 2, 3]
}
```

**Response:** Same structure as Bulk Delete

---

### 7.14 Export to CSV

**Endpoint:** `GET /export/csv`

**Query Parameters:** | Parameter | Type | Default | Description |
|:---|:---|:---|:---| | `include_deleted` | boolean | `false` | Include deleted
records | | `format` | string | `download` | `download` or `raw` |

**Response (format=download):** Binary file download with headers:

```
Content-Type: text/csv
Content-Disposition: attachment; filename="numberings_2024-01-03.csv"
```

---

## Common Patterns

### Error Responses

#### Validation Error (400)

```json
{
  "status": false,
  "message": "Validation failed",
  "error": "Field 'code' is required"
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
  "error": "Invalid or expired token"
}
```

#### Server Error (500)

```json
{
  "status": false,
  "message": "Internal server error",
  "error": "Trace ID: abc123-def456"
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

### Bulk Operation Partial Failure

```json
{
  "status": false,
  "message": "Some operations failed",
  "data": {
    "total_requested": 5,
    "total_success": 3,
    "total_failed": 2,
    "results": [
      { "id": 1, "success": true },
      { "id": 2, "success": false, "error": "Duplicate code" },
      { "id": 3, "success": true },
      { "id": 4, "success": true },
      { "id": 5, "success": false, "error": "Invalid account_type_id" }
    ]
  }
}
```
