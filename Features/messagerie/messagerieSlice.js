import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import customFetch from "../../utils/axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getUserFromStorage } from "../user/userSlice";

// =======================
// INITIAL STATE
// =======================
const initialState = {
  messages: [],
  statuses: {},
  isLoading: false,
  loading: false,
  error: null,
  currentConversation: null,
  conversations: [],
  status: "idle", // statut du chargement de la liste des conversations
};

// =======================
// FETCH MESSAGES (REST)
// =======================
export const fetchMessages = createAsyncThunk(
  "messagerie/fetchMessages",
  async (conversationId, thunkAPI) => {
    try {
      const res = await customFetch.get(`/api/messagerie/${conversationId}`);
      return res.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Erreur fetch messages",
      );
    }
  },
);

export const updateConversationTracking = createAsyncThunk(
  "tracking/updateConversationTracking",
  async ({ conversationId, status, senderId, senderType }, thunkAPI) => {
    try {
      const storedUser = await getUserFromStorage();
      const accessToken = storedUser?.accessToken;

      await customFetch.post(
        `/api/messagerie/conversation/${conversationId}/tracking`,
        { status, senderId, senderType },
        { headers: { Authorization: `Bearer ${accessToken}` } },
      );

      return { conversationId, status };
    } catch (error) {
      console.log("Status :", error.response?.status);
      return thunkAPI.rejectWithValue(
        error.response?.data || error.response?.data?.message || error.message,
      );
    }
  },
);
// =======================
// SEND MESSAGE (REST fallback si besoin)
// =======================
export const sendMessage = createAsyncThunk(
  "messagerie/sendMessage",
  async ({ conversationId, message }, thunkAPI) => {
    try {
      const res = await customFetch.post(`/api/messagerie/send`, {
        conversationId,
        message,
      });
      return res.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Erreur send message",
      );
    }
  },
);

// Historique : une ligne par conversation (nom du client, dernier message, closed
// = mission terminée), de la plus récente à la plus ancienne.
export const fetchConversations = createAsyncThunk(
  "messagerie/fetchConversations",
  async (userId, thunkAPI) => {
    try {
      const res = await customFetch.get(
        `/api/messagerie/conversations/user/${userId}/summary`,
      );
      return res.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Erreur fetch conversations",
      );
    }
  },
);
// =======================
// SLICE
// =======================
const messagerieSlice = createSlice({
  name: "messagerie",
  initialState,
  reducers: {
    // ajouter message reçu via WebSocket
    addMessage: (state, action) => {
      state.messages.push(action.payload);
    },

    // reset chat
    clearMessages: (state) => {
      state.messages = [];
    },

    setCurrentConversation: (state, action) => {
      state.currentConversation = action.payload;
    },

    setTrackingStatus(state, action) {
      const { conversationId, status } = action.payload;
      state.statuses[conversationId] = status;
    },
  },

  extraReducers: (builder) => {
    builder

      // LISTE DES CONVERSATIONS
      .addCase(fetchConversations.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchConversations.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.conversations = action.payload || [];
      })
      .addCase(fetchConversations.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })

      // FETCH
      .addCase(fetchMessages.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchMessages.fulfilled, (state, action) => {
        state.isLoading = false;
        state.messages = action.payload;
      })
      .addCase(fetchMessages.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // SEND
      .addCase(sendMessage.fulfilled, (state, action) => {
        // optionnel: ajouter message envoyé
        state.messages.push(action.payload);
      })
      .addCase(updateConversationTracking.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateConversationTracking.fulfilled, (state, action) => {
        state.loading = false;
        const { conversationId, status } = action.payload;
        state.statuses[conversationId] = status;
      })
      .addCase(updateConversationTracking.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

// =======================
// ACTIONS
// =======================
export const {
  addMessage,
  clearMessages,
  setCurrentConversation,
  setTrackingStatus,
} = messagerieSlice.actions;

export default messagerieSlice.reducer;
