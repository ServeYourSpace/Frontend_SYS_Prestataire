import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { API_URL } from "./config";
import i18n from "../i18n";

// URL de la gateway : EXPO_PUBLIC_API_URL (.env pour le build, .env.local sur ton PC)
export const url = API_URL;

// 15 s maximum par requête : sans ça, un serveur injoignable laissait
// « Connexion… » tourner sans fin.
export const REQUEST_TIMEOUT_MS = 15000;

const customFetch = axios.create({
  baseURL: url,
  timeout: REQUEST_TIMEOUT_MS,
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

// Pas de réponse du serveur (délai dépassé, pas d'internet, mauvaise adresse) :
// on remplace le message technique ("Network Error", "timeout of 15000ms exceeded")
// par une phrase claire et traduite, que les écrans affichent déjà via error.message.
customFetch.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!error.response) {
      const timeout =
        error.code === "ECONNABORTED" || error.code === "ETIMEDOUT";
      error.message = i18n.t(timeout ? "network.timeout" : "network.unreachable");
      error.isNetworkError = true;
    }
    return Promise.reject(error);
  },
);

export default customFetch;
