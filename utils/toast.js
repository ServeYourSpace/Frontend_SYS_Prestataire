// utils/toast.js
import Toast from "react-native-toast-message";

export const showSuccess = (title, message) => {
  Toast.show({ type: "success", text1: title, text2: message });
};

export const showError = (title, message) => {
  Toast.show({ type: "error", text1: title, text2: message });
};

export const handleApiError = (error) => {
  if (error?.response?.status === 401) {
    showError("Identifiants incorrects", "Email ou mot de passe incorrect.");
  } else if (error?.response?.status === 404) {
    showError("Compte introuvable", "Aucun utilisateur trouvé.");
  } else if (error?.message === "Network Error") {
    showError("Erreur réseau", "Vérifiez votre connexion internet.");
  } else {
    showError("Erreur", "Une erreur est survenue. Réessayez.");
  }
};
