import AsyncStorage from "@react-native-async-storage/async-storage";
import customFetch, { url } from "./axios";

// Photos dans le chat d'une mission (client ↔ prestataire).
// Le serveur garde la photo et ne la montre qu'aux deux participants (token requis).

export const PHOTO_MAX_OCTETS = 5 * 1024 * 1024;

/** asset = résultat d'expo-image-picker. contenu = légende facultative. */
export const envoyerPhotoChat = (conversationId, asset, contenu) => {
  const form = new FormData();
  form.append("file", {
    uri: asset.uri,
    name: asset.fileName || `photo-${Date.now()}.jpg`,
    type: asset.mimeType || "image/jpeg",
  });
  if (contenu) form.append("contenu", contenu);
  return customFetch
    .post(`/api/messagerie/conversations/${conversationId}/photos`, form, {
      headers: { "Content-Type": "multipart/form-data" },
      timeout: 60000,
    })
    .then((r) => r.data);
};

/** Source <Image> d'une photo du chat (le serveur demande le token). */
export const sourcePhotoChat = (conversationId, photoId, token) => ({
  uri: `${url}/api/messagerie/conversations/${conversationId}/photos/${photoId}`,
  headers: token ? { Authorization: `Bearer ${token}` } : undefined,
});

export const lireTokenChat = async () => {
  try {
    const u = JSON.parse((await AsyncStorage.getItem("user")) || "null");
    return u?.accessToken || null;
  } catch {
    return null;
  }
};

/** Ajoute un message à la liste sauf s'il y est déjà (réponse HTTP + écho WebSocket). */
export const ajouterSansDoublon = (prev, msg) =>
  msg?.id != null && prev.some((m) => m.id === msg.id) ? prev : [...prev, msg];
