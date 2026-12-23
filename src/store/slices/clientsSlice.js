/** clientsSlice.js - Holds the clients list. Filled from services by hydrateStore. */
import { createSlice } from "@reduxjs/toolkit";

const slice = createSlice({
  name: "clients",
  initialState: { items: [] },
  reducers: {
    setClients: (s, a) => { s.items = a.payload; },
    addClient: (s, a) => { s.items = [a.payload, ...s.items]; },
  },
});
export const { setClients, addClient } = slice.actions;
export default slice.reducer;
