import React, { useState } from "react";
import {
  ScrollView,
  StatusBar,
  Platform,
  Text,
  View,
  KeyboardAvoidingView,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useTranslation } from "react-i18next";
import { useDispatch } from "react-redux";
import Toast from "react-native-toast-message";
import { deleteAccount, errorMessage } from "../Features/account/accountApi";
import { logoutUser } from "../Features/user/userSlice";
import useAppTheme from "../Features/theme/Useapptheme";
import {
  FormHeader,
  FormField,
  PrimaryButton,
  ErrorText,
  formStyles,
} from "../Components/ProfileFormKit";

// Suppression définitive du compte (exigée par Google Play et l'App Store).
// Le mot de passe est redemandé ; le serveur efface les données personnelles.
const DeleteAccountScreen = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const { colors } = useAppTheme();

  const [password, setPassword] = useState("");
  const [confirmText, setConfirmText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const motCle = t("deleteAccount.keyword");

  const submit = async () => {
    setError("");
    if (!password) return setError(t("profile.currentPasswordRequired"));
    if (confirmText.trim().toUpperCase() !== motCle.toUpperCase())
      return setError(t("deleteAccount.typeKeyword", { word: motCle }));

    setLoading(true);
    try {
      await deleteAccount(password);
      Toast.show({ type: "success", text1: t("deleteAccount.done") });
      dispatch(logoutUser());
      navigation.reset({ index: 0, routes: [{ name: "Login" }] });
    } catch (e) {
      setError(errorMessage(e, t("profile.saveError")));
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[formStyles.screen, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <StatusBar barStyle={colors.statusBar} />
      <FormHeader
        title={t("deleteAccount.title")}
        onBack={() => navigation.goBack()}
        colors={colors}
      />
      <ScrollView
        contentContainerStyle={formStyles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View
          style={{
            backgroundColor: "#FDEDED",
            borderRadius: 14,
            padding: 14,
            marginBottom: 18,
          }}
        >
          <Text style={{ color: "#B3261E", fontWeight: "800", marginBottom: 6 }}>
            {t("deleteAccount.warningTitle")}
          </Text>
          <Text style={{ color: "#5F2120", lineHeight: 20 }}>
            {t("deleteAccount.warningText")}
          </Text>
        </View>

        <FormField
          label={t("profile.currentPassword")}
          icon="lock-closed-outline"
          value={password}
          onChangeText={setPassword}
          secure
          colors={colors}
        />
        <FormField
          label={t("deleteAccount.typeKeyword", { word: motCle })}
          icon="alert-circle-outline"
          value={confirmText}
          onChangeText={setConfirmText}
          colors={colors}
        />
        <ErrorText message={error} />
        <PrimaryButton
          label={t("deleteAccount.button")}
          onPress={submit}
          loading={loading}
          colors={{ ...colors, purple: "#D32F2F" }}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default DeleteAccountScreen;
