import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import customFetch from "../../utils/axios";
import { getUserFromStorage } from "../user/userSlice";

// ================= INITIAL STATE =================

const initialState = {
  propositions: [],
  isLoading: false,
  success: false,
  error: null,
};

// ================= CREATE PROPOSITION =================

export const createProposition = createAsyncThunk(
  "propositions/createProposition",
  async (payload, thunkAPI) => {
    try {
      const storedUser = await getUserFromStorage();
      const accessToken = storedUser?.accessToken;

      const response = await customFetch.post(
        "/api/v1/propositions/create",
        payload,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
        },
      );

      return response.data;
    } catch (error) {
      console.log(
        "Erreur createProposition :",
        error?.response?.data || error.message,
      );

      return thunkAPI.rejectWithValue(
        error?.response?.data || "Erreur lors de l'envoi de la proposition",
      );
    }
  },
);

// ================= SLICE =================

const propositionSlice = createSlice({
  name: "propositions",
  initialState,
  reducers: {
    resetPropositionState: (state) => {
      state.isLoading = false;
      state.success = false;
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder

      // ===== CREATE PROPOSITION =====

      .addCase(createProposition.pending, (state) => {
        state.isLoading = true;
        state.success = false;
        state.error = null;
      })

      .addCase(createProposition.fulfilled, (state, action) => {
        state.isLoading = false;
        state.success = true;

        state.propositions.push(action.payload);
      })

      .addCase(createProposition.rejected, (state, action) => {
        state.isLoading = false;
        state.success = false;
        state.error = action.payload;

        console.log("Erreur Redux proposition :", action.payload);
      });
  },
});

export const { resetPropositionState } = propositionSlice.actions;

export default propositionSlice.reducer;
