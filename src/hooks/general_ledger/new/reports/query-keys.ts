import type {
  AccountJournalDetailParams,
  BalanceSheetParams,
  BalanceSheetStandardParams,
  CashFlowDirectParams,
  CashFlowParams,
  EquityReportParams,
  GeneralJournalListingParams,
  GLDetailParams,
  GLSummaryParams,
  HppReportParams,
  IncomeStatementParams,
  IncomeStatementStandardParams,
  JournalTransactionReportParams,
  RealizedGainLossParams,
  TrialBalanceParams,
} from './types';

export const reportKeys = {
  all: ['gl-reports'] as const,
  glSummary: (params: GLSummaryParams) =>
    [...reportKeys.all, 'summary', params] as const,
  glDetail: (params: GLDetailParams) =>
    [...reportKeys.all, 'detail', params] as const,
  trialBalance: (params: TrialBalanceParams) =>
    [...reportKeys.all, 'trial-balance', params] as const,
  balanceSheet: (params: BalanceSheetParams) =>
    [...reportKeys.all, 'balance-sheet', params] as const,
  balanceSheetStandard: (params: BalanceSheetStandardParams) =>
    [...reportKeys.all, 'balance-sheet-standard', params] as const,
  incomeStatement: (params: IncomeStatementParams) =>
    [...reportKeys.all, 'income-statement', params] as const,
  incomeStatementStandard: (params: IncomeStatementStandardParams) =>
    [...reportKeys.all, 'income-statement-standard', params] as const,
  cashFlow: (params: CashFlowParams) =>
    [...reportKeys.all, 'cash-flow', params] as const,
  cashFlowDirect: (params: CashFlowDirectParams) =>
    [...reportKeys.all, 'cash-flow-direct', params] as const,
  journalTransactions: (params: JournalTransactionReportParams) =>
    [...reportKeys.all, 'transactions', params] as const,
  generalJournalListing: (params: GeneralJournalListingParams) =>
    [...reportKeys.all, 'manual-journals', params] as const,
  accountJournalDetail: (params: AccountJournalDetailParams) =>
    [...reportKeys.all, 'account-journal-detail', params] as const,
  realizedGainLoss: (params: RealizedGainLossParams) =>
    [...reportKeys.all, 'realized-gain-loss', params] as const,
  hppReport: (params: HppReportParams) =>
    [...reportKeys.all, 'hpp', params] as const,
  equityReport: (params: EquityReportParams) =>
    [...reportKeys.all, 'equity', params] as const,
};
