// Features/carteNationale/carteNationaleSlice.js
// Vérification de la CIN par IA via user-service (POST /api/utilisateur/verify-cin),
// qui garde les photos pour les enregistrer à l'inscription.
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import customFetch from "../../utils/axios";

const filePart = (uri, name) => {
  const ext = (uri.split(".").pop() || "jpg").split("?")[0].toLowerCase();
  const type =
    ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg";
  return {
    uri,
    name: `${name}.${ext === "jpg" || ext === "jpeg" || ext === "png" || ext === "webp" ? ext : "jpg"}`,
    type,
  };
};

// Même contrat que le monolithe : POST /api/utilisateur/verify-cin renvoie
// { valide, statut (ACCEPTED | RETAKE_PHOTO | REJECTED), message, nom, prenom,
//   dateNaissance (jj-mm-aaaa), sexe (M/F), numeroCin, cinSessionToken }.
// Le cinSessionToken est ensuite envoyé à l'inscription (addUtilisateur) :
// user-service enregistre alors le recto et le verso pour ce compte.
export const verifierCarteNationale = createAsyncThunk(
  "carteNationale/verifier",
  async ({ rectoUri, versoUri }, thunkAPI) => {
    try {
      const body = new FormData();
      body.append("recto", filePart(rectoUri, "recto"));
      if (versoUri) body.append("verso", filePart(versoUri, "verso"));

      const { data } = await customFetch.post(
        "/api/utilisateur/verify-cin",
        body,
        {
          headers: { "Content-Type": "multipart/form-data" },
          timeout: 60000,
        },
      );
      return data;
    } catch (error) {
      console.log(
        "💥 Erreur verify-cin:",
        error?.response?.status,
        error?.response?.data || error.message,
      );
      return thunkAPI.rejectWithValue(
        error?.response?.data?.message ||
          "Impossible d'analyser la carte. Vérifie ta connexion et réessaie.",
      );
    }
  },
);

const initialState = {
  isSubmitting: false,
  submitError: null,
  carte: null,
};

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
      .addCase(verifierCarteNationale.pending, (state) => {
        state.isSubmitting = true;
        state.submitError = null;
        state.carte = null;
      })
      .addCase(verifierCarteNationale.fulfilled, (state, { payload }) => {
        state.isSubmitting = false;
        state.carte = payload;
      })
      .addCase(verifierCarteNationale.rejected, (state, { payload }) => {
        state.isSubmitting = false;
        state.submitError = payload;
      });
  },
});

export const { resetSubmitError, resetCarteNationale } =
  carteNationaleSlice.actions;
export default carteNationaleSlice.reducer;
