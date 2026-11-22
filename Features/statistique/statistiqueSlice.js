import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import customFetch from "../../utils/axios";
import { getUserFromStorage } from "../user/userSlice";

export const fetchDashboardStats = createAsyncThunk(
  "statistique/fetchDashboardStats",
  async (date = null, thunkAPI) => {
    // console.log("🚀 fetchDashboardStats déclenché");
    try {
      const storedUser = await getUserFromStorage();
      // console.log("👤 storedUser:", storedUser);
      const accessToken = storedUser?.accessToken;
      // console.log("🔑 accessToken:", accessToken);

      if (!accessToken) {
        // console.log("❌ Pas de token !");
        return thunkAPI.rejectWithValue("Access token introuvable");
      }

      let url = "/api/statistique/dashboardPrestatair/stats";
      if (date) url += `?date=${date}`;

      // console.log("📡 Appel API:", url);
      const response = await customFetch.get(url, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      // console.log("✅ response.data:", response.data);
      return response.data;
    } catch (error) {
      console.log("💥 Erreur:", error.response?.data || error.message);
      return thunkAPI.rejectWithValue(
        error.response?.data || "Erreur lors du chargement des statistiques",
      );
    }
  },
);

const statistiqueSlice = createSlice({
  name: "statistique",
  initialState: {
    stats: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearStats(state) {
      state.stats = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboardStats.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDashboardStats.fulfilled, (state, action) => {
        state.loading = false;
        state.stats = action.payload;
      })
      .addCase(fetchDashboardStats.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearStats } = statistiqueSlice.actions;
export default statistiqueSlice.reducer;
