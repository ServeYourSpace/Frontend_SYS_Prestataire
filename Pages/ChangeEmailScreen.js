import React, { useState } from "react";
import {
  View,
  ScrollView,
  StatusBar,
  Platform,
  Text,
  KeyboardAvoidingView,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { useNavigation } from "@react-navigation/native";
import { useTranslation } from "react-i18next";
import Toast from "react-native-toast-message";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { fetchUser } from "../Features/user/userSlice";
import {
  requestEmailChange,
  confirmEmailChange,
  errorMessage,
} from "../Features/account/accountApi";
import useAppTheme from "../Features/theme/Useapptheme";
import OtpVerificationScreen from "./OtpVerificationScreen";
import {
  FormHeader,
  FormField,
  PrimaryButton,
  ErrorText,
  formStyles,
} from "../Components/ProfileFormKit";

const EMAIL_REGEX = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

// Étape 1 : nouvel e-mail + mot de passe actuel → code envoyé à la nouvelle adresse
// Étape 2 : saisie du code (OTP) → e-mail modifié
const ChangeEmailScreen = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const { colors, isDark } = useAppTheme();
  const { userInfos } = useSelector((state) => state.user);

  const [step, setStep] = useState("form");
  const [newEmail, setNewEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const email = newEmail.trim().toLowerCase();

  const sendCode = async () => {
    setError("");
    if (!EMAIL_REGEX.test(email)) {
      setError(t("profile.invalidEmail"));
      return;
    }
    if (!password) {
      setError(t("profile.currentPasswordRequired"));
      return;
    }
    setLoading(true);
    try {
      await requestEmailChange(email, password);
      setStep("otp");
    } catch (e) {
      setError(errorMessage(e, t("profile.saveError")));
    } finally {
      setLoading(false);
    }
  };

  const resend = async () => {
    setError("");
    try {
      await requestEmailChange(email, password);
      Toast.show({ type: "success", text1: t("profile.codeResent") });
    } catch (e) {
      setError(errorMessage(e, t("profile.saveError")));
    }
  };

  const verify = async (code) => {
    setError("");
    setLoading(true);
    try {
      await confirmEmailChange(email, code);
      // Garde l'e-mail stocké en local à jour (connexion automatique, etc.)
      try {
        const raw = await AsyncStorage.getItem("user");
        if (raw) {
          const stored = JSON.parse(raw);
          if ("email" in stored) {
            await AsyncStorage.setItem(
              "user",
              JSON.stringify({ ...stored, email }),
            );
          }
        }
      } catch {}
      await dispatch(fetchUser());
      Toast.show({ type: "success", text1: t("profile.emailUpdated") });
      navigation.goBack();
    } catch (e) {
      setError(errorMessage(e, t("profile.saveError")));
    } finally {
      setLoading(false);
    }
  };

  if (step === "otp") {
    return (
      <View
        style={[
          formStyles.screen,
          formStyles.content,
          {
            backgroundColor: colors.background,
            paddingTop:
              Platform.OS === "ios" ? 56 : (StatusBar.currentHeight ?? 24) + 12,
          },
        ]}
      >
        <StatusBar barStyle={colors.statusBar} />
        <OtpVerificationScreen
          email={email}
          purpose="change-email"
          onVerify={verify}
          onResend={resend}
          onBack={() => {
            setError("");
            setStep("form");
          }}
          loading={loading}
          errorMessage={error}
          colors={colors}
          isDark={isDark}
        />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={[formStyles.screen, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <StatusBar barStyle={colors.statusBar} />
      <FormHeader
        title={t("profile.changeEmail")}
        onBack={() => navigation.goBack()}
        colors={colors}
      />
      <ScrollView
        contentContainerStyle={formStyles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={[formStyles.hint, { color: colors.textSecondary }]}>
          {t("profile.changeEmailHint")}
        </Text>
        <FormField
          label={t("profile.currentEmail")}
          icon="mail-outline"
          value={userInfos?.email ?? ""}
          editable={false}
          colors={colors}
        />
        <FormField
          label={t("profile.newEmail")}
          icon="mail-unread-outline"
          value={newEmail}
          onChangeText={setNewEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          colors={colors}
        />
        <FormField
          label={t("profile.currentPassword")}
          icon="lock-closed-outline"
          value={password}
          onChangeText={setPassword}
          secure
          colors={colors}
        />
        <ErrorText message={error} />
        <PrimaryButton
          label={t("profile.sendCode")}
          icon="paper-plane-outline"
          onPress={sendCode}
          loading={loading}
          colors={colors}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default ChangeEmailScreen;
