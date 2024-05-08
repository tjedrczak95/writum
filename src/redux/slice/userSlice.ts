import { UserProps } from '@/lib/api/user';
import { createSlice } from '@reduxjs/toolkit';
import { BSON } from 'bson';


export interface UserState {
  user: UserProps;
  lastFetchDate?: string;
}

export const initialState: UserState = {
  user: {
    email: '',
    id: '',
    name: '',
    _id: '',
    image: '',
    settings: {
        activeCompetition: '',
        activeProject: ''
    },
    username: '',
    verified: false
  },
  lastFetchDate: ''
};

interface SetUser {
  payload: UserProps;
}

export const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setUser: (state, action: SetUser) => {
      state.user = action.payload;
      state.lastFetchDate = new Date()?.toISOString();
    }
  }
});

export const { setUser } = userSlice.actions;

export default userSlice.reducer;
