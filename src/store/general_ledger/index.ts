import accountCalculationSlice from '@/store/general_ledger/account_calculation/';
import allocationSlice from '@/store/general_ledger/allocation_of_production/';
import balanceSheetSlice from '@/store/general_ledger/balance_sheet/';
import cashFlowSlice from '@/store/general_ledger/cash_flow/';
import equitySlice from '@/store/general_ledger/equity/';
import generalLedgerSlice from '@/store/general_ledger/general_ledger/';
import hppSlice from '@/store/general_ledger/hpp/';
import incomeStatementSlice from '@/store/general_ledger/income_statement/';
import trialBalanceSlice from '@/store/general_ledger/trial_balance/';

export const allGeneralLedgerReducers = {
  cashFlows: cashFlowSlice,
  hpp: hppSlice,
  incomeStatements: incomeStatementSlice,
  balanceSheets: balanceSheetSlice,
  generalLedger: generalLedgerSlice,
  equity: equitySlice,
  trialBalance: trialBalanceSlice,
  accountCalculation: accountCalculationSlice,
  allocation: allocationSlice,
};
