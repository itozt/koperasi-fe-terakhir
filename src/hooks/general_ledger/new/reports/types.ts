export interface PeriodInfo {
  start_date: string;
  end_date: string;
}

export interface AccountInfo {
  id: number;
  account_no: string;
  name: string;
  normal_balance: string;
  currency?: string;
}

export interface PaginationInfo {
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}

// ========================================
// General Ledger Summary
// ========================================

export interface GLSummaryParams {
  account_id?: number | null;
  start_date: string;
  end_date: string;
  department_id?: number | null;
  project_id?: number | null;
  page?: number;
  per_page?: string | number; // Support 'all'
  include_zero_balance?: boolean;
  include_child_accounts?: boolean;
}

export interface GLSummaryLine {
  account_id: number;
  account_no: string;
  account_name: string;
  currency: string;
  opening_balance: string | number;
  period_debit: string | number;
  period_credit: string | number;
  net_change: string | number;
  closing_balance: string | number;
  is_header: boolean;
  level: number;
}

export interface GLSummaryTotals {
  opening_debit: string | number;
  opening_credit: string | number;
  mutation_debit: string | number;
  mutation_credit: string | number;
  closing_debit: string | number;
  closing_credit: string | number;
}

export interface GLSummaryResponse {
  period: PeriodInfo;
  accounts: GLSummaryLine[];
  grand_total: GLSummaryTotals;
  pagination: PaginationInfo;
}

// ========================================
// General Ledger Detail
// ========================================

export interface GLDetailParams {
  account_id?: number | null;
  start_date: string;
  end_date: string;
  department_id?: number | null;
  project_id?: number | null;
  include_zero_balance?: boolean;
}

export interface GLTransaction {
  date: string;
  journal_voucher_id: number;
  transaction_number: string;
  source_module: string;
  source_id: number;
  description: string;
  debit: string | number;
  credit: string | number;
  running_balance: string | number;
}

export interface GLDetailOpeningBalance {
  amount: string | number;
  description: string;
}

export interface GLDetailSummary {
  total_debit_mutation: string | number;
  total_credit_mutation: string | number;
  net_change: string | number;
  closing_balance: string | number;
}

export interface GLDetailReportInfo {
  report_name: string;
  period: string;
  generated_at: string;
}

export interface GLAccountDetail {
  account: AccountInfo;
  opening_balance: GLDetailOpeningBalance;
  transactions: GLTransaction[];
  summary: GLDetailSummary;
}

export interface GLDetailResponse {
  report_info: GLDetailReportInfo;
  data: GLAccountDetail[];
}

// End of file

// ========================================
// Trial Balance
// ========================================

export interface TrialBalanceParams {
  as_of_date: string;
  include_zero_balance?: boolean;
}

export interface TrialBalanceAccount {
  id: number;
  account_no: string;
  name: string;
  currency: string;
  opening_balance: number;
  mutation_debit: number;
  mutation_credit: number;
  ending_debit: number;
  ending_credit: number;
}

export interface TrialBalanceGroup {
  account_type: string;
  account_type_name: string;
  accounts: TrialBalanceAccount[];
  subtotal_debit: number;
  subtotal_credit: number;
}

export interface TrialBalanceResponse {
  as_of_date: string;
  account_groups: TrialBalanceGroup[];
  total_debit: number;
  total_credit: number;
  is_balanced: boolean;
  difference?: number;
}

// ========================================
// Balance Sheet
// ========================================

export interface BalanceSheetParams {
  as_of_date: string;
  comparison_date?: string;
}

export interface BalanceSheetCurrentAssets {
  cash_and_bank: number;
  accounts_receivable: number;
  inventory: number;
  other_current_assets: number;
  total_current_assets: number;
}

export interface BalanceSheetFixedAssets {
  fixed_assets_cost: number;
  accumulated_depreciation: number;
  net_fixed_assets: number;
}

export interface BalanceSheetAssets {
  current_assets: BalanceSheetCurrentAssets;
  fixed_assets: BalanceSheetFixedAssets;
  other_assets: number;
  total_assets: number;
}

