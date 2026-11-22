import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Image } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useTranslation } from "react-i18next";

const LoginButtons = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.createAccountButton}
        onPress={() => navigation.navigate("Register")}
      >
        <Text style={styles.createAccountText}>
          {t("welcome.createAccount")}
        </Text>
      </TouchableOpacity>
      <View style={styles.signInContainer}>
        <Text style={styles.alreadyAccountText}>
          {t("welcome.haveAccount")}{" "}
        </Text>
        <TouchableOpacity onPress={() => navigation.navigate("Login")}>
          <Text style={styles.signInText}>{t("welcome.logIn")}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: "100%",
    paddingHorizontal: 20,
  },
  googleButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "white",
    borderRadius: 4,
    paddingVertical: 12,
    marginBottom: 15,
  },
  googleIcon: {
    width: 20,
    height: 20,
    marginRight: 10,
  },
  googleButtonText: {
    color: "#5E17EB",
    fontWeight: "900",
  },
  createAccountButton: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "white",
    borderRadius: 4,
    paddingVertical: 12,
    alignItems: "center",
    marginBottom: 25,
  },
  createAccountText: {
    color: "white",
    fontWeight: "500",
  },
  signInContainer: {
    flexDirection: "row",
    justifyContent: "center",
  },
  alreadyAccountText: {
    color: "rgba(255, 255, 255, 0.7)",
  },
  signInText: {
    color: "white",
    fontWeight: "bold",
    textDecorationLine: "underline",
  },
});

export default LoginButtons;
