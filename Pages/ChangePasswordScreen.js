import React, { useState } from "react";
import {
  ScrollView,
  StatusBar,
  Platform,
  Text,
  TouchableOpacity,
  KeyboardAvoidingView,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useTranslation } from "react-i18next";
import Toast from "react-native-toast-message";
import { changePassword, errorMessage } from "../Features/account/accountApi";
import useAppTheme from "../Features/theme/Useapptheme";
import {
  FormHeader,
  FormField,
  PrimaryButton,
  ErrorText,
  formStyles,
} from "../Components/ProfileFormKit";

const MIN_LENGTH = 6;

const ChangePasswordScreen = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const { colors } = useAppTheme();

  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    setError("");
    if (!current) return setError(t("profile.currentPasswordRequired"));
    if (next.length < MIN_LENGTH)
      return setError(t("profile.passwordTooShort", { count: MIN_LENGTH }));
    if (next !== confirm) return setError(t("profile.passwordMismatch"));
    if (next === current) return setError(t("profile.passwordSame"));

    setLoading(true);
    try {
      await changePassword(current, next);
      Toast.show({ type: "success", text1: t("profile.passwordUpdated") });
      navigation.goBack();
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
        title={t("profile.changePassword")}
        onBack={() => navigation.goBack()}
        colors={colors}
      />
      <ScrollView
        contentContainerStyle={formStyles.content}
        keyboardShouldPersistTaps="handled"
      >
        <FormField
          label={t("profile.currentPassword")}
          icon="lock-closed-outline"
          value={current}
          onChangeText={setCurrent}
          secure
          colors={colors}
        />
        <FormField
          label={t("profile.newPassword")}
          icon="key-outline"
          value={next}
          onChangeText={setNext}
          secure
          colors={colors}
        />
        <FormField
          label={t("profile.confirmPassword")}
          icon="key-outline"
          value={confirm}
          onChangeText={setConfirm}
          secure
          colors={colors}
        />
        <ErrorText message={error} />
        <PrimaryButton
          label={t("profile.save")}
          onPress={submit}
          loading={loading}
          colors={colors}
        />
        <TouchableOpacity
          onPress={() => navigation.navigate("ForgotPassword")}
          style={{ alignSelf: "center", marginTop: 18 }}
        >
          <Text style={{ color: colors.purple, fontWeight: "700" }}>
            {t("profile.forgotPassword")}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default ChangePasswordScreen;
