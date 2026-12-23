import { createSlice } from "@reduxjs/toolkit";

const slice = createSlice({
  name: "notifications",
  initialState: { items: [], loading: false },
  reducers: { setNotifications: (s, a) => { s.items = a.payload; s.loading = false; } },
});
export const { setNotifications } = slice.actions;
export default slice.reducer;
