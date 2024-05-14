import { UserProps } from '@/lib/api/user';
import { createSlice } from '@reduxjs/toolkit';
import { DEFAULT_GPT_SETTINGS } from 'pages/_app';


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
        activeProject: '',
        gptSettings: {
          model: 'gpt-3.5-turbo-16k',
          temperature: 0.5,
          topP: 0.5,
          maxRetries: 10,
          dimensions: 256,
          chunkOverlap: 400,
          chunkSize: 800,
          embedModel: 'text-embedding-3-large'
        }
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
