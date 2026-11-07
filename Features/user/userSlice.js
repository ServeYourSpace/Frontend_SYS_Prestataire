import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import customFetch from "../../utils/axios";
import { jwtDecode } from "jwt-decode";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const addUserToStorage = async (user) => {
  try {
    await AsyncStorage.setItem("user", JSON.stringify(user));
  } catch (error) {
    console.error("Erreur lors de l'ajout à AsyncStorage", error);
  }
};

export const removeUserFromStorage = async () => {
  try {
    await AsyncStorage.removeItem("user");
  } catch (error) {
    console.error("Erreur lors de la suppression d'AsyncStorage", error);
  }
};

export const getUserFromStorage = async () => {
  try {
    const result = await AsyncStorage.getItem("user");
    return result ? JSON.parse(result) : null;
  } catch (error) {
    console.error("Erreur lors de la récupération depuis AsyncStorage", error);
    return null;
  }
};

const initialState = {
  isLoading: true,
  user: null,
  allServices: null,
  prestateurServices: [],
  userInfos: null,
  googleUser: null,
  error: null,
  isFinalUser: false,
  isGoogleLogin: false,
  profile: null,
  clientAccepted: null,
  objectifJour: null,

  // AJOUTER ICI
  solde: null,
  debitMessage: null,
  message: null,
  loading: false,
  passwordResetStatus: "idle", // "idle" | "loading" | "succeeded" | "failed"
  passwordResetError: null,
};
// export const signUpUser = createAsyncThunk(
//   "user/signUpUser",
//   async ({ user, imageUri }, thunkAPI) => {
//     try {
//       const formData = new FormData();

//       const { cinSessionToken, ...userWithoutToken } = user;

//       formData.append("utilisateur", JSON.stringify(userWithoutToken));

//       if (cinSessionToken) {
//         formData.append("cinSessionToken", cinSessionToken);
//       }

//       if (imageUri) {
//         const filename = imageUri.split("/").pop();
//         const match = /\.(\w+)$/.exec(filename);
//         const type = match ? `image/${match[1]}` : `image`;
//         formData.append("userImage", { uri: imageUri, name: filename, type });
//       }

//       const resp = await customFetch.post(
//         "/api/utilisateur/addUtilisateur",
//         formData,
//         { headers: { "Content-Type": "multipart/form-data" } },
//       );
//       return resp.data;
//     } catch (error) {
//       console.error(
//         "Erreur API signup:",
//         error.response?.data || error.message,
//       );
//       const errorMessage =
//         error.response?.data?.message ||
//         error.response?.data?.error ||
//         error.message ||
//         "Erreur lors de l'inscription";
//       return thunkAPI.rejectWithValue(errorMessage);
//     }
//   },
// );

// export const signUpUser = createAsyncThunk(
//   "user/signUpUser",
//   async ({ user, imageUri }, thunkAPI) => {
//     try {
//       const formData = new FormData();

//       // Extraire cinSessionToken du reste de l'objet user
//       const { cinSessionToken, ...userWithoutToken } = user;

//       formData.append("utilisateur", JSON.stringify(userWithoutToken));

//       if (cinSessionToken) {
//         formData.append("cinSessionToken", cinSessionToken);
//       }

//       if (imageUri) {
//         const filename = imageUri.split("/").pop();
//         const match = /\.(\w+)$/.exec(filename);
//         const type = match ? `image/${match[1]}` : `image`;
//         formData.append("userImage", { uri: imageUri, name: filename, type });
//       }

//       const resp = await customFetch.post(
//         "/api/utilisateur/addUtilisateur",
//         formData,
//         { headers: { "Content-Type": "multipart/form-data" } },
//       );
//       return resp.data;
//     } catch (error) {
//       console.error(
//         "Erreur API signup:",
//         error.response?.data || error.message,
//       );
//       const errorMessage =
//         error.response?.data?.message ||
//         error.response?.data?.error ||
//         error.message ||
//         "Erreur lors de l'inscription";
//       return thunkAPI.rejectWithValue(errorMessage);
//     }
//   },
// );

