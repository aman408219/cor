/** ghlSlice.js */
import { createSlice } from "@reduxjs/toolkit";

const slice = createSlice({
  name: "ghl",
  initialState: { config: null, syncLog: [], loading: false },
  reducers: { setConfig: (s, a) => { s.config = a.payload; }, setSyncLog: (s, a) => { s.syncLog = a.payload; }, setLoading: (s, a) => { s.loading = a.payload; } },
});
export const { setConfig, setSyncLog, setLoading } = slice.actions;
export default slice.reducer;
