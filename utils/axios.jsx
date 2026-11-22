import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { API_URL } from "./config";

// URL de la gateway : EXPO_PUBLIC_API_URL (.env pour le build, .env.local sur ton PC)
export const url = API_URL;

const customFetch = axios.create({
  baseURL: url,
});

// Ajoute automatiquement le token dans chaque requête si présent b
customFetch.interceptors.request.use(
  async (config) => {
    try {
      const userData = await AsyncStorage.getItem("user");
      const user = userData ? JSON.parse(userData) : null;

      if (user?.accessToken) {
        config.headers.Authorization = `Bearer ${user.accessToken}`;
      }
    } catch (err) {
      console.error("Erreur intercepteur axios:", err);
    }

    return config;
  },
  (error) => Promise.reject(error),
);

export default customFetch;