export const signUpUser = createAsyncThunk(
  "user/signUpUser",
  async ({ user, imageUri }, thunkAPI) => {
    try {
      const formData = new FormData();

      const { cinSessionToken, ...userWithoutToken } = user;

      formData.append("utilisateur", JSON.stringify(userWithoutToken));

      if (cinSessionToken) {
        formData.append("cinSessionToken", cinSessionToken);
      }

      if (imageUri) {
        const filename = imageUri.split("/").pop();
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : `image`;
        formData.append("userImage", { uri: imageUri, name: filename, type });
      }

      const resp = await customFetch.post(
        "/api/utilisateur/addUtilisateur",
        formData,
        { headers: { "Content-Type": "multipart/form-data" } },
      );
      return resp.data;
    } catch (error) {
      console.error(
        "Erreur API signup:",
        error.response?.data || error.message,
      );

      // Le backend renvoie une STRING brute dans le body, pas un objet JSON
      const errorMessage =
        typeof error.response?.data === "string"
          ? error.response.data
          : error.response?.data?.message ||
            error.response?.data?.error ||
            error.message ||
            "Erreur lors de l'inscription";

      return thunkAPI.rejectWithValue(errorMessage);
    }
  },
);

// password forgot
export const forgotPassword = createAsyncThunk(
  "user/forgotPassword",
  async (email, thunkAPI) => {
    try {
      const resp = await customFetch.post("/api/auth/password/forgot", {
        email,
      });
      return resp.data;
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Erreur lors de l'envoi";
      return thunkAPI.rejectWithValue(errorMessage);
    }
  },
);

export const verifyTempPassword = createAsyncThunk(
  "user/verifyTempPassword",
  async ({ email, tempPassword }, thunkAPI) => {
    try {
      const resp = await customFetch.post("/api/auth/password/verify-temp", {
        email,
        tempPassword,
      });
      return resp.data;
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Mot de passe provisoire invalide";
      return thunkAPI.rejectWithValue(errorMessage);
    }
  },
);

export const resetPassword = createAsyncThunk(
  "user/resetPassword",
  async ({ email, tempPassword, newPassword }, thunkAPI) => {
    try {
      const resp = await customFetch.post("/api/auth/password/reset", {
        email,
        tempPassword,
        newPassword,
      });
      return resp.data;
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Erreur lors de la réinitialisation";
      return thunkAPI.rejectWithValue(errorMessage);
    }
  },
);

// export const signUpUser = createAsyncThunk(
//   "user/signUpUser",
//   async ({ user, imageUri }, thunkAPI) => {
//     try {
//       const formData = new FormData();

//       // 👇 extraire cinSessionToken du reste
//       const { cinSessionToken, ...userWithoutToken } = user;

//       formData.append("utilisateur", JSON.stringify(userWithoutToken));

//       if (cinSessionToken) {
//         formData.append("cinSessionToken", cinSessionToken);
//       }

//       if (imageUri) {
//         const filename = imageUri.split("/").pop();
//         const match = /\.(\w+)$/.exec(filename);
//         const type = match ? `image/${match[1]}` : `image`;
//         formData.append("userImage", { uri: imageUri, name: filename, type });
//       }

//       const resp = await customFetch.post(
//         "/api/utilisateur/addUtilisateur",
//         formData,
//         { headers: { "Content-Type": "multipart/form-data" } }, // 👈 remis
//       );
//       return resp.data;
//     } catch (error) {
//       console.error(
//         "Erreur API signup:",
//         error.response?.data || error.message,
//       );
//       const errorMessage =
//         error.response?.data?.message ||
//         error.response?.data?.error ||
//         error.message ||
//         "Erreur lors de l'inscription";
//       return thunkAPI.rejectWithValue(errorMessage);
//     }
//   },
// );

