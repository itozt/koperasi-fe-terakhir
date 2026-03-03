import { createSlice, PayloadAction } from '@reduxjs/toolkit';

import { AllocationItem } from '@/helpers/utils/general_ledger/allocation';

interface AllocationState {
  allocations: AllocationItem[];
}

const initialState: AllocationState = {
  allocations: [],
};

const allocationSlice = createSlice({
  name: 'allocation',
  initialState,
  reducers: {
    setAllocations: (state, action: PayloadAction<AllocationItem[]>) => {
      state.allocations = action.payload;
    },
    addAllocation: (state, action: PayloadAction<AllocationItem>) => {
      state.allocations.push(action.payload);
    },
    removeAllocation: (state, action: PayloadAction<number>) => {
      // Assuming action.payload is index for now, or use id if available
      state.allocations.splice(action.payload, 1);
    },
    clearAllocations: state => {
      state.allocations = [];
    },
  },
});

export const {
  setAllocations,
  addAllocation,
  removeAllocation,
  clearAllocations,
} = allocationSlice.actions;
export default allocationSlice.reducer;
