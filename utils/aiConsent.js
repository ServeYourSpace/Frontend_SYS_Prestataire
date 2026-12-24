import AsyncStorage from "@react-native-async-storage/async-storage";

// Consentement avant d'envoyer des données à une IA tierce
// (App Store 5.1.2(i) : dire où partent les données et demander la permission).
// "servibot" : messages envoyés à Groq ; "cin" : photo de la CIN envoyée à Groq
// (Google Gemini avant : version 2 pour redemander l'accord, le destinataire a changé).
const VERSIONS = { cin: 2 };
const cle = (feature) => `aiConsent.${feature}.v${VERSIONS[feature] || 1}`;

export const aConsenti = async (feature) => (await AsyncStorage.getItem(cle(feature))) === "oui";

export const enregistrerConsentement = (feature, accepte) =>
  accepte ? AsyncStorage.setItem(cle(feature), "oui") : AsyncStorage.removeItem(cle(feature));
