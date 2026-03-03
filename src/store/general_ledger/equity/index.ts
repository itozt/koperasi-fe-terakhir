import { createSlice, PayloadAction } from '@reduxjs/toolkit';

import { InputEquityProperty } from '@/helpers/utils/general_ledger/equityReport';

interface equityData {
  total_equity_in_initial_period: number;
  income_statement: number;
  investment_in_period: number;
  withdrawal_in_period: number;
  total_increasing_equity: number;
  total_equity_in_final_period: number;
  periods: InputEquityProperty;
}

interface InitialState {
  equityData: equityData;
}

const initialStateEquity: InitialState = {
  equityData: {
    total_equity_in_initial_period: 0,
    income_statement: 0,
    investment_in_period: 0,
    withdrawal_in_period: 0,
    total_increasing_equity: 0,
    total_equity_in_final_period: 0,
    periods: {
      start_date: null,
      end_date: null,
    },
  },
};

const equitySlice = createSlice({
  name: 'equity',
  initialState: initialStateEquity,
  reducers: {
    setEquityData: (state, action: PayloadAction<equityData>) => {
      state.equityData = action.payload;
    },
  },
});

export const { setEquityData } = equitySlice.actions;

export default equitySlice.reducer;