export interface BalanceSheetCurrentLiabilities {
  accounts_payable: number;
  other_current_liabilities: number;
  total_current_liabilities: number;
}

export interface BalanceSheetLiabilities {
  current_liabilities: BalanceSheetCurrentLiabilities;
  long_term_liabilities: number;
  total_liabilities: number;
}

export interface BalanceSheetEquity {
  paid_in_capital: number;
  retained_earnings: number;
  net_income_current_period: number;
  total_equity: number;
}

export interface BalanceSheetResponse {
  as_of_date: string;
  assets: BalanceSheetAssets;
  liabilities: BalanceSheetLiabilities;
  equity: BalanceSheetEquity;
  is_balanced: boolean;
  difference?: number;
}

// ========================================
// Income Statement
// ========================================

export interface IncomeStatementParams {
  start_date: string;
  end_date: string;
  comparison_start_date?: string;
  comparison_end_date?: string;
}

export interface IncomeStatementRevenue {
  sales_revenue: number;
  other_income: number;
  total_revenue: number;
}

export interface IncomeStatementCOGS {
  cogs: number;
  gross_profit: number;
}

export interface IncomeStatementOperatingExpenses {
  salary_expenses: number;
  general_admin_expenses: number;
  total_operating_expenses: number;
}

export interface IncomeStatementOtherExpenses {
  forex_loss: number;
  bank_admin: number;
  total_other_expenses: number;
}

export interface IncomeStatementResponse {
  period: PeriodInfo;
  revenue: IncomeStatementRevenue;
  cost_of_goods_sold: IncomeStatementCOGS;
  operating_expenses: IncomeStatementOperatingExpenses;
  operating_income: number;
  other_income: number;
  other_expenses: IncomeStatementOtherExpenses;
  net_income: number;
}

// ========================================
// Cash Flow
// ========================================

export interface CashFlowParams {
  start_date: string;
  end_date: string;
  method?: 'indirect' | 'direct';
}

export interface CashFlowAdjustments {
  depreciation: number;
  total_adjustments: number;
}

export interface CashFlowWorkingCapitalChanges {
  accounts_receivable_decrease: number;
  inventory_increase: number;
  accounts_payable_increase: number;
  total_wc_changes: number;
}

export interface CashFlowOperatingActivities {
  net_income: number;
  adjustments: CashFlowAdjustments;
  working_capital_changes: CashFlowWorkingCapitalChanges;
  net_cash_from_operating: number;
}

export interface CashFlowInvestingActivities {
  fixed_asset_purchases: number;
  net_cash_from_investing: number;
}

export interface CashFlowFinancingActivities {
  loan_proceeds: number;
  net_cash_from_financing: number;
}

export interface CashFlowResponse {
  period: PeriodInfo;
  opening_cash: number;
  operating_activities: CashFlowOperatingActivities;
  investing_activities: CashFlowInvestingActivities;
  financing_activities: CashFlowFinancingActivities;
  net_cash_change: number;
  closing_cash: number;
}

// ========================================
// Journal Transaction Report
// ========================================

export interface JournalTransactionReportParams {
  start_date: string;
  end_date: string;
  account_ids?: number[];
  transaction_types?: string[];
  min_amount?: string;
  max_amount?: string;
  description?: string;
  reference?: string;
  status?: 'draft' | 'posted' | 'void' | 'all';
  page?: number;
  per_page?: string | number;
}

export interface JournalTransactionDetail {
  id: number;
  account_id: number;
  account_code: string;
  account_name: string;
  description?: string;
  debit: number;
  credit: number;
}

export interface JournalTransactionHeader {
  id: number;
  date: string;
  transaction_number: string;
  reference?: string;
  description: string;
  source: string;
  status: string;
  inputter_info?: string;
  total_debit: number;
  total_credit: number;
  details: JournalTransactionDetail[];
}

export interface JournalTransactionTotals {
  total_debit: number;
  total_credit: number;
  is_balanced: boolean;
}

