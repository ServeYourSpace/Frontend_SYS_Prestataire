import { Easing } from "react-native";
import { NavDirection } from "./navDirection";

// Interpolateur unique pour les 4 écrans "onglets".
// Gère aussi l'écran qui SORT (closing) pour un vrai effet parallaxe,
// et se base sur NavDirection.current pour la direction du slide.
export const tabCardStyleInterpolator = ({ current, closing, layouts }) => {
  const dir = NavDirection.current;
  const width = layouts.screen.width;

  if (closing) {
    const translateX = current.progress.interpolate({
      inputRange: [0, 1],
      outputRange: [-dir * width, 0],
    });
    return { cardStyle: { transform: [{ translateX }] } };
  }

  const translateX = current.progress.interpolate({
    inputRange: [0, 1],
    outputRange: [dir * width, 0],
  });

  return { cardStyle: { transform: [{ translateX }] } };
};

export const tabTransitionSpec = {
  open: {
    animation: "timing",
    config: { duration: 260, easing: Easing.out(Easing.cubic) },
  },
  close: {
    animation: "timing",
    config: { duration: 260, easing: Easing.out(Easing.cubic) },
  },
};
