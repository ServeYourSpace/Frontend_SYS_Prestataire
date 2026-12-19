import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Image,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { loginUser, setNormalLogin } from "../Features/user/userSlice";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { showError, showSuccess } from "../utils/toast";
import SYS from "../assets/images/SYS.png";
import KeyboardSafeView, {
  useKeyboardVisible,
} from "../Components/KeyboardSafeView";
import useAppTheme from "../Features/theme/Useapptheme";

const LoginPage = ({ navigation, route }) => {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const { isLoading } = useSelector((state) => state.user);
  const { colors, isDark } = useAppTheme();
  const { height: windowHeight } = useWindowDimensions();
  const keyboardVisible = useKeyboardVisible();

  // E-mail pré-rempli quand on arrive ici juste après une inscription.
  const [email, setEmail] = useState(route?.params?.email || "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async () => {
    if (!email || !password) {
      showError(
        t("auth.login.requiredFieldsTitle"),
        t("auth.login.requiredFieldsMessage"),
      );
      return;
    }

    const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;
    if (!emailRegex.test(email)) {
      showError(
        t("auth.login.invalidEmailTitle"),
        t("auth.login.invalidEmailMessage"),
      );
      return;
    }

    dispatch(setNormalLogin());

    try {
      const response = await dispatch(
        loginUser({ email, motDePasse: password }),
      ).unwrap();

      const { accessToken } = response;

      if (!accessToken) {
        showError(
          t("auth.login.serverErrorTitle"),
          t("auth.login.serverErrorMessage"),
        );
        return;
      }

      await AsyncStorage.setItem("isLoggedIn", "true");
      await AsyncStorage.setItem("token", accessToken);
      await AsyncStorage.setItem("email", email);

      showSuccess(t("auth.login.successTitle"), t("auth.login.successMessage"));

      setTimeout(() => {
        navigation.replace("Dashboard");
      }, 800);
    } catch (err) {
      const message = err || t("auth.login.defaultErrorMessage");

      if (
        typeof message === "string" &&
        message.includes("Compte n'existe pas")
      ) {
        showError(t("auth.login.accountNotFoundTitle"), message);
      } else if (
        typeof message === "string" &&
        message.includes("Mot de passe incorrect")
      ) {
        showError(t("auth.login.wrongPasswordTitle"), message);
      } else {
        showError(t("auth.login.connectionErrorTitle"), message);
      }
    }
  };

  const styles = getStyles(colors, isDark);

  return (
    <KeyboardSafeView
      style={styles.container}
      contentContainerStyle={[
        styles.content,
        { paddingTop: keyboardVisible ? insets.top + 24 : windowHeight * 0.2 },
      ]}
      bounces={false}
    >
      <StatusBar barStyle={colors.statusBar} />

      {!keyboardVisible && (
        <Text style={styles.title}>{t("auth.login.pageTitle")}</Text>
      )}

      <View style={styles.whiteContainer}>
        <Image
          source={
            isDark
              ? require("../assets/images/SYS_darkMode.png")
              : require("../assets/images/SYS.png")
          }
          style={[styles.logo, keyboardVisible && styles.logoSmall]}
        />

        {/* <Text style={styles.loginText}>{t("auth.login.loginText")}</Text> */}

        <View style={styles.inputContainer}>
          <Ionicons name="mail-outline" size={20} color={colors.purple} />
          <TextInput
            placeholder={t("auth.login.emailPlaceholder")}
            placeholderTextColor={colors.textMuted}
            value={email}
            onChangeText={setEmail}
            style={styles.input}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>

        <View style={styles.inputContainer}>
          <Ionicons
            name="lock-closed-outline"
            size={20}
            color={colors.purple}
          />
          <TextInput
            placeholder={t("auth.login.passwordPlaceholder")}
            placeholderTextColor={colors.textMuted}
            secureTextEntry={!showPassword}
            value={password}
            onChangeText={setPassword}
            style={styles.input}
          />
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
            <Ionicons
              name={showPassword ? "eye-outline" : "eye-off-outline"}
              size={20}
              color={colors.purple}
            />
          </TouchableOpacity>
        </View>

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <TouchableOpacity onPress={() => navigation.navigate("ForgotPassword")}>
          <Text style={styles.forgotPassword}>
            {t("auth.login.forgotPassword")}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
          <Text style={styles.loginButtonText}>
            {isLoading ? t("auth.login.connecting") : t("auth.login.signIn")}
          </Text>
        </TouchableOpacity>

        <Text style={styles.signInText}>
          {t("auth.login.noAccount")}{" "}
          <Text
            style={{ color: colors.purple, fontWeight: "bold" }}
            onPress={() => navigation.navigate("Register")}
          >
            {t("auth.login.signUp")}
          </Text>
        </Text>

        <Text style={styles.footer}>{t("auth.login.footer")}</Text>
      </View>
    </KeyboardSafeView>
  );
};

const getStyles = (colors, isDark) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: isDark ? colors.purpleDark : colors.purple,
    },
    content: {
      justifyContent: "flex-end",
    },
    whiteContainer: {
      backgroundColor: colors.surface,
      width: "100%",
      flexGrow: 1,
      borderTopLeftRadius: 30,
      borderTopRightRadius: 30,
      paddingHorizontal: 20,
      paddingTop: 40,
      alignItems: "center",
      elevation: 10,
    },
    title: {
      position: "absolute",
      top: 0,
      left: 0,
      marginLeft: "8%",
      marginTop: "25%",
      color: "#FFF",
      fontWeight: "bold",
      fontSize: 28,
    },
    logo: {
      width: 140,
      height: 140,
      marginBottom: 15,
      transform: [{ scale: 3 }],
    },
    logoSmall: {
      width: 70,
      height: 70,
    },
    inputContainer: {
      flexDirection: "row",
      alignItems: "center",
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 10,
      paddingHorizontal: 15,
      width: "100%",
      height: 50,
      marginBottom: 15,
      backgroundColor: colors.surfaceAlt,
    },
    input: {
      flex: 1,
      height: "100%",
      color: colors.text,
      marginLeft: 10,
    },
    errorText: {
      color: colors.danger,
      marginBottom: 10,
      fontWeight: "bold",
    },
    forgotPassword: {
      alignSelf: "flex-end",
      color: colors.purple,
      marginBottom: 20,
    },
    loginButton: {
      backgroundColor: isDark ? colors.purpleDark : colors.purple,
      paddingVertical: 15,
      width: "100%",
      alignItems: "center",
      borderRadius: 10,
      marginBottom: 15,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.2,
      shadowRadius: 5,
      elevation: 5,
    },
    loginText: {
      color: colors.text,
      fontWeight: "bold",
      fontSize: 16,
    },
    loginButtonText: {
      color: "#fff",
      fontWeight: "bold",
      fontSize: 16,
    },
    signInText: {
      marginTop: 10,
      color: colors.purple,
    },
    footer: {
      marginTop: "auto",
      color: colors.textMuted,
      fontSize: 13,
      textAlign: "center",
      padding: 10,
    },
  });

export default LoginPage;