export interface JournalTransactionReportResponse {
  transactions: JournalTransactionHeader[];
  pagination: PaginationInfo;
  grand_totals: JournalTransactionTotals;
}

// ========================================
// General Journal Listing
// ========================================

export interface GeneralJournalListingParams {
  start_date: string;
  end_date: string;
  currency_code?: string;
  status?: 'draft' | 'posted' | 'void' | 'all';
}

export interface GeneralJournalListingEntry {
  seq: number;
  account_no: string;
  account_name: string;
  memo?: string;
  debit: number | string;
  credit: number | string;
}

export interface GeneralJournalListingHeader {
  journal_id: number;
  transaction_date: string;
  transaction_number: string;
  description: string;
  status: string;
  entries: GeneralJournalListingEntry[];
  total_amount: number | string;
}

export interface GeneralJournalListingTotals {
  debit: number | string;
  credit: number | string;
}

export interface GeneralJournalListingInfo {
  name: string;
  generated_at: string;
  period: string;
  currency_display: string;
}

export interface GeneralJournalListingResponse {
  report_info: GeneralJournalListingInfo;
  data: GeneralJournalListingHeader[];
  grand_total: GeneralJournalListingTotals;
}

// ========================================
// Account Journal Detail
// ========================================

export interface AccountJournalDetailParams {
  start_date: string;
  end_date: string;
  account_ids?: number[];
  subsidiary_id?: number | null;
  department_id?: number | null;
  include_zero_balance?: boolean;
}

export interface AccountJournalDetailTransaction {
  date: string;
  doc_no: string;
  description: string;
  subsidiary_name?: string;
  department_name?: string;
  contra_account: string;
  debit: number | string;
  credit: number | string;
  running_balance: number | string;
  source_id: number;
  source_module: string;
}

export interface AccountJournalDetailHeader {
  id: number;
  code: string;
  name: string;
}

export interface AccountJournalDetailData {
  account_header: AccountJournalDetailHeader;
  opening_balance: number | string;
  transactions: AccountJournalDetailTransaction[];
}

export interface AccountJournalDetailInfo {
  title: string;
  generated_at: string;
  currency: string;
}

export interface AccountJournalDetailResponse {
  report_info: AccountJournalDetailInfo;
  data: AccountJournalDetailData[];
}

// ========================================
// Realized Gain/Loss Report
// ========================================

export interface RealizedGainLossParams {
  start_date: string;
  end_date: string;
  include_zero_balance?: boolean;
}

export interface RealizedGainLossItem {
  payment_id: number;
  payment_number: string;
  payment_date: string;
  description: string;
  invoice_number: string;
  source_module: string;
  book_value: number | string;
  actual_value: number | string;
  gain_loss_amount: number | string;
}

export interface RealizedGainLossGroup {
  currency_code: string;
  currency_name: string;
  items: RealizedGainLossItem[];
  subtotal_gain_loss: number | string;
}

export interface ReportInfo {
  generated_at: string;
  company_name: string;
  report_title: string;
  period_start: string;
  period_end: string;
  base_currency: string;
}

export interface RealizedGainLossResponse {
  report_info: ReportInfo;
  groups: RealizedGainLossGroup[];
  grand_total_gain_loss: number | string;
}

// ========================================
// HPP Report (Cost of Goods Manufactured)
// ========================================

export interface HppReportParams {
  start_date: string;
  end_date: string;
}

// Placeholder structure - Adjust based on actual API response
export interface HppReportResponse {
  period: PeriodInfo;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data: any; // specific HPP data structure
}

// ========================================
// Income Statement Standard
// ========================================

export interface IncomeStatementStandardParams {
  start_date: string;
  end_date: string;
  branch_id?: number | null;
}

export interface IncomeStatementStandardAccount {
  account_no: string;
  account_name: string;
  amount: number | string;
}

export interface IncomeStatementStandardSection {
  items: IncomeStatementStandardAccount[];
  total: number | string;
}

