import AsyncStorage from "@react-native-async-storage/async-storage";
import customFetch, { url } from "./axios";

// Support ServeYourSpace : tickets envoyés à l'équipe (dashboard admin > Support).
// Les signalements du chat et de ServiBot passent aussi par ces tickets.

export const CATEGORIES_SUPPORT = [
  "PROBLEME_CLIENT",
  "PAIEMENT",
  "COMPTE",
  "APPLICATION",
  "AUTRE",
];

export const STATUTS_FERMES = ["RESOLU", "REJETE"];

export const listerTickets = () =>
  customFetch.get("/api/support/tickets").then((r) => r.data || []);

export const lireTicket = (id) =>
  customFetch.get(`/api/support/tickets/${id}`).then((r) => r.data);

export const ticketsNonLus = () =>
  customFetch
    .get("/api/support/tickets/non-lus")
    .then((r) => r.data?.count ?? 0)
    .catch(() => 0);

export const creerTicket = ({ categorie, sujet, description }) =>
  customFetch
    .post("/api/support/tickets", { categorie, sujet, description })
    .then((r) => r.data);

export const repondreTicket = (id, contenu) =>
  customFetch
    .post(`/api/support/tickets/${id}/messages`, { contenu })
    .then((r) => r.data);

/** photo = résultat d'expo-image-picker (asset). */
export const envoyerPhoto = (id, photo, contenu) => {
  const form = new FormData();
  const nom = photo.fileName || `photo-${Date.now()}.jpg`;
  form.append("file", {
    uri: photo.uri,
    name: nom,
    type: photo.mimeType || "image/jpeg",
  });
  if (contenu) form.append("contenu", contenu);
  return customFetch
    .post(`/api/support/tickets/${id}/photos`, form, {
      headers: { "Content-Type": "multipart/form-data" },
      timeout: 60000,
    })
    .then((r) => r.data);
};

/** Source <Image> d'une photo du ticket (le serveur demande le token). */
export const sourcePhoto = (ticketId, pieceId, token) => ({
  uri: `${url}/api/support/tickets/${ticketId}/photos/${pieceId}`,
  headers: token ? { Authorization: `Bearer ${token}` } : undefined,
});

export const lireToken = async () => {
  try {
    const u = JSON.parse((await AsyncStorage.getItem("user")) || "null");
    return u?.accessToken || null;
  } catch {
    return null;
  }
};

/** Message d'erreur du serveur ({message}) ou texte de secours. */
export const messageErreur = (e, secours) =>
  e?.response?.data?.message || (e?.isNetworkError ? e.message : secours);

export const PHOTO_MAX_OCTETS = 5 * 1024 * 1024;
