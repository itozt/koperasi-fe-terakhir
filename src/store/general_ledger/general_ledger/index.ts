import { createSlice, PayloadAction } from '@reduxjs/toolkit';

import type { InputGeneralLedgerProperty } from '@/helpers/utils/general_ledger/general_ledger';

interface Transaction {
  date: string;
  journal_code: string;
  description: string;
  debit: number;
  credit: number;
  balance: number;
}

export interface LedgerEntry {
  coa_id: number;
  coa_number: string;
  coa_name: string;
  normal_balance: string;
  opening_balance: number;
  transactions: Transaction[];
  closing_balance: number;
}

interface InitialState {
  generalLedgerData: LedgerEntry[];
  period: InputGeneralLedgerProperty;
}

const initialStateGeneralLedger: InitialState = {
  generalLedgerData: [],
  period: {
    start_date: null,
    end_date: null,
    coa_id: null,
  },
};

const generalLedgerSlice = createSlice({
  name: 'generalLedger',
  initialState: initialStateGeneralLedger,
  reducers: {
    setGeneralLedgerData: (state, action: PayloadAction<LedgerEntry[]>) => {
      state.generalLedgerData = action.payload;
    },
    setGeneralLedgerPeriod: (
      state,
      action: PayloadAction<InputGeneralLedgerProperty>,
    ) => {
      state.period = action.payload;
    },
  },
});

export const { setGeneralLedgerData, setGeneralLedgerPeriod } =
  generalLedgerSlice.actions;
export default generalLedgerSlice.reducer;
