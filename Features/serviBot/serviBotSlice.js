import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import customFetch from "../../utils/axios";

// === Async Thunk pour envoyer un message au bot ===
export const sendMessageToBot = createAsyncThunk(
  "serviBot/sendMessageToBot",
  async (message, thunkAPI) => {
    try {
      // Construction du payload JSON pour l'API
      const payload = {
        prompt: message, // Ici tu peux passer "je chercher des prestataire a casablanca"
      };

      const response = await customFetch.post("/api/servibot/chat", payload, {
        headers: { "Content-Type": "application/json" },
      });

      // On retourne l'objet contenant le message utilisateur et la réponse du bot
      return { message, botReply: response.data };
    } catch (error) {
      console.error(
        "Erreur API ServiBot:",
        error.response?.data || error.message,
      );
      return thunkAPI.rejectWithValue(error.response?.data || error.message);
    }
  },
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

        // Normaliser la réponse du bot
        let botText = "";
        if (typeof payload.botReply === "string") {
          botText = payload.botReply;
        } else if (
          payload.botReply?.content &&
          typeof payload.botReply.content === "string"
        ) {
          botText = payload.botReply.content;
        } else {
          botText = "Désolé, je n'ai pas compris."; // fallback
        }

        // Ajouter la réponse normalisée
        state.messages.push({ from: "bot", text: botText });
      })
      .addCase(sendMessageToBot.rejected, (state, { payload }) => {
        state.isLoading = false;
        state.error = payload || "Erreur lors de l'envoi du message";
      });
  },
});

export const { resetMessages } = serviBotSlice.actions;
export default serviBotSlice.reducer;
