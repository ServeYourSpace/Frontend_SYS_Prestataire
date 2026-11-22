import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Appearance } from "react-native";

const STORAGE_KEY = "@servespace_theme_mode";

/**
 * Charge le mode enregistré par l'utilisateur ("system" par défaut)
 * À appeler une seule fois, au démarrage de l'app (voir ThemeSync.js)
 */
export const loadThemeMode = createAsyncThunk(
  "theme/loadThemeMode",
  async () => {
    try {
      const saved = await AsyncStorage.getItem(STORAGE_KEY);
      return saved || "system";
    } catch (e) {
      return "system";
    }
  },
);

/**
 * Change le mode choisi par l'utilisateur et le persiste sur l'appareil
 * mode: "system" | "light" | "dark"
 */
export const setThemeMode = createAsyncThunk(
  "theme/setThemeMode",
  async (mode) => {
    await AsyncStorage.setItem(STORAGE_KEY, mode);
    return mode;
  },
);

const initialState = {
  mode: "system", // choix explicite de l'utilisateur
  systemScheme: Appearance.getColorScheme() || "light", // ce que dit l'OS en direct
  hydrated: false, // true une fois la valeur sauvegardée relue depuis le disque
};

const themeSlice = createSlice({
  name: "theme",
  initialState,
  reducers: {
    // Mis à jour par l'écouteur Appearance (voir ThemeSync.js)
    setSystemScheme: (state, action) => {
      state.systemScheme = action.payload || "light";
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadThemeMode.fulfilled, (state, action) => {
        state.mode = action.payload;
        state.hydrated = true;
      })
      .addCase(setThemeMode.fulfilled, (state, action) => {
        state.mode = action.payload;
      });
  },
});

export const { setSystemScheme } = themeSlice.actions;

// Thème réellement appliqué à l'écran (résout "system" -> "light"/"dark")
export const selectResolvedScheme = (state) =>
  state.theme.mode === "system" ? state.theme.systemScheme : state.theme.mode;

export const selectThemeMode = (state) => state.theme.mode;

export default themeSlice.reducer;
