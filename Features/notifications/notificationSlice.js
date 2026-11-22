import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import customFetch from "../../utils/axios"; // ton customFetch existant
import { getUserFromStorage } from "../user/userSlice";

// ── Fetch toutes les notifications ───────────────────────────────────────────
export const fetchNotifications = createAsyncThunk(
  "notifications/fetchAll",
  async (userId, { rejectWithValue }) => {
    try {
      const { data } = await customFetch.get(
        `/api/v1/notifications/user/${userId}`,
      );
      return data.sort((a, b) => new Date(b.dateEnvoi) - new Date(a.dateEnvoi));
    } catch (e) {
      return rejectWithValue(e.response?.data || "Erreur réseau");
    }
  },
);

// ── Marquer une notification comme lue ───────────────────────────────────────
export const markAsRead = createAsyncThunk(
  "notifications/markAsRead",
  async (notifId, { rejectWithValue }) => {
    try {
      await customFetch.put(`/api/v1/notifications/${notifId}/read`);
      return notifId;
    } catch (e) {
      return rejectWithValue(e.response?.data || "Erreur");
    }
  },
);

// ── Fetch détails d'une proposition ──────────────────────────────────────────
export const fetchPropositionDetails = createAsyncThunk(
  "notifications/fetchPropositionDetails",
  async (propositionId, { rejectWithValue }) => {
    try {
      const { data } = await customFetch.get(
        `/api/v1/propositions/${propositionId}/details`,
      );
      return data;
    } catch (e) {
      return rejectWithValue(e.response?.data || "Erreur");
    }
  },
);

// ── Rafraîchir les détails sans écran de chargement (prix relevé par le client) ──
export const refreshPropositionDetails = createAsyncThunk(
  "notifications/refreshPropositionDetails",
  async (propositionId, { rejectWithValue }) => {
    try {
      const { data } = await customFetch.get(
        `/api/v1/propositions/${propositionId}/details`,
      );
      return data;
    } catch (e) {
      return rejectWithValue(e.response?.data || "Erreur");
    }
  },
);

// ── Négocier un prix ──────────────────────────────────────────────────────────
export const negotiatePrice = createAsyncThunk(
  "notifications/negotiatePrice",
  async (
    { propositionId, prestataireId, nouveauPrix },
    { rejectWithValue },
  ) => {
    try {
      const { data } = await customFetch.post(
        `/api/v1/propositions/negotiate`,
        {
          propositionId: String(propositionId),
          prestataireId: String(prestataireId),
          nouveauPrix: String(nouveauPrix),
        },
      );
      return data;
    } catch (e) {
      return rejectWithValue(
        e.response?.data || "Erreur lors de la négociation",
      );
    }
  },
);

// ── Accepter une offre ────────────────────────────────────────────────────────
// export const acceptOffer = createAsyncThunk(
//   "notifications/acceptOffer",
//   async (propositionId, { rejectWithValue }) => {
//     try {
//       const { data } = await customFetch.post(
//         `/api/v1/propositions/${propositionId}/accept`,
//       );
//       return { propositionId, data };
//     } catch (e) {
//       return rejectWithValue(
//         e.response?.data || "Erreur lors de l'acceptation",
//       );
//     }
//   },
// );

// ── Augmenter le prix d'une proposition (client) ─────────────────────────────
export const augmenterPrixProposition = createAsyncThunk(
  "notifications/augmenterPrix",
  async ({ propositionId, nouveauPrix }, { rejectWithValue }) => {
    try {
      const { data } = await customFetch.put(
        `/api/v1/propositions/${propositionId}/augmenter-prix`,
        { nouveauPrix },
      );
      return data;
    } catch (e) {
      return rejectWithValue(e.response?.data || "Erreur");
    }
  },
);

// ── Prestataires notifiés (RecherchePrestatairePage) ─────────────────────────
export const fetchPrestatairesNotifies = createAsyncThunk(
  "notifications/fetchPrestatairesNotifies",
  async (propositionId, { rejectWithValue }) => {
    try {
      const { data } = await customFetch.get(
        `/api/v1/notifications/proposition/${propositionId}/prestataires`,
      );
      return data;
    } catch (e) {
      return rejectWithValue(e.response?.data || "Erreur");
    }
  },
);

