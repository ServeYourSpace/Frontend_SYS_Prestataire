import customFetch, { url as API_BASE_URL } from "../../utils/axios";

// Onboarding du prestataire (user-service). L'id est lu dans le JWT côté serveur.
// PUT partiel : chaque champ absent ou null est ignoré, on enregistre étape par étape.

export const getOnboarding = () =>
  customFetch.get("/api/prestateurs/me/onboarding", { timeout: 15000 }).then((r) => r.data);

export const saveOnboarding = (patch) =>
  customFetch.put("/api/prestateurs/me/onboarding", patch, { timeout: 15000 }).then((r) => r.data);

export const getTarifs = (prestateurId) =>
  customFetch.get(`/api/prestateurs/${prestateurId}/tarifs`).then((r) => r.data);

// Catalogue public : services actifs avec image, description et sous-services.
export const getCatalogue = () =>
  customFetch.get("/api/v1/services", { timeout: 15000 }).then((r) => r.data || []);

// Taux de commission (20 % par défaut si l'endpoint n'est pas encore déployé).
export const getCommissionTaux = () =>
  customFetch
    .get("/api/utilisateur/commission", { timeout: 8000 })
    .then((r) => Number(r.data?.taux) || 0.2)
    .catch(() => 0.2);

// Images locales de secours quand le service n'a pas encore de photo.
const LOCAL_IMAGES = [
  [/plomb/i, require("../../assets/images/plombier.jpg")],
  [/[ée]lectri/i, require("../../assets/images/electricien.jpg")],
  [/peint/i, require("../../assets/images/peintre.webp")],
  [/jardin/i, require("../../assets/images/jardinier.jpg")],
  [/m[ée]nage|nettoy/i, require("../../assets/images/menage.jpg")],
  [/menuis/i, require("../../assets/images/menuisier.jpeg")],
  [/coiff/i, require("../../assets/images/coiffeur.jpg")],
  [/coach|sport/i, require("../../assets/images/coach.jpg")],
  [/prof|cours|soutien/i, require("../../assets/images/professeur.png")],
];

export const serviceImageSource = (service) => {
  const img = service?.serviceImage;
  if (img) {
    if (/^(https?:|file:|data:)/.test(img)) return { uri: img };
    return { uri: `${API_BASE_URL}/assets/servicesImages/${img}` };
  }
  const hit = LOCAL_IMAGES.find(([re]) => re.test(service?.nom || ""));
  return hit ? hit[1] : require("../../assets/images/InfobaseImage.jpg");
};

export const JOURS = ["lun", "mar", "mer", "jeu", "ven", "sam", "dim"];
export const CRENEAUX = ["matin", "apres_midi", "soir"];

// Étape de l'onboarding qui permet de compléter chaque élément manquant.
export const ETAPE_POUR = {
  services: 1,
  tarifs: 2,
  zone: 3,
  disponibilites: 4,
  photo: 5,
  bio: 5,
};