export interface IncomeStatementStandardResponse {
  period: PeriodInfo;
  branch_name?: string;
  revenue: IncomeStatementStandardSection;
  cogs: IncomeStatementStandardSection;
  gross_profit: number | string;
  operating_expenses: IncomeStatementStandardSection;
  operating_income: number | string;
  other_income: IncomeStatementStandardSection;
  other_expense: IncomeStatementStandardSection;
  net_other_income: number | string;
  income_before_tax: number | string;
  tax_expense: number | string;
  net_income: number | string;
}

// ========================================
// Equity Report (Changes in Equity)
// ========================================

export interface EquityReportParams {
  start_date: string;
  end_date: string;
}

// Placeholder structure - Adjust based on actual API response
export interface EquityReportResponse {
  period: PeriodInfo;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data: any; // specific Equity data structure
}

// ========================================
// Balance Sheet Standard
// ========================================

export interface BalanceSheetStandardParams {
  as_of_date: string;
  branch_id?: number | null;
}

export interface BalanceSheetLine {
  account_no: string;
  account_name: string;
  amount: number | string;
}

export interface BalanceSheetSection {
  items: BalanceSheetLine[];
  total: number | string;
}

export interface BalanceSheetStandardAssets {
  cash_and_bank: BalanceSheetSection;
  accounts_receivable: BalanceSheetSection;
  inventory: BalanceSheetSection;
  other_current_assets: BalanceSheetSection;
  total_current_assets: number | string;
  fixed_assets: BalanceSheetSection;
  accumulated_depreciation: BalanceSheetSection;
  net_fixed_assets: number | string;
  other_assets: BalanceSheetSection;
  total_assets: number | string;
}

export interface BalanceSheetStandardLiabilities {
  accounts_payable: BalanceSheetSection;
  other_current_liabilities: BalanceSheetSection;
  total_current_liabilities: number | string;
  long_term_liabilities: BalanceSheetSection;
  total_liabilities: number | string;
}

export interface BalanceSheetStandardEquity {
  capital: BalanceSheetSection;
  retained_earnings: number | string;
  current_year_income: number | string;
  total_equity: number | string;
}

export interface BalanceSheetStandardResponse {
  as_of_date: string;
  assets: BalanceSheetStandardAssets;
  liabilities: BalanceSheetStandardLiabilities;
  equity: BalanceSheetStandardEquity;
  total_assets: number | string;
  total_liabilities_and_equity: number | string;
  is_balanced: boolean;
  difference?: number | string;
}

// ========================================
// Direct Cash Flow
// ========================================

export interface CashFlowDirectParams {
  start_date: string;
  end_date: string;
  branch_id?: number | null;
}

export interface CashFlowOperatingInflows {
  cash_from_sales: number | string;
  other_operating_income: number | string;
  total_inflows: number | string;
}

export interface CashFlowOperatingOutflows {
  cash_for_purchases: number | string;
  cash_for_expenses: number | string;
  total_outflows: number | string;
}

export interface CashFlowOperatingActivitiesDirect {
  cash_inflows: CashFlowOperatingInflows;
  cash_outflows: CashFlowOperatingOutflows;
  net_cash_from_operating: number | string;
}

export interface CashFlowInvestingActivitiesDirect {
  proceeds_from_asset_sales: number | string;
  purchase_of_assets: number | string;
  net_cash_from_investing: number | string;
}

export interface CashFlowFinancingActivitiesDirect {
  proceeds_from_equity: number | string;
  proceeds_from_loans: number | string;
  repayment_of_loans: number | string;
  dividends: number | string;
  net_cash_from_financing: number | string;
}

export interface CashFlowDirectResponse {
  period: PeriodInfo;
  opening_cash: number | string;
  operating_activities: CashFlowOperatingActivitiesDirect;
  investing_activities: CashFlowInvestingActivitiesDirect;
  financing_activities: CashFlowFinancingActivitiesDirect;
  net_cash_change: number | string;
  closing_cash: number | string;
  is_balanced: boolean;
  difference?: number | string;
}
