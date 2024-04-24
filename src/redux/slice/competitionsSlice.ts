import { Project } from '@/lib/api/project';
import { createSlice } from '@reduxjs/toolkit';

export interface CompetitionsState {
  competitions: Project[];
  lastFetchDate?: string;
}

export const initialState: CompetitionsState = {
  competitions: [],
  lastFetchDate: ''
};

interface SetCompetitions {
  payload: Project[];
}

export const competitionsSlice = createSlice({
  name: 'competitions',
  initialState,
  reducers: {
    setCompetitions: (state, action: SetCompetitions) => {
      state.competitions = action.payload;
      state.lastFetchDate = new Date()?.toISOString();
    }
  }
});

export const { setCompetitions } = competitionsSlice.actions;

export default competitionsSlice.reducer;
