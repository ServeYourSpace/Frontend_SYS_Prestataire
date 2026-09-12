// carteNationaleSlice.js
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import customFetch from "../../utils/axios";
import { getUserFromStorage } from "../user/userSlice";

const initialState = {
  isSubmitting: false,
  submitError: null,
  carte: null,
};

/**
 * Vérifie la CIN avant la création du compte.
 *
 * Envoie :
 *   - recto
 *   - verso
 *
 * Le backend retourne :
 *   - valide
 *   - statut
 *   - message
 *   - nom
 *   - prenom
 *   - dateNaissance
 *   - sexe
 *   - cinSessionToken
 */
export const verifierCarteNationale = createAsyncThunk(
  "carteNationale/verifier",
  async ({ rectoUri, versoUri }, thunkAPI) => {
    try {
      const formData = new FormData();

      const buildFilePart = (uri, label) => {
        const filename = uri?.split("/").pop() || `${label}.jpg`;

        const match = /\.(\w+)$/.exec(filename);
        const extension = match ? match[1].toLowerCase() : "jpg";

        const type =
          extension === "png"
            ? "image/png"
            : extension === "webp"
              ? "image/webp"
              : "image/jpeg";

        return {
          uri,
          name: filename,
          type,
        };
      };

      formData.append("recto", buildFilePart(rectoUri, "recto"));

      formData.append("verso", buildFilePart(versoUri, "verso"));

      const response = await customFetch.post(
        "/api/utilisateur/verify-cin",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        },
      );

      console.log("✅ Réponse verify-cin :", response.data);

      return response.data;
    } catch (error) {
      console.error(
        "❌ Erreur verify-cin :",
        error.response?.status,
        error.response?.data || error.message,
      );

      return thunkAPI.rejectWithValue(
        error.response?.data?.message ||
          error.response?.data ||
          error.message ||
          "Erreur lors de la vérification de la carte nationale.",
      );
    }
  },
);

const carteNationaleSlice = createSlice({
  name: "carteNationale",

  initialState,

  reducers: {
    resetSubmitError: (state) => {
      state.submitError = null;
    },

    resetCarteNationale: () => initialState,
  },

  extraReducers: (builder) => {
    builder

      // =====================================================
      // PENDING
      // =====================================================

      .addCase(verifierCarteNationale.pending, (state) => {
        state.isSubmitting = true;
        state.submitError = null;
      })

      // =====================================================
      // SUCCESS
      // =====================================================

      .addCase(verifierCarteNationale.fulfilled, (state, action) => {
        state.isSubmitting = false;

        state.carte = action.payload;

        // Le backend peut retourner HTTP 200 même
        // lorsque la CIN est refusée.
        if (action.payload?.valide === false) {
          state.submitError =
            action.payload.message || "Carte nationale non reconnue.";
        }
      })

      // =====================================================
      // ERROR
      // =====================================================

      .addCase(verifierCarteNationale.rejected, (state, action) => {
        state.isSubmitting = false;

        state.submitError =
          action.payload ||
          "Erreur lors de la vérification de la carte nationale.";
      });
  },
});

export const { resetSubmitError, resetCarteNationale } =
  carteNationaleSlice.actions;

export default carteNationaleSlice.reducer;
