import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { API_URL } from "./config";
import i18n from "../i18n";
import { estCompteBanni, estErreurSession, expireSession, tokenExpire } from "./session";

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
        // Token déjà expiré : inutile d'appeler le serveur, on renvoie au login.
        if (tokenExpire(user.accessToken)) {
          expireSession();
          const err = new Error(i18n.t("session.expiredTitle"));
          err.isSessionExpired = true;
          return Promise.reject(err);
        }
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
    // Déjà traité par l'intercepteur de requête (token expiré).
    if (error?.isSessionExpired) return Promise.reject(error);
    // Compte banni par un admin : déconnexion immédiate.
    if (estCompteBanni(error)) {
      error.isSessionExpired = true;
      error.message = i18n.t("session.bannedTitle");
      expireSession("banni");
      return Promise.reject(error);
    }
    // 401 avec un token : session expirée ou invalide -> retour au login.
    if (estErreurSession(error)) {
      error.isSessionExpired = true;
      error.message = i18n.t("session.expiredTitle");
      expireSession();
      return Promise.reject(error);
    }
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
