// Couleurs communes aux deux thèmes (identité de marque, ne change pas)
const shared = {
  purple: "#6C47FF",
  purpleDark: "#4C1D95",
  purpleLight: "#A78BFA",
  gold: "#F5A623",
  green: "#16A34A",
  danger: "#EF4444",
};

export const lightColors = {
  ...shared,
  background: "#FAF9FF",
  surface: "#FFFFFF",
  surfaceAlt: "#F5F3FF",
  border: "#E9E4FA",
  text: "#1B1030",
  textSecondary: "#8B8B9E",
  textMuted: "#C4C4D4",
  statusBar: "dark-content",
  // Fond des notifications (bandeau du haut, pastilles…)
  notifBg: "#5E17EB",

  // Dégradés des StatusCards (vert = terminé, bleu = en cours)
  greenGradientStart: "#2ecc71",
  greenGradientEnd: "#27ae60",
  blueGradientStart: "#3498db",
  blueGradientEnd: "#2980b9",
};

export const darkColors = {
  ...shared,
  background: "#120E1F",
  surface: "#1D1730",
  surfaceAlt: "#241D3D",
  border: "#332B54",
  text: "#F4F2FF",
  textSecondary: "#A7A2C0",
  textMuted: "#6E668C",
  statusBar: "light-content",
  // Mauve tirant vers le noir en mode sombre
  notifBg: "#2E1665",

  // Mêmes teintes, tirées vers le noir pour le dark mode
  greenGradientStart: "#1E5A3B",
  greenGradientEnd: "#123D28",
  blueGradientStart: "#1F5C82",
  blueGradientEnd: "#123A54",
};

export const getColors = (scheme) =>
  scheme === "dark" ? darkColors : lightColors;