export const loginUser = createAsyncThunk(
  "user/loginUser",
  async (user, thunkAPI) => {
    try {
      const resp = await customFetch.post("/auth/login/prestataire", user);
      return resp.data;
    } catch (error) {
      console.error("Erreur API login:", error.response?.data || error.message);
      const errorMessage =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Erreur de connexion";
      return thunkAPI.rejectWithValue(errorMessage);
    }
  },
);

export const fetchUser = createAsyncThunk(
  "user/fetchUser",
  async (_, thunkAPI) => {
    try {
      const storedUser = await getUserFromStorage();
      const userId = storedUser?.userId;
      const accessToken = storedUser?.accessToken;

      if (!userId || !accessToken) {
        return thunkAPI.rejectWithValue("User ID ou Access Token introuvable");
      }

      const resp = await customFetch.get(
        `/api/utilisateur/user-info?idUtilisateur=${userId}`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
          withCredentials: true,
        },
      );
      return resp.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.msg || "Erreur fetch user",
      );
    }
  },
);

// Mise à jour du profil (nom, prénom, téléphone, ville, genre)
// → PUT /api/users/{id} (user-service, via la gateway)
export const updateUserProfile = createAsyncThunk(
  "user/updateUserProfile",
  async (profile, thunkAPI) => {
    try {
      const storedUser = await getUserFromStorage();
      const userId = storedUser?.userId;
      const accessToken = storedUser?.accessToken;

      if (!userId || !accessToken) {
        return thunkAPI.rejectWithValue("User ID ou Access Token introuvable");
      }

      const resp = await customFetch.put(`/api/users/${userId}`, profile, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      // Recharge user-info pour que ProfileScreen affiche les nouvelles valeurs
      await thunkAPI.dispatch(fetchUser());
      return resp.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message ||
          error.response?.data?.msg ||
          "Erreur mise à jour du profil",
      );
    }
  },
);

export const saveObjectifJour = createAsyncThunk(
  "user/saveObjectifJour",
  async (montant, thunkAPI) => {
    try {
      const storedUser = await getUserFromStorage();
      const accessToken = storedUser?.accessToken;
      if (!accessToken) return thunkAPI.rejectWithValue("Token introuvable");

      await customFetch.post(
        "/api/utilisateur/objectif",
        { montant },
        { headers: { Authorization: `Bearer ${accessToken}` } },
      );
      console.log("this is " + montant);

      return montant; // ← on retourne le montant car le backend renvoie 200 vide
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data || "Erreur");
    }
  },
);

export const getPrestateurServices = createAsyncThunk(
  "prestateur/getServices",
  async (_, { rejectWithValue }) => {
    const storedUser = await getUserFromStorage();
    const userId = storedUser?.userId;
    const accessToken = storedUser?.accessToken;
    try {
      const response = await customFetch.get(
        `/api/utilisateur/${userId}/services`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
          withCredentials: true,
        },
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Error fetching services");
    }
  },
);

export const fetchClientAccepted = createAsyncThunk(
  "user/fetchClientAccepted",
  async (idClientAccepted, thunkAPI) => {
    const storedUser = await getUserFromStorage();
    const accessToken = storedUser?.accessToken;
    try {
      const resp = await customFetch.get(
        `/api/utilisateur/user-info?idUtilisateur=${idClientAccepted}`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
          withCredentials: true,
        },
      );
      console.log("Client accepté :", resp.data);
      return resp.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.msg || "Erreur fetch user",
      );
    }
  },
);