export const acceptOfferPrestateur = createAsyncThunk(
  "notifications/acceptOfferPrestateur",
  async (propositionId, thunkAPI) => {
    try {
      const storedUser = await getUserFromStorage();
      const accessToken = storedUser?.accessToken;
      const prestataireId = storedUser?.userId;

      // console.log("this is the predtaaire id " + prestataireId);

      if (!accessToken) {
        return thunkAPI.rejectWithValue("Access Token introuvable");
      }
      console.log("storedUser FULL =", storedUser);
      const response = await customFetch.post(
        `/api/v1/propositions/${propositionId}/PrestateurAcceptProp`,
        {
          prestataireId: prestataireId,
        },
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      );

      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data || "Erreur lors de l'acceptation",
      );
    }
  },
);
// ─────────────────────────────────────────────────────────────────────────────
const notificationSlice = createSlice({
  name: "notifications",
  initialState: {
    list: [],
    unreadCount: 0,
    viewers: [], // prestataires qui consultent (RecherchePrestatairePage)

    // Popup temps réel
    popup: null, // { notif, propositionId } ou null

    // Détail proposition
    propositionDetail: null,
    detailLoading: false,
    detailError: null,

    // Négociation
    negotiating: false,
    negotiateError: null,
    negotiateSuccess: false,

    // Acceptation
    accepting: false,

    loading: false,
    error: null,
  },
  reducers: {
    setNotifications(state, { payload }) {
      state.list = payload;
      state.unreadCount = payload.filter((n) => !n.lue).length;
    },
    markAsReadLocal(state, { payload }) {
      const n = state.list.find((n) => n.id === payload);
      if (n) {
        n.lue = true;
        state.unreadCount = Math.max(0, state.unreadCount - 1);
      }
    },

    // Popup WebSocket entrant
    showPopup(state, { payload }) {
      state.popup = payload; // { notif, propositionId }
    },
    hidePopup(state) {
      state.popup = null;
    },
    // Réinitialise le succès de négociation (après affichage toast)
    resetNegotiateStatus(state) {
      state.negotiateSuccess = false;
      state.negotiateError = null;
    },
    // Viewers RecherchePrestatairePage
    addPrestataireRealtime(state, { payload }) {
      const exists = state.viewers.find((v) => v.id === payload.id);
      if (!exists) state.viewers.push(payload);
    },
    addOneNotification(state, { payload }) {
      state.list.unshift(payload);
      state.unreadCount += 1;
    },
    clearViewers(state) {
      state.viewers = [];
    },
  },
  extraReducers: (builder) => {
    // fetchNotifications
    builder
      .addCase(fetchNotifications.pending, (s) => {
        s.loading = true;
        s.error = null;
      })
      .addCase(fetchNotifications.fulfilled, (s, { payload }) => {
        s.loading = false;
        s.list = payload;
        s.unreadCount = payload.filter((n) => !n.lue).length;
      })
      .addCase(fetchNotifications.rejected, (s, { payload }) => {
        s.loading = false;
        s.error = payload;
      });

    // markAsRead
    builder.addCase(markAsRead.fulfilled, (s, { payload }) => {
      const n = s.list.find((n) => n.id === payload);
      if (n) {
        n.lue = true;
        s.unreadCount = Math.max(0, s.unreadCount - 1);
      }
    });

    // fetchPropositionDetails
    builder
      .addCase(fetchPropositionDetails.pending, (s) => {
        s.detailLoading = true;
        s.detailError = null;
      })
      .addCase(fetchPropositionDetails.fulfilled, (s, { payload }) => {
        s.detailLoading = false;
        s.propositionDetail = payload;
      })
      .addCase(fetchPropositionDetails.rejected, (s, { payload }) => {
        s.detailLoading = false;
        s.detailError = payload;
      })
      .addCase(refreshPropositionDetails.fulfilled, (s, { payload }) => {
        s.propositionDetail = payload;
      });

    // negotiatePrice
    builder
      .addCase(negotiatePrice.pending, (s) => {
        s.negotiating = true;
        s.negotiateError = null;
        s.negotiateSuccess = false;
      })
      .addCase(negotiatePrice.fulfilled, (s) => {
        s.negotiating = false;
        s.negotiateSuccess = true;
      })
      .addCase(negotiatePrice.rejected, (s, { payload }) => {
        s.negotiating = false;
        s.negotiateError = payload;
      });

    // acceptOffer
    builder

      .addCase(acceptOfferPrestateur.pending, (state) => {
        state.accepting = true;
        state.acceptSuccess = false;
        state.acceptError = null;
      })

      .addCase(acceptOfferPrestateur.fulfilled, (state, action) => {
        state.accepting = false;
        state.acceptSuccess = true;
      })

      .addCase(acceptOfferPrestateur.rejected, (state, action) => {
        state.accepting = false;
        state.acceptError = action.payload;
      });

    // fetchPrestatairesNotifies
    builder.addCase(fetchPrestatairesNotifies.fulfilled, (s, { payload }) => {
      s.viewers = payload;
    });
  },
});

export const {
  setNotifications,
  markAsReadLocal,
  showPopup,
  hidePopup,
  resetNegotiateStatus,
  addPrestataireRealtime,
  addOneNotification,
  clearViewers,
} = notificationSlice.actions;

export default notificationSlice.reducer;
