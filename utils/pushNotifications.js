import { Platform } from "react-native";
import Constants from "expo-constants";
import { Notifications, isExpoGo } from "./Notifications";
import customFetch from "./axios";

/**
 * Notifications push (affichées par le téléphone même quand l'app est fermée).
 *
 * 1. On demande la permission et on récupère le jeton Expo de l'appareil.
 * 2. On l'envoie à notification-service (POST /api/v1/notifications/push-token)
 *    avec la langue de l'app : le serveur traduit le texte du push.
 * 3. À la déconnexion, on le retire (DELETE) pour ne plus recevoir les
 *    notifications de ce compte.
 *
 * Expo Go ne reçoit pas le push distant sur Android : il faut un
 * development build (eas build --profile development).
 */

const ENDPOINT = "/api/v1/notifications/push-token";

const projectId = () =>
  Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;

/**
 * Canal Android "default" en importance haute : bannière + son système.
 * (Pas de `sound` ici : ce champ attend un fichier son personnalisé, et
 * "default" fait échouer la création du canal.) Un échec ne doit jamais
 * empêcher de récupérer le jeton.
 */
const creerCanalAndroid = async () => {
  if (Platform.OS !== "android") return;
  try {
    await Notifications.setNotificationChannelAsync("default", {
      name: "ServeYourSpace",
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#5B17EB",
    });
  } catch (err) {
    console.log("push: canal Android non créé", err?.message || err);
  }
};

/** Jeton Expo de l'appareil, ou null (Expo Go, émulateur, refus, pas de projectId). */
export const obtenirJetonPush = async () => {
  if (!Notifications || isExpoGo) return null;
  try {
    await creerCanalAndroid();
    let { status } = await Notifications.getPermissionsAsync();
    if (status !== "granted") {
      ({ status } = await Notifications.requestPermissionsAsync());
    }
    if (status !== "granted") return null;

    const id = projectId();
    if (!id) {
      console.log("push: pas de projectId EAS (lance `npx eas-cli init`)");
      return null;
    }
    const { data } = await Notifications.getExpoPushTokenAsync({ projectId: id });
    return data || null;
  } catch (err) {
    // Émulateur sans Google Play, google-services.json absent, pas de réseau…
    console.log("push: jeton indisponible", err?.message || err);
    return null;
  }
};

export const enregistrerJetonPush = async (token, { lang, app }) => {
  await customFetch.post(ENDPOINT, {
    token,
    lang,
    app,
    platform: Platform.OS,
  });
};

/** accessToken : le JWT du compte qui se déconnecte (déjà effacé du stockage). */
export const retirerJetonPush = async (token, accessToken) => {
  if (!token) return;
  await customFetch.delete(ENDPOINT, {
    data: { token },
    headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
  });
};
