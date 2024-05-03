import { createSlice } from '@reduxjs/toolkit';
import { OpenAI } from 'llamaindex';

export interface GptSettingsState {
  gptSettings: Partial<OpenAI>;
}

export const initialState: GptSettingsState = {
  gptSettings: {
    model: 'gpt-4-turbo',
    temperature: 0.6,
    maxTokens: 50,
    topP: 0.8,
    timeout: 10
  }
};

interface SetGptSettings {
  payload: Partial<OpenAI>;
}

export const gptSettingsSlice = createSlice({
  name: 'gptSettings',
  initialState,
  reducers: {
    setGptSettings: (state, action: SetGptSettings) => {
      state.gptSettings = { ...action.payload };
    }
  }
});

export const { setGptSettings } = gptSettingsSlice.actions;

export default gptSettingsSlice.reducer;
