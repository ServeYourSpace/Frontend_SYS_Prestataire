import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

// URL de la gateway : mettre EXPO_PUBLIC_API_URL=http://<IP du PC>:8080 dans .env.local (non commité)
export const url = process.env.EXPO_PUBLIC_API_URL || "http://192.168.100.215:8085";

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
