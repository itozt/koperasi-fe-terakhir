import { createSlice, PayloadAction } from '@reduxjs/toolkit';

import type {
  TrialBalanceItem,
  TrialBalanceTotals,
} from '@/helpers/utils/general_ledger/trial_balance';

interface TrialBalanceState {
  trialBalanceData: TrialBalanceItem[];
  totals: TrialBalanceTotals;
  periodStart: string;
  periodEnd: string;
}

const initialState: TrialBalanceState = {
  trialBalanceData: [],
  totals: {
    total_debit_opening: 0,
    total_credit_opening: 0,
    total_debit_movement: 0,
    total_credit_movement: 0,
    total_debit_closing: 0,
    total_credit_closing: 0,
  },
  periodStart: '',
  periodEnd: '',
};

const trialBalanceSlice = createSlice({
  name: 'trialBalance',
  initialState,
  reducers: {
    setTrialBalanceData: (
      state,
      action: PayloadAction<{
        items: TrialBalanceItem[];
        totals: TrialBalanceTotals;
        period_start: string;
        period_end: string;
      }>,
    ) => {
      state.trialBalanceData = action.payload.items;
      state.totals = action.payload.totals;
      state.periodStart = action.payload.period_start;
      state.periodEnd = action.payload.period_end;
    },
    clearTrialBalanceData: state => {
      state.trialBalanceData = [];
      state.totals = initialState.totals;
      state.periodStart = '';
      state.periodEnd = '';
    },
  },
});

export const { setTrialBalanceData, clearTrialBalanceData } =
  trialBalanceSlice.actions;
export default trialBalanceSlice.reducer;
