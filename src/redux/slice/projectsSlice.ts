import { Project } from '@/lib/api/project';
import { createSlice } from '@reduxjs/toolkit';

export interface ProjectsState {
  projects: Project[];
  lastFetchDate?: string;
}

export const initialState: ProjectsState = {
  projects: [],
  lastFetchDate: ''
};

interface SetProjects {
  payload: Project[];
}

export const projectsSlice = createSlice({
  name: 'projects',
  initialState,
  reducers: {
    setProjects: (state, action: SetProjects) => {
      state.projects = action.payload;
      state.lastFetchDate = new Date()?.toISOString();
    }
  },
});

export const { setProjects } = projectsSlice.actions;

export default projectsSlice.reducer;
