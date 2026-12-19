import React from "react";
import { View, StyleSheet, StatusBar, Image } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LoginButtons, Logo, WelcomeText } from "../Components";
// import Animated from "react-native-reanimated";
import ServiGologo from "../assets/images/ServeyourSpacelogoWhiteBgNone.png";
import useAppTheme from "../Features/theme/Useapptheme";

const AccueillePage = () => {
  const { colors, isDark } = useAppTheme();

  // "#5E17EB" était fixe : identique en light/dark, donc invisible au toggle.
  // On fait varier le fond entre le purpleDark de marque (light, cohérent
  // avec LoginPage) et le fond sombre du thème (dark).
  const backgroundColor = isDark ? colors.purpleDark : colors.purple;

  return (
    <SafeAreaView edges={["top"]} style={[styles.container, { backgroundColor }]}>
      <StatusBar barStyle="light-content" backgroundColor={backgroundColor} />
      <View style={styles.content}>
        <Image source={ServiGologo} style={styles.logo} />
        <WelcomeText colors={colors} isDark={isDark} />
        <LoginButtons colors={colors} isDark={isDark} />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 40,
  },
  logo: {
    width: 250, // Ajuste la taille de l'image si nécessaire
    height: 200, // Ajuste la taille de l'image si nécessaire
    marginBottom: 20, // Ajoute de l'espace entre l'image et le texte/boutons
  },
});

export default AccueillePage;
