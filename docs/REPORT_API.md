# Report API Documentation

**Version:** 1.0.0  
**Base Path:** `/general-ledger/api/v1/report`

---

## Table of Contents

1. [General Ledger Report](#1-general-ledger-report)
2. [Trial Balance Report](#2-trial-balance-report)
3. [Income Statement Report](#3-income-statement-report)
4. [Balance Sheet Report](#4-balance-sheet-report)
5. [Cash Flow Report](#5-cash-flow-report)
6. [Common Patterns](#common-patterns)

---

## Overview

The Report API provides comprehensive financial reporting capabilities for the
General Ledger module. All reports are generated in real-time based on posted
journal transactions and support date range filtering for period-specific
analysis.

### Key Features

- **General Ledger**: Detailed transaction history per account with running
  balances
- **Trial Balance**: Account balances verification (Debit vs Credit)
- **Income Statement**: Revenue and expense summary (Profit & Loss)
- **Balance Sheet**: Financial position (Assets = Liabilities + Equity)
- **Cash Flow**: Cash movement analysis (Operating, Investing, Financing)

### Report Characteristics

- All reports are **read-only** (GET requests only)
- Data is calculated from **posted journals** only (draft journals excluded)
- Supports **date range** and **as-of-date** filtering
- All monetary values returned as **decimal strings** for precision
- Multi-tenant aware (tenant-scoped data)

---

## 1. General Ledger Report

**Endpoint:** `GET /general-ledger`

### 1.1 Description

The General Ledger report provides a detailed transaction history for one or all
chart of accounts, showing:

- Opening balance (calculated cumulatively from the beginning of time until
  `start_date`)
- All transactions within the specified date range
- Running balance after each transaction
- Closing balance

### 1.2 Request Parameters

**Query Parameters:**

| Parameter    | Type    | Required | Format     | Description                              |
| :----------- | :------ | :------- | :--------- | :--------------------------------------- |
| `start_date` | string  | Yes      | YYYY-MM-DD | Period start date                        |
| `end_date`   | string  | Yes      | YYYY-MM-DD | Period end date                          |
| `coa_id`     | integer | No       | -          | Specific account (omit for all accounts) |

**Example:**

```
GET /report/general-ledger?start_date=2024-01-01&end_date=2024-01-31&coa_id=10
```

### 1.3 Response Structure

```json
{
  "status": true,
  "message": "Data retrieved successfully",
  "data": [
    {
      "coa_id": 10,
      "coa_number": "1101",
      "coa_name": "Cash - IDR",
      "normal_balance": "Debit",
      "opening_balance": "50000000.00",
      "transactions": [
        {
          "date": "2024-01-05T00:00:00Z",
          "journal_code": "JV/2024/01/000001",
          "description": "Customer payment received",
          "debit": "15000000.00",
          "credit": "0.00",
          "balance": "65000000.00"
        },
        {
          "date": "2024-01-10T00:00:00Z",
          "journal_code": "JV/2024/01/000005",
          "description": "Office supplies payment",
          "debit": "0.00",
          "credit": "5000000.00",
          "balance": "60000000.00"
        }
      ],
      "closing_balance": "60000000.00"
    }
  ]
}
```

### 1.4 Response Fields

**Root Level:**

| Field             | Type    | Description           |
| :---------------- | :------ | :-------------------- |
| `coa_id`          | integer | Chart of account ID   |
| `coa_number`      | string  | Account number        |
| `coa_name`        | string  | Account name          |
| `normal_balance`  | string  | "Debit" or "Credit"   |
| `opening_balance` | string  | Balance at start_date |
| `transactions`    | array   | List of transactions  |
| `closing_balance` | string  | Balance at end_date   |

**Transaction Fields:**

| Field          | Type     | Description                       |
| :------------- | :------- | :-------------------------------- |
| `date`         | datetime | Transaction date                  |
| `journal_code` | string   | Journal entry code                |
| `description`  | string   | Transaction description           |
| `debit`        | string   | Debit amount                      |
| `credit`       | string   | Credit amount                     |
| `balance`      | string   | Running balance after transaction |

### 1.5 Use Cases

- **Account Reconciliation**: Verify individual account movements
- **Audit Trail**: Track all transactions for a specific account
- **Balance Verification**: Ensure opening + movements = closing
- **Transaction Analysis**: Review detailed transaction history

---

## 2. Trial Balance Report

**Endpoint:** `GET /trial-balance`

### 2.1 Description

The Trial Balance report summarizes all account balances as of a specific date.
It calculates cumulative balances from the beginning of the accounting system up
to the `as_of_date`, ensuring that total debits equal total credits.

### 2.2 Request Parameters

**Query Parameters:**

| Parameter    | Type   | Required | Format     | Description            |
| :----------- | :----- | :------- | :--------- | :--------------------- |
| `as_of_date` | string | Yes      | YYYY-MM-DD | Report date (snapshot) |

**Example:**

```
GET /report/trial-balance?as_of_date=2024-01-31
```

### 2.3 Response Structure

```json
{
  "status": true,
  "message": "Data retrieved successfully",
  "data": {
    "as_of_date": "2024-01-31T00:00:00Z",
    "accounts": [
      {
        "coa_id": 10,
        "coa_number": "1101",
        "coa_name": "Cash - IDR",
        "account_type": "Asset",
        "normal_balance": "Debit",
        "debit": "60000000.00",
        "credit": "0.00"
      },
      {
        "coa_id": 201,
        "coa_number": "2101",
        "coa_name": "Accounts Payable",
        "account_type": "Liability",
        "normal_balance": "Credit",
        "debit": "0.00",
        "credit": "25000000.00"
      }
    ],
    "total_debit": "185000000.00",
    "total_credit": "185000000.00",
    "is_balanced": true
  }
}
```

### 2.4 Response Fields

| Field          | Type     | Description                         |
| :------------- | :------- | :---------------------------------- |
| `as_of_date`   | datetime | Report date                         |
| `accounts`     | array    | List of all accounts with balances  |
| `total_debit`  | string   | Sum of all debit balances           |
| `total_credit` | string   | Sum of all credit balances          |
| `is_balanced`  | boolean  | True if total_debit == total_credit |

**Account Fields:**

| Field            | Type    | Description                          |
| :--------------- | :------ | :----------------------------------- |
| `coa_id`         | integer | Chart of account ID                  |
| `coa_number`     | string  | Account number                       |
| `coa_name`       | string  | Account name                         |
| `account_type`   | string  | Asset, Liability, Equity, etc.       |
| `normal_balance` | string  | "Debit" or "Credit"                  |
| `debit`          | string  | Debit balance (if normal is Debit)   |
| `credit`         | string  | Credit balance (if normal is Credit) |

### 2.5 Use Cases

- **Month-End Verification**: Ensure accounts are balanced
- **Period Close**: Validate before closing accounting period
- **Error Detection**: Identify unbalanced entries
- **Audit Preparation**: Verify account integrity

---

## 3. Income Statement Report

**Endpoint:** `GET /income-statement`

### 3.1 Description

The Income Statement (Profit & Loss) report summarizes revenues and expenses for
a specified period, calculating the net income (or loss). Data is retrieved
using optimized batch queries to prevent N+1 issues.

**Formula:** `Net Income = Total Revenue - Total Expenses`

### 3.2 Request Parameters

**Query Parameters:**

| Parameter    | Type   | Required | Format     | Description       |
| :----------- | :----- | :------- | :--------- | :---------------- |
| `start_date` | string | Yes      | YYYY-MM-DD | Period start date |
| `end_date`   | string | Yes      | YYYY-MM-DD | Period end date   |

**Example:**

```
GET /report/income-statement?start_date=2024-01-01&end_date=2024-01-31
```

### 3.3 Response Structure

```json
{
  "status": true,
  "message": "Data retrieved successfully",
  "data": {
    "period": "2024-01-01 to 2024-01-31",
    "revenue": [
      {
        "coa_id": 401,
        "coa_number": "4101",
        "coa_name": "Sales Revenue",
        "amount": "125000000.00"
      },
      {
        "coa_id": 402,
        "coa_number": "4102",
        "coa_name": "Service Revenue",
        "amount": "50000000.00"
      }
    ],
    "total_revenue": "175000000.00",
    "expenses": [
      {
        "coa_id": 501,
        "coa_number": "5101",
        "coa_name": "Cost of Goods Sold",
        "amount": "80000000.00"
      },
      {
        "coa_id": 502,
        "coa_number": "5201",
        "coa_name": "Salary Expense",
        "amount": "35000000.00"
      }
    ],
    "total_expenses": "115000000.00",
    "net_income": "60000000.00"
  }
}
```

### 3.4 Response Fields

| Field            | Type   | Description                                       |
| :--------------- | :----- | :------------------------------------------------ |
| `period`         | string | Display period (e.g., "YYYY-MM-DD to YYYY-MM-DD") |
| `revenue`        | array  | List of revenue accounts                          |
| `total_revenue`  | string | Sum of all revenue                                |
| `expenses`       | array  | List of expense accounts                          |
| `total_expenses` | string | Sum of all expenses                               |
| `net_income`     | string | Total revenue - Total expenses                    |

**Line Item Fields (Revenue/Expense):**

| Field        | Type    | Description                  |
| :----------- | :------ | :--------------------------- |
| `coa_id`     | integer | Chart of account ID          |
| `coa_number` | string  | Account number               |
| `coa_name`   | string  | Account name                 |
| `amount`     | string  | Account total for the period |

### 3.5 Use Cases

- **Monthly Performance**: Review monthly profit/loss
- **Trend Analysis**: Compare periods over time
- **Budget Variance**: Compare actual vs budget
- **Management Reporting**: Executive summaries

> [!NOTE] Net income can be **negative** (loss). Revenue and expense amounts are
> always shown as positive values.

---

## 4. Balance Sheet Report

**Endpoint:** `GET /balance-sheet`

### 4.1 Description

The Balance Sheet report provides a snapshot of the company's financial position
at a specific date. All balances are calculated cumulatively from the beginning
of time (inception) up to the `as_of_date`.

**Accounting Equation:** `Assets = Liabilities + Equity`

### 4.2 Request Parameters

**Query Parameters:**

| Parameter    | Type   | Required | Format     | Description            |
| :----------- | :----- | :------- | :--------- | :--------------------- |
| `as_of_date` | string | Yes      | YYYY-MM-DD | Report date (snapshot) |

**Example:**

```
GET /report/balance-sheet?as_of_date=2024-01-31
```

### 4.3 Response Structure

```json
{
  "status": true,
  "message": "Data retrieved successfully",
  "data": {
    "as_of_date": "2024-01-31T00:00:00Z",
    "assets": [
      {
        "coa_id": 10,
        "coa_number": "1101",
        "coa_name": "Cash - IDR",
        "group_name": "Current Assets",
        "balance": "60000000.00"
      }
    ],
    "total_assets": "60000000.00",
    "liabilities": [
      {
        "coa_id": 201,
        "coa_number": "2101",
        "coa_name": "Accounts Payable",
        "group_name": "Current Liabilities",
        "balance": "45000000.00"
      }
    ],
    "total_liabilities": "45000000.00",
    "equity": [
      {
        "coa_id": 301,
        "coa_number": "3101",
        "coa_name": "Share Capital",
        "group_name": "Equity",
        "balance": "15000000.00"
      }
    ],
    "total_equity": "15000000.00",
    "is_balanced": true
  }
}
```

### 4.4 Response Fields

| Field               | Type     | Description                           |
| :------------------ | :------- | :------------------------------------ |
| `as_of_date`        | datetime | Report date                           |
| `assets`            | array    | List of asset accounts                |
| `total_assets`      | string   | Sum of all assets                     |
| `liabilities`       | array    | List of liability accounts            |
| `total_liabilities` | string   | Sum of all liabilities                |
| `equity`            | array    | List of equity accounts               |
| `total_equity`      | string   | Sum of all equity                     |
| `is_balanced`       | boolean  | True if Assets = Liabilities + Equity |

**Line Item Fields (Assets/Liabilities/Equity):**

| Field        | Type    | Description                               |
| :----------- | :------ | :---------------------------------------- |
| `coa_id`     | integer | Chart of account ID                       |
| `coa_number` | string  | Account number                            |
| `coa_name`   | string  | Account name                              |
| `group_name` | string  | Account grouping (e.g., "Current Assets") |
| `balance`    | string  | Account balance                           |

### 4.5 Account Groupings

**Assets:**

- Current Assets (Cash, Receivables, Inventory)
- Fixed Assets (Equipment, Building, Land)
- Other Assets (Intangibles, Prepaid)

**Liabilities:**

- Current Liabilities (Payables, Short-term Debt)
- Long-term Liabilities (Loans, Bonds)

**Equity:**

- Share Capital
- Retained Earnings
- Current Year Profit/Loss

### 4.6 Use Cases

- **Financial Position**: Understand company's worth
- **Solvency Analysis**: Assess ability to meet obligations
- **Investor Reporting**: Show company health
- **Period-End Snapshot**: Validate closing balances

---

## 5. Cash Flow Report

**Endpoint:** `GET /cash-flow`

### 5.1 Description

The Cash Flow Statement tracks the movement of cash through three categories:

1. **Operating Activities**: Day-to-day business operations
2. **Investing Activities**: Purchase/sale of long-term assets
3. **Financing Activities**: Debt, equity, and dividend transactions

**Method:** Indirect method (starts with net income and adjusts)

### 5.2 Request Parameters

**Query Parameters:**

| Parameter    | Type   | Required | Format     | Description       |
| :----------- | :----- | :------- | :--------- | :---------------- |
| `start_date` | string | Yes      | YYYY-MM-DD | Period start date |
| `end_date`   | string | Yes      | YYYY-MM-DD | Period end date   |

**Example:**

```
GET /report/cash-flow?start_date=2024-01-01&end_date=2024-01-31
```

### 5.3 Response Structure

```json
{
  "status": true,
  "message": "Data retrieved successfully",
  "data": {
    "period": "January 2024",
    "operating_cash": "45000000.00",
    "investing_cash": "-30000000.00",
    "financing_cash": "20000000.00",
    "net_cash_change": "35000000.00",
    "opening_cash": "60000000.00",
    "closing_cash": "95000000.00"
  }
}
```

### 5.4 Response Fields

| Field             | Type   | Description                           |
| :---------------- | :----- | :------------------------------------ |
| `period`          | string | Display period (e.g., "January 2024") |
| `operating_cash`  | string | Cash from operations (+ or -)         |
| `investing_cash`  | string | Cash from investments (usually -)     |
| `financing_cash`  | string | Cash from financing (+ or -)          |
| `net_cash_change` | string | Sum of all three activities           |
| `opening_cash`    | string | Cash balance at period start          |
| `closing_cash`    | string | Cash balance at period end            |

### 5.5 Calculation Logic

**Operating Activities:**

- Net income (from Income Statement)
- Add: Depreciation, amortization (non-cash expenses)
- Adjust: Changes in working capital (receivables, payables, inventory)

**Investing Activities:**

- Purchase of fixed assets (negative)
- Sale of fixed assets (positive)

**Financing Activities:**

- New loans/equity (positive)
- Loan repayments (negative)
- Dividend payments (negative)

**Net Cash Formula:**

```
Net Cash Change = Operating + Investing + Financing
Closing Cash = Opening Cash + Net Cash Change
```

### 5.6 Use Cases

- **Liquidity Analysis**: Monitor cash availability
- **Cash Planning**: Forecast future cash needs
- **Investment Decisions**: Evaluate cash for expansion
- **Debt Service**: Ensure ability to repay loans

> [!IMPORTANT] Cash flow can be **positive or negative**. Negative investing
> cash flow often indicates growth investments.

---

## Common Patterns

### Date Format

All date parameters must be in **ISO 8601 format**:

```
YYYY-MM-DD
```

**Examples:**

- Valid: `2024-01-31`, `2024-12-31`
- Invalid: `31-01-2024`, `01/31/2024`

---

### Error Responses

#### Invalid Date Format (400)

```json
{
  "status": false,
  "message": "Failed to bind query parameters",
  "error": "Invalid date format. Use YYYY-MM-DD"
}
```

#### Missing Required Parameters (400)

```json
{
  "status": false,
  "message": "Failed to bind query parameters",
  "error": "start_date is required"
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

#### Internal Error (500)

```json
{
  "status": false,
  "message": "Failed to retrieve data",
  "error": "Database connection failed"
}
```

---

### Report Generation Rules

1. **Posted Journals Only**
   - Only posted journals are included in reports
   - Draft and voided journals are excluded

2. **Date Filtering**
   - `as_of_date`: Includes all transactions up to and including that date
   - `start_date` / `end_date`: Includes transactions within the range
     (inclusive)

3. **Opening Balance Calculation**
   - General Ledger: Opening balance is calculated from transactions before
     `start_date`
   - Trial Balance: Balances are cumulative from the beginning of the accounting
     system

4. **Multi-Currency**
   - All amounts are converted to base currency
   - Exchange rate as per transaction date is used

5. **Rounding**
   - All amounts rounded to 2 decimal places
   - Total calculations may have minor rounding differences

---

### Report Comparison Matrix

| Report           | Type    | Date Filter  | Use Case                     |
| :--------------- | :------ | :----------- | :--------------------------- |
| General Ledger   | Detail  | Period Range | Transaction audit trail      |
| Trial Balance    | Summary | As of Date   | Account balance verification |
| Income Statement | Summary | Period Range | Profitability analysis       |
| Balance Sheet    | Summary | As of Date   | Financial position snapshot  |
| Cash Flow        | Summary | Period Range | Cash movement analysis       |

---

### Best Practices

#### 1. Report Timing

**Month-End Reports:**

```
# Run after closing period
GET /report/trial-balance?as_of_date=2024-01-31
GET /report/balance-sheet?as_of_date=2024-01-31
GET /report/income-statement?start_date=2024-01-01&end_date=2024-01-31
```

**Year-End Reports:**

```
# Annual financial statements
GET /report/income-statement?start_date=2024-01-01&end_date=2024-12-31
GET /report/balance-sheet?as_of_date=2024-12-31
GET /report/cash-flow?start_date=2024-01-01&end_date=2024-12-31
```

#### 2. Report Verification

**Step 1: Verify Trial Balance**

```bash
# Ensure books are balanced
GET /report/trial-balance?as_of_date=2024-01-31
# Check: is_balanced == true
```

**Step 2: Verify Balance Sheet**

```bash
# Ensure accounting equation holds
GET /report/balance-sheet?as_of_date=2024-01-31
# Check: total_assets == total_liabilities + total_equity
```

**Step 3: Cross-Check Income Statement**

```bash
# Net income should match equity movement
GET /report/income-statement?start_date=2024-01-01&end_date=2024-01-31
# net_income should equal change in retained earnings
```

#### 3. Performance Considerations

- **Optimized Processing**: Reports use batch queries to minimize database load
  (N+1 safe)
- **Large Date Ranges**: Processed efficiently, but expect longer response times
  for multi-year ranges
- **All Accounts**: General Ledger without `coa_id` processes all accounts;
  pagination is not currently supported for reports
- **Caching**: Consider client-side caching for repeated requests (e.g., closed
  periods)
- **Export**: Use report data to generate Excel/PDF on client side

---

## Advanced Usage

### Comparative Reports

**Month-over-Month Income Statement:**

```bash
# January
GET /report/income-statement?start_date=2024-01-01&end_date=2024-01-31

# February
GET /report/income-statement?start_date=2024-02-01&end_date=2024-02-29

# Compare: net_income values
```

**Year-over-Year Balance Sheet:**

```bash
# Current year
GET /report/balance-sheet?as_of_date=2024-12-31

# Previous year
GET /report/balance-sheet?as_of_date=2023-12-31

# Compare: total_assets, total_equity
```

### Custom Period Analysis

**Quarterly Income Statement:**

```bash
# Q1 2024
GET /report/income-statement?start_date=2024-01-01&end_date=2024-03-31

# Q2 2024
GET /report/income-statement?start_date=2024-04-01&end_date=2024-06-30
```

**Rolling 3-Month Cash Flow:**

```bash
# Last 3 months
GET /report/cash-flow?start_date=2024-04-01&end_date=2024-06-30
```

---

## Integration Examples

### JavaScript/TypeScript

```typescript
// Fetch Balance Sheet
async function getBalanceSheet(asOfDate: string) {
  const response = await fetch(
    `/general-ledger/api/v1/report/balance-sheet?as_of_date=${asOfDate}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        'X-Tenant-ID': tenantId,
      },
    },
  );

  const data = await response.json();

  if (!data.data.is_balanced) {
    console.warn('Balance sheet is not balanced!');
  }

  return data.data;
}

// Fetch Income Statement
async function getIncomeStatement(startDate: string, endDate: string) {
  const response = await fetch(
    `/general-ledger/api/v1/report/income-statement?start_date=${startDate}&end_date=${endDate}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        'X-Tenant-ID': tenantId,
      },
    },
  );

  const data = await response.json();
  return data.data;
}
```

### Python

```python
import requests
from datetime import date

def get_trial_balance(as_of_date: date, token: str, tenant_id: str):
    """Get trial balance report"""
    url = f"https://api.example.com/general-ledger/api/v1/report/trial-balance"
    params = {
        "as_of_date": as_of_date.isoformat()
    }
    headers = {
        "Authorization": f"Bearer {token}",
        "X-Tenant-ID": tenant_id
    }

    response = requests.get(url, params=params, headers=headers)
    data = response.json()

    if data["data"]["is_balanced"]:
        print("✓ Trial balance is balanced")
    else:
        print("✗ WARNING: Trial balance is NOT balanced!")

    return data["data"]
```

---

**End of Documentation**
