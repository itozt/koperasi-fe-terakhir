import { createSlice, PayloadAction } from '@reduxjs/toolkit';

import { OverheadManufactureProperty } from '@/helpers/utils/general_ledger/overheadManufacture';

interface AccountCalculationState {
  overheadData: OverheadManufactureProperty[];
}

const initialState: AccountCalculationState = {
  overheadData: [],
};

const accountCalculationSlice = createSlice({
  name: 'accountCalculation',
  initialState,
  reducers: {
    setOverheadData: (
      state,
      action: PayloadAction<OverheadManufactureProperty[]>,
    ) => {
      state.overheadData = action.payload;
    },
    clearOverheadData: state => {
      state.overheadData = [];
    },
  },
});

export const { setOverheadData, clearOverheadData } =
  accountCalculationSlice.actions;
export default accountCalculationSlice.reducer;
