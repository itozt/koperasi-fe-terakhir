/**
 * Report Types
 * Common types used across financial reports
 */

// ============================================================================
// Common Report Interfaces
// ============================================================================

export interface ReportFilters {
  fiscal_year_pkid?: number;
  accounting_period_pkid?: number;
  start_date?: string | Date;
  end_date?: string | Date;
  coa_pkid?: number;
  coa_group_pkid?: number;
  account_type_pkid?: number;
  currency_pkid?: number;
  work_centre_pkid?: number;
}

export interface ReportMetadata {
  title: string;
  generated_at: string | Date;
  generated_by: string;
  fiscal_year?: string;
  accounting_period?: string;
  filters: ReportFilters;
}

// ============================================================================
// Balance Sheet
// ============================================================================

export interface BalanceSheetLine {
  coa_number: string;
  coa_name: string;
  amount: number;
  is_subtotal?: boolean;
  is_total?: boolean;
  indent_level?: number;
}

export interface BalanceSheetSection {
  section_name: string;
  lines: BalanceSheetLine[];
  total: number;
}

export interface BalanceSheetReport {
  metadata: ReportMetadata;
  assets: BalanceSheetSection;
  liabilities: BalanceSheetSection;
  equity: BalanceSheetSection;
  total_assets: number;
  total_liabilities_equity: number;
  is_balanced: boolean;
}

// ============================================================================
// Income Statement (Profit & Loss)
// ============================================================================

export interface IncomeStatementLine {
  coa_number: string;
  coa_name: string;
  amount: number;
  is_subtotal?: boolean;
  is_total?: boolean;
  indent_level?: number;
}

export interface IncomeStatementSection {
  section_name: string;
  lines: IncomeStatementLine[];
  total: number;
}

export interface IncomeStatementReport {
  metadata: ReportMetadata;
  revenue: IncomeStatementSection;
  cost_of_goods_sold: IncomeStatementSection;
  gross_profit: number;
  operating_expenses: IncomeStatementSection;
  operating_income: number;
  other_income_expense: IncomeStatementSection;
  net_income: number;
}

// ============================================================================
// Cash Flow Statement
// ============================================================================

export interface CashFlowLine {
  description: string;
  amount: number;
  is_subtotal?: boolean;
  is_total?: boolean;
  indent_level?: number;
}

export interface CashFlowSection {
  section_name: string;
  lines: CashFlowLine[];
  total: number;
}

export interface CashFlowReport {
  metadata: ReportMetadata;
  operating_activities: CashFlowSection;
  investing_activities: CashFlowSection;
  financing_activities: CashFlowSection;
  net_change_in_cash: number;
  cash_beginning: number;
  cash_ending: number;
}

// ============================================================================
// General Ledger Report
// ============================================================================

export interface GeneralLedgerEntry {
  journal_date: string | Date;
  journal_code: string;
  journal_ref: string;
  description: string;
  debit: number;
  credit: number;
  balance: number;
}

export interface GeneralLedgerReport {
  metadata: ReportMetadata;
  coa_number: string;
  coa_name: string;
  opening_balance: number;
  entries: GeneralLedgerEntry[];
  total_debit: number;
  total_credit: number;
  closing_balance: number;
}

// ===========================================================================
// Trial Balance
// ============================================================================

export interface TrialBalanceLine {
  coa_number: string;
  coa_name: string;
  debit: number;
  credit: number;
}

export interface TrialBalanceReport {
  metadata: ReportMetadata;
  lines: TrialBalanceLine[];
  total_debit: number;
  total_credit: number;
  is_balanced: boolean;
}

// ============================================================================
// Cost of Goods Manufactured (HPP/COGM)
// ============================================================================

export interface HPPLine {
  description: string;
  amount: number;
  is_subtotal?: boolean;
  is_total?: boolean;
  indent_level?: number;
}

export interface HPPSection {
  section_name: string;
  lines: HPPLine[];
  total: number;
}

export interface HPPReport {
  metadata: ReportMetadata;
  raw_materials_used: HPPSection;
  direct_labor: HPPSection;
  manufacturing_overhead: HPPSection;
  total_manufacturing_costs: number;
  work_in_process_beginning: number;
  work_in_process_ending: number;
  cost_of_goods_manufactured: number;
}

// ==============================================================================
// Equity Statement
// ============================================================================

export interface EquityMovement {
  description: string;
  amount: number;
}

export interface EquityReport {
  metadata: ReportMetadata;
  beginning_balance: number;
  additions: EquityMovement[];
  deductions: EquityMovement[];
  net_income: number;
  ending_balance: number;
}

// ============================================================================
// Export Types
// ============================================================================

export type FinancialReport =
  | BalanceSheetReport
  | IncomeStatementReport
  | CashFlowReport
  | GeneralLedgerReport
  | TrialBalanceReport
  | HPPReport
  | EquityReport;

export type ReportType =
  | 'balance_sheet'
  | 'income_statement'
  | 'cash_flow'
  | 'general_ledger'
  | 'trial_balance'
  | 'hpp'
  | 'equity';
