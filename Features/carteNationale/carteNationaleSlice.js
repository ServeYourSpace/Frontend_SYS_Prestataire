// Features/carteNationale/carteNationaleSlice.js
// Vérification de la CIN par IA : appelle POST /api/ai/cin/scan (ai-service
// via le gateway) et renvoie un objet "carte" au format qu'attend
// CarteNationaleUploadScreen : { valide, statut, message, nom, prenom,
// dateNaissance (jj-mm-aaaa), sexe (M/F), numeroCin, cinSessionToken }.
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

// "2002-03-14" -> "14-03-2002" (l'écran le remet ensuite en ISO)
const isoToCinDate = (iso) => {
  if (!iso) return "";
  const [aaaa, mm, jj] = iso.split("-");
  return `${jj}-${mm}-${aaaa}`;
};

const toCarte = (data) => {
  const base = {
    nom: data.nom || "",
    prenom: data.prenom || "",
    dateNaissance: isoToCinDate(data.dateNaissance),
    sexe: data.genre === "HOMME" ? "M" : data.genre === "FEMME" ? "F" : "",
    numeroCin: data.numeroCin || "",
    lieuNaissance: data.lieuNaissance || "",
    dateExpiration: data.dateExpiration || "",
    confiance: data.confiance,
    // Pas de jeton côté serveur pour l'instant : la CIN n'est pas encore
    // enregistrée par user-service.
    cinSessionToken: null,
  };

  let message = null;
  if (!data.estUneCin) {
    message = "Ce n'est pas une CIN marocaine lisible. Reprends les photos.";
  } else if (data.expiree) {
    message = "Cette CIN est expirée. Utilise une carte en cours de validité.";
  } else if (!data.numeroCin || !data.nom || !data.prenom) {
    message =
      "Certaines informations sont illisibles" +
      (data.problemes?.length ? ` (${data.problemes.join(", ")})` : "") +
      ". Reprends les photos, bien à plat et sans reflet.";
  }

  return message
    ? { ...base, valide: false, statut: "REJECTED", message }
    : {
        ...base,
        valide: true,
        statut: "ACCEPTED",
        message: "Identité vérifiée.",
      };
};

export const verifierCarteNationale = createAsyncThunk(
  "carteNationale/verifier",
  async ({ rectoUri, versoUri }, thunkAPI) => {
    try {
      const body = new FormData();
      body.append("recto", filePart(rectoUri, "recto"));
      if (versoUri) body.append("verso", filePart(versoUri, "verso"));

      const { data } = await customFetch.post("/api/ai/cin/scan", body, {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 60000,
      });
      return toCarte(data);
    } catch (error) {
      console.log(
        "💥 Erreur verify_cin:",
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
