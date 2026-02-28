import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import customFetch from "../../utils/axios";

// === Async Thunk pour envoyer un message au bot ===
export const sendMessageToBot = createAsyncThunk(
  "serviBot/sendMessageToBot",
  async (message, thunkAPI) => {
    try {
      const response = await customFetch.post(
        "/api/servibot/dbAnswer",
        message,
        {
          headers: { "Content-Type": "application/json" },
        }
      );
      return { message, botReply: response.data };
    } catch (error) {
      console.error(
        "Erreur API ServiBot:",
        error.response?.data || error.message
      );
      return thunkAPI.rejectWithValue(error.response?.data || error.message);
    }
  }
);

// === Slice ServiBot ===
const serviBotSlice = createSlice({
  name: "serviBot",
  initialState: {
    messages: [], // tableau { from: "user"|"bot", text: string }
    isLoading: false,
    error: null,
  },
  reducers: {
    resetMessages: (state) => {
      state.messages = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(sendMessageToBot.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(sendMessageToBot.fulfilled, (state, { payload }) => {
        state.isLoading = false;
        // Ajouter le message utilisateur
        state.messages.push({ from: "user", text: payload.message });
        // Ajouter la réponse du bot
        state.messages.push({ from: "bot", text: payload.botReply });
      })
      .addCase(sendMessageToBot.rejected, (state, { payload }) => {
        state.isLoading = false;
        state.error = payload || "Erreur lors de l'envoi du message";
      });
  },
});

export const { resetMessages } = serviBotSlice.actions;
export default serviBotSlice.reducer;
