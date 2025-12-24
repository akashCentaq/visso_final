import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '../store';

interface ExampleState {
  value: number;
  isLoading: boolean;
}

const initialState: ExampleState = {
  value: 0,
  isLoading: false,
};

export const exampleSlice = createSlice({
  name: 'example',
  initialState,
  reducers: {
    increment: (state) => {
      state.value += 1;
    },
    decrement: (state) => {
      state.value -= 1;
    },
    incrementByAmount: (state, action: PayloadAction<number>) => {
      state.value += action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
  },
});

export const { increment, decrement, incrementByAmount, setLoading } = exampleSlice.actions;

// Selectors
export const selectValue = (state: RootState) => state.example.value;
export const selectIsLoading = (state: RootState) => state.example.isLoading;

export default exampleSlice.reducer;