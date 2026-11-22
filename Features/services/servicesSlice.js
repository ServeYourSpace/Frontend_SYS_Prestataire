import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import customFetch from "../../utils/axios";
import { getUserFromStorage } from "../user/userSlice";

// === Etat initial ===
const initialState = {
  services: [],
  isLoading: false,
  servicesLoading: false,
  sousServicesLoading: false,
  sousServices: [],
  error: null,
};
// ===>ICI L'AJOUT AVEC L'IMAGE

// === Thunk pour ajouter un service ===
// export const addService = createAsyncThunk(
//   "services/addService",
//   async ({ service, imageUri }, thunkAPI) => {
//     try {
//       const formData = new FormData();
//       const accessToken = storedUser?.accessToken;

//       formData.append("service", JSON.stringify(service));

//       if (imageUri) {
//         const filename = imageUri.split("/").pop();
//         const match = /\.(\w+)$/.exec(filename);
//         const type = match ? `image/${match[1]}` : `image`;

//         formData.append("serviceImage", {
//           uri: imageUri,
//           name: filename,
//           type,
//         });
//       }

//       const response = await customFetch.post(
//         "/api/v1/services/addService",
//         formData,
//         {
//           headers: {
//             Authorization: `Bearer ${accessToken}`, // Utilisation de l'Access Token pour l'authentification
//           },
//           withCredentials: true, // Inclure les cookies si nécessaire
//         }
//       );

//       return response.data;
//     } catch (error) {
//       return thunkAPI.rejectWithValue(
//         error.response?.data || "Erreur lors de l'ajout du service"
//       );
//     }
//   }
// );

export const addService = createAsyncThunk(
  "services/addService",
  async (service, thunkAPI) => {
    try {
      const storedUser = await getUserFromStorage();
      const accessToken = storedUser?.accessToken;

      const response = await customFetch.post(
        "/api/v1/services/create",
        service, // JSON direct, comme dans Postman
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
        },
      );

      return response.data;
    } catch (error) {
      console.log("Erreur backend :", error?.response?.data || error.message);
      return thunkAPI.rejectWithValue(
        error?.response?.data || "Erreur lors de l'ajout du service",
      );
    }
  },
);

export const getAllServices = createAsyncThunk(
  "services/getAllServices",
  async (_, thunkAPI) => {
    try {
      const storedUser = await getUserFromStorage();
      const accessToken = storedUser?.accessToken;
      const response = await customFetch.get(
        "/api/v1/services/getAllServices",
        {
          headers: {
            Authorization: `Bearer ${accessToken}`, // Utilisation de l'Access Token pour l'authentification
          },
          withCredentials: true, // Inclure les cookies si nécessaire
        },
      );

      return response.data; // ou response.data.data selon API
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data || "Erreur lors de la récupération des services",
      );
    }
  },
);

export const getSousServices = createAsyncThunk(
  "services/getSousServices",
  async (serviceId, thunkAPI) => {
    try {
      const storedUser = await getUserFromStorage();
      const accessToken = storedUser?.accessToken;

      const response = await customFetch.get(
        `/api/v1/services/${serviceId}/sousservices`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
          withCredentials: true,
        },
      );

      console.log("🚀 getSousServices response:", response.data);

      return response.data;
    } catch (error) {
      console.log(
        "❌ Erreur getSousServices:",
        error.response?.data || error.message,
      );
      return thunkAPI.rejectWithValue(
        error.response?.data ||
          "Erreur lors de la récupération des sous-services",
      );
    }
  },
);

// this part is for updating the sous-services of a user (prestataire) in the backend
export const updateSousServices = createAsyncThunk(
  "services/updateSousServices",
  async ({ sousServices, tarificationType }, thunkAPI) => {
    try {
      // Récupérer le token si tu en as besoin
      const storedUser = await getUserFromStorage(); // ou autre méthode
      const accessToken = storedUser?.accessToken;
      const userId = storedUser?.userId; // ou stocké ailleurs
      const response = await customFetch.post(
        `/api/utilisateur/updateSousServices/${userId}`,
        { sousServices, tarificationType },
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      );

      return response.data; // retourne la réponse du backend
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data || "Erreur lors de la mise à jour",
      );
    }
  },
);

export const getCurrentSelection = createAsyncThunk(
  "services/getCurrentSelection",
  async (_, { rejectWithValue }) => {
    try {
      const userId = localStorage.getItem("userId");
      const response = await customFetch.get(
        `api/utilisateur/currentSelection/${userId}`,
      );
      // response.data devrait contenir { sousServices: [...], tarificationType: "..." }
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  },
);

// import AsyncStorage from "@react-native-async-storage/async-storage";

export const addServiceToPrestataire = createAsyncThunk(
  "services/addServiceToPrestataire",
  async ({ nomService }, { rejectWithValue }) => {
    try {
      const storedUser = await getUserFromStorage();
      const accessToken = storedUser?.accessToken;
      const userId = storedUser?.userId;

      const response = await customFetch.post(
        `/api/utilisateur/${userId}/add-service`,
        null,
        {
          params: {
            nomService: nomService.trim(),
          },
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      );

      return response.data;
    } catch (error) {
      console.log("Erreur complète :", error);

      if (error.response) {
        console.log("Status :", error.response.status);
        console.log("Data :", error.response.data);
        return rejectWithValue(error.response.data);
      }

      return rejectWithValue(error.message);
    }
  },
);

// === Slice ===
const servicesSlice = createSlice({
  name: "services",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(addService.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(addService.fulfilled, (state, action) => {
        state.isLoading = false;
        state.services.push(action.payload);
      })
      .addCase(addService.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      //   .addCase(getAllServices.pending, (state) => {
      //     console.log("getAllServices pending");
      //     state.isLoading = true;
      //     state.error = null;
      //   })
      .addCase(getAllServices.pending, (state) => {
        // console.log("getAllServices pending");
        state.servicesLoading = true;
      })
      .addCase(getAllServices.fulfilled, (state, action) => {
        // console.log("getAllServices fulfilled:", action.payload);
        state.isLoading = false;
        state.services = action.payload;
      })
      .addCase(getAllServices.rejected, (state, action) => {
        // console.log("getAllServices rejected:", action.payload);
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(getSousServices.pending, (state) => {
        // console.log("getSousServices pending");
        state.sousServicesLoading = true;
        state.sousServices = [];
      })
      .addCase(getSousServices.fulfilled, (state, action) => {
        // console.log("getSousServices fulfilled:", action.payload);
        state.isLoading = false;
        state.sousServices = action.payload;
      })
      .addCase(getSousServices.rejected, (state, action) => {
        // console.log("getSousServices rejected:", action.payload);
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(getCurrentSelection.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getCurrentSelection.fulfilled, (state, action) => {
        state.isLoading = false;
        state.sousServices = action.payload.sousServices;
        state.selectedSousServices = action.payload.sousServices.map(
          (s) => s.nom,
        ); // utiliser les noms
        state.tarificationType = action.payload.tarificationType;
      })
      .addCase(getCurrentSelection.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(updateSousServices.pending, (state) => {
        state.isLoading = true;
        state.success = false;
        state.error = null;
      })
      .addCase(updateSousServices.fulfilled, (state, action) => {
        state.isLoading = false;
        state.success = true;
        state.data = action.payload;
      })
      .addCase(updateSousServices.rejected, (state, action) => {
        state.isLoading = false;
        state.success = false;
        state.error = action.payload;
        console.error("Erreur updateSousServices:", action.payload);
      });
  },
});

export default servicesSlice.reducer;