export const fetchSolde = createAsyncThunk(
  "solde/fetchSolde",
  async (idPrestateur, thunkAPI) => {
    try {
      const storedUser = await getUserFromStorage();
      const accessToken = storedUser?.accessToken;

      if (!accessToken) {
        return thunkAPI.rejectWithValue("Access token introuvable");
      }

      const response = await customFetch.get(
        `/api/utilisateur/solde?idPrestateur=${idPrestateur}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      );

      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data || "Erreur lors de la récupération du solde",
      );
    }
  },
);

export const debiterSolde = createAsyncThunk(
  "solde/debiterSolde",
  async ({ idPrestateur, prixMission }, thunkAPI) => {
    try {
      const storedUser = await getUserFromStorage();
      const accessToken = storedUser?.accessToken;

      if (!accessToken) {
        return thunkAPI.rejectWithValue("Access token introuvable");
      }

      const response = await customFetch.post(
        `/api/utilisateur/debiterSolde?idPrestateur=${idPrestateur}&prixMission=${prixMission}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      );

      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data || "Erreur lors du débit du solde",
      );
    }
  },
);

export const checkSolde = createAsyncThunk(
  "solde/checkSolde",
  async ({ idPrestateur, prixMission }, thunkAPI) => {
    try {
      const storedUser = await getUserFromStorage();
      const accessToken = storedUser?.accessToken;

      if (!accessToken) {
        return thunkAPI.rejectWithValue("Access token introuvable");
      }

      const response = await customFetch.get("/api/utilisateur/checkSolde", {
        params: {
          idPrestateur,
          prixMission,
        },
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data || "Erreur lors de la vérification du solde",
      );
    }
  },
);

export const alimenterSolde = createAsyncThunk(
  "solde/alimenterSolde",
  async ({ idPrestateur, montant }, thunkAPI) => {
    try {
      const storedUser = await getUserFromStorage();
      const accessToken = storedUser?.accessToken;

      if (!accessToken) {
        return thunkAPI.rejectWithValue("Access token introuvable");
      }

      const response = await customFetch.post(
        "/api/utilisateur/alimenterSolde",
        null,
        {
          params: {
            idPrestateur,
            montant,
          },
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      );

      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data || "Erreur lors de l'alimentation du solde",
      );
    }
  },
);

const userSlice = createSlice({
  name: "user",
  solde: null,
  debitMessage: null,
  loading: false,
  error: null,
  initialState,
  reducers: {
    logoutUser: (state) => {
      state.user = null;
      state.userInfos = null;
      state.isFinalUser = false;
      state.objectifJour = null; // ← reset au logout
      removeUserFromStorage();
    },
    setGoogleLogin: (state) => {
      state.isGoogleLogin = true;
    },
    setNormalLogin: (state) => {
      state.isGoogleLogin = false;
    },
    resetError: (state) => {
      state.error = null;
    },
    clearSolde(state) {
      state.solde = null;
      state.debitMessage = null;
      state.error = null;
    },
    clearCheckSolde(state) {
      state.message = null;
      state.error = null;
    },
    clearAlimenterSolde(state) {
      state.message = null;
      state.error = null;
    },
    setSolde(state, action) {
      // Reçoit directement la nouvelle valeur poussée par le WebSocket
      state.solde = action.payload;
    },
    resetPasswordResetStatus: (state) => {
      state.passwordResetStatus = "idle";
      state.passwordResetError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // LOGIN
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(loginUser.fulfilled, (state, { payload }) => {
        const { accessToken } = payload;
        const decodedToken = jwtDecode(accessToken);
        const user = {
          nom: decodedToken.sub,
          roles: decodedToken.scope,
          userId: decodedToken.userId,
          accessToken: accessToken,
        };
        state.isLoading = false;
        state.user = user;
        state.isFinalUser = Array.isArray(user.roles)
          ? user.roles.includes("USER")
          : String(user.roles).includes("USER");
        addUserToStorage(user);
        console.log(`Connexion réussie : ${user.nom}`);
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
        console.error("Erreur de login :", action.payload);
      })

      // SIGNUP
      .addCase(signUpUser.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(signUpUser.fulfilled, (state) => {
        state.isLoading = false;
        console.log("Inscription réussie");
      })
      .addCase(signUpUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
        console.error("Erreur lors de l'inscription :", action.payload);
      })

      // FETCH USER
      .addCase(fetchUser.pending, (state) => {
        state.isLoading = true;
        state.error = false;
        state.message = "";
      })
      .addCase(fetchUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.userInfos = action.payload;
      })
      .addCase(fetchUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = true;
        state.message = action.payload || "Erreur inconnue";
      })

      // FETCH CLIENT ACCEPTED
      .addCase(fetchClientAccepted.pending, (state) => {
        state.isLoading = true;
        state.error = false;
        state.message = "";
      })
      .addCase(fetchClientAccepted.fulfilled, (state, action) => {
        state.isLoading = false;
        state.clientAccepted = action.payload;
        state.isFinalUser = action.payload.typeUtilisateur === "PRESTATEUR";
      })
      .addCase(fetchClientAccepted.rejected, (state, action) => {
        state.isLoading = false;
        state.error = true;
        state.message = action.payload || "Erreur inconnue";
      })

      // GET PRESTATEUR SERVICES
      .addCase(getPrestateurServices.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getPrestateurServices.fulfilled, (state, action) => {
        state.isLoading = false;
        state.prestateurServices = action.payload;
      })
      .addCase(getPrestateurServices.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || "Erreur inconnue";
      })

      // SAVE OBJECTIF JOUR ← AJOUTÉ
      .addCase(saveObjectifJour.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(saveObjectifJour.fulfilled, (state, action) => {
        state.isLoading = false;
        console.log(action.payload);

        state.objectifJour = action.payload; // le montant retourné
      })
      .addCase(saveObjectifJour.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
        console.error("Erreur saveObjectifJour:", action.payload);
      })
      .addCase(fetchSolde.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSolde.fulfilled, (state, action) => {
        state.loading = false;
        state.solde = action.payload;
      })
      .addCase(fetchSolde.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // ========= DEBIT =========
      .addCase(debiterSolde.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(debiterSolde.fulfilled, (state, action) => {
        state.loading = false;
        state.debitMessage = action.payload;
      })
      .addCase(debiterSolde.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(checkSolde.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(checkSolde.fulfilled, (state, action) => {
        state.loading = false;
        state.message = action.payload;
      })
      .addCase(checkSolde.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(alimenterSolde.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(alimenterSolde.fulfilled, (state, action) => {
        state.loading = false;
        state.message = action.payload;
      })
      .addCase(alimenterSolde.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      }) // FORGOT PASSWORD
      .addCase(forgotPassword.pending, (state) => {
        state.passwordResetStatus = "loading";
        state.passwordResetError = null;
      })
      .addCase(forgotPassword.fulfilled, (state) => {
        state.passwordResetStatus = "succeeded";
      })
      .addCase(forgotPassword.rejected, (state, action) => {
        state.passwordResetStatus = "failed";
        state.passwordResetError = action.payload;
      })

      // VERIFY TEMP PASSWORD
      .addCase(verifyTempPassword.pending, (state) => {
        state.passwordResetStatus = "loading";
        state.passwordResetError = null;
      })
      .addCase(verifyTempPassword.fulfilled, (state) => {
        state.passwordResetStatus = "succeeded";
      })
      .addCase(verifyTempPassword.rejected, (state, action) => {
        state.passwordResetStatus = "failed";
        state.passwordResetError = action.payload;
      })

      // RESET PASSWORD
      .addCase(resetPassword.pending, (state) => {
        state.passwordResetStatus = "loading";
        state.passwordResetError = null;
      })
      .addCase(resetPassword.fulfilled, (state) => {
        state.passwordResetStatus = "succeeded";
      })
      .addCase(resetPassword.rejected, (state, action) => {
        state.passwordResetStatus = "failed";
        state.passwordResetError = action.payload;
      });
  },
});

export const {
  logoutUser,
  setGoogleLogin,
  setNormalLogin,
  resetError,
  clearSolde,
  clearAlimenterSolde,
  clearCheckSolde,
  resetPasswordResetStatus,
} = userSlice.actions;

export default userSlice.reducer;
