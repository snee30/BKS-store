import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  category: "", // empty means show all products
};

const filterSlice = createSlice({
  name: "filters",
  initialState,
  reducers: {
    setCategory: (state, action) => {
      state.category = action.payload;
    },
    clearFilters: (state) => {
      state.category = "";
    },
  },
});

export const { setCategory, clearFilters } = filterSlice.actions;
export default filterSlice.reducer;
