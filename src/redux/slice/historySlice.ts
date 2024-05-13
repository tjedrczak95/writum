import { createSlice } from '@reduxjs/toolkit';
import { BSON } from 'bson';

export interface Message {
    content: string;
    role: string;
  }

export interface History {
    _id?: BSON.ObjectId | string;
    userId: string;
    messages: Message[];
    date: string;
    messagesBefore: number;
    projectId: string;
    competitionId: string;
  }

export interface HistoryState {
  history: History[];
  lastFetchDate?: string;
}

export const initialState: HistoryState = {
  history: [],
  lastFetchDate: ''
};

interface SetHistory {
  payload: History[];
}

export const historySlice = createSlice({
  name: 'history',
  initialState,
  reducers: {
    setHistory: (state, action: SetHistory) => {
      state.history = action.payload;
      state.lastFetchDate = new Date()?.toISOString();
    }
  },
});

export const { setHistory } = historySlice.actions;

export default historySlice.reducer;
