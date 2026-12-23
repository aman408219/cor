/** projectsSlice.js */
import { createSlice } from "@reduxjs/toolkit";

const slice = createSlice({
  name: "projects",
  initialState: { items: [], loading: false },
  reducers: { setProjects: (s, a) => { s.items = a.payload; s.loading = false; }, addProject: (s, a) => { s.items = [a.payload, ...s.items]; }, setLoading: (s, a) => { s.loading = a.payload; } },
});
export const { setProjects, addProject, setLoading } = slice.actions;
export default slice.reducer;
