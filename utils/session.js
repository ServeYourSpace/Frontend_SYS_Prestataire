import AsyncStorage from "@react-native-async-storage/async-storage";
import { jwtDecode } from "jwt-decode";

// Session expirée (token JWT de 24 h) ou devenue invalide (secret changé) :
// on vide le stockage puis l'app revient au login, au lieu de rester bloquée
// sur « Erreur fetch user ».

let handler = null;
let enCours = false;

/** App.js enregistre ici ce qu'il faut faire (logout Redux + retour au login). */
export const setSessionExpiredHandler = (fn) => {
  handler = fn;
};

/** true si le token est illisible ou expiré (marge de 30 s). */
export const tokenExpire = (token) => {
  if (!token) return true;
  try {
    const { exp } = jwtDecode(token);
    if (!exp) return false;
    return exp * 1000 < Date.now() + 30 * 1000;
  } catch (e) {
    return true;
  }
};

export const viderSession = async () => {
  try {
    await AsyncStorage.multiRemove(["user", "token"]);
  } catch (e) {
    // rien : on navigue quand même vers le login
  }
};

/**
 * Appelé par l'intercepteur axios sur un 401 (raison "expiree"), ou quand le
 * compte est banni (403 ACCOUNT_BANNED ou message BANNI sur le WebSocket).
 * Une seule fois, même si 10 requêtes échouent.
 */
export const expireSession = async (raison = "expiree") => {
  if (enCours) return;
  enCours = true;
  await viderSession();
  try {
    handler?.(raison);
  } finally {
    setTimeout(() => {
      enCours = false;
    }, 3000);
  }
};

// Routes où un 401 veut dire « mauvais mot de passe », pas « session expirée ».
const ROUTES_AUTH = /\/(auth|login|signin|signup|register|otp|password|mot-de-passe)/i;

export const estErreurSession = (error) => {
  const status = error?.response?.status;
  if (status !== 401) return false;
  const urlAppel = error?.config?.url || "";
  if (ROUTES_AUTH.test(urlAppel)) return false;
  // Seulement si la requête portait un token : sinon c'est un écran public.
  const auth = error?.config?.headers?.Authorization || error?.config?.headers?.authorization;
  return !!auth;
};

/** 403 ACCOUNT_BANNED sur une requête authentifiée : le compte vient d'être banni. */
export const estCompteBanni = (error) => {
  if (error?.response?.status !== 403) return false;
  if (error?.response?.data?.code !== "ACCOUNT_BANNED") return false;
  const auth = error?.config?.headers?.Authorization || error?.config?.headers?.authorization;
  return !!auth;
};
