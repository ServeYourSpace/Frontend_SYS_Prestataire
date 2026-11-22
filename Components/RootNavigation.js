import { createNavigationContainerRef } from "@react-navigation/native";

export const navigationRef = createNavigationContainerRef();

export function navigate(name, params) {
  // ✅ Attendre que le navigator soit prêt
  if (navigationRef.isReady()) {
    navigationRef.navigate(name, params);
  } else {
    console.log("❌ NavigationRef pas encore prêt pour :", name);
    // Retry après 500ms
    setTimeout(() => {
      if (navigationRef.isReady()) {
        navigationRef.navigate(name, params);
      }
    }, 500);
  }
}
