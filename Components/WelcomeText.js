import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { useTranslation } from "react-i18next";

const WelcomeText = () => {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      <Text style={styles.welcomeText}>{t("welcome.greeting")}</Text>
      <Text style={styles.appName}>
        <Text style={styles.underline}>S</Text>ervi
        <Text style={styles.appName}>
          <Text style={styles.underline}>G</Text>o
        </Text>
      </Text>

      <Text style={styles.description}>{t("welcome.description")}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: "flex-start",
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
