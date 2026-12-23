import { configureStore } from '@reduxjs/toolkit';
import PasteReducer from './redux/PasteSlice.js';

export const store = configureStore({
  reducer: {
    paste: PasteReducer,
  },
});
