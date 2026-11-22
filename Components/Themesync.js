import { useEffect } from "react";
import { Appearance } from "react-native";
import { useDispatch } from "react-redux";
import { loadThemeMode, setSystemScheme } from "../Features/theme/Themeslice";

/**
 * À placer une seule fois, juste sous <Provider store={store}> dans App.js :
 *
 *   <Provider store={store}>
 *     <ThemeSync />
 *     <NavigationContainer>...</NavigationContainer>
 *   </Provider>
 *
 * Ne rend rien à l'écran : s'occupe uniquement de synchroniser le store.
 */
export default function ThemeSync() {
  const dispatch = useDispatch();

  useEffect(() => {
    // 1. Relit le mode choisi précédemment (ou "system" par défaut)
    dispatch(loadThemeMode());

    // 2. Écoute les changements de thème du téléphone en temps réel
    const subscription = Appearance.addChangeListener(({ colorScheme }) => {
      dispatch(setSystemScheme(colorScheme));
    });

    return () => subscription.remove();
  }, [dispatch]);

  return null;
}
