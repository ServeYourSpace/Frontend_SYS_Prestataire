import React from "react";
import { View, Text, StyleSheet } from "react-native";

const WelcomeText = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.welcomeText}>Bienvenue dans</Text>
      <Text style={styles.appName}>
        <Text style={styles.underline}>S</Text>erve
        <Text style={styles.underline}>Y</Text>our
        <Text style={styles.underline}>S</Text>pace
      </Text>

      <Text style={styles.description}>
        Rejoignez ServiGo en tant que prestataire et développez votre activité !
        Recevez des demandes de clients près de chez vous, gérez vos services
        facilement et augmentez vos revenus en quelques clics.
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: "flex-start", // "left" n'est pas une valeur valide, donc utilisez "flex-start"
    paddingHorizontal: 30,
    marginBottom: 40,
  },
  welcomeText: {
    fontSize: 20,
    color: "white",
    fontWeight: "400",
  },
  underline: {
    textDecorationLine: "underline",
  },
  appName: {
    fontSize: 28,
    color: "white",
    fontWeight: "bold",
    marginBottom: 20,
  },
  description: {
    fontSize: 16,
    color: "white",
    textAlign: "left",
    lineHeight: 22,
  },
});

export default WelcomeText;
