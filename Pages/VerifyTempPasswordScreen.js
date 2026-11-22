import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import {
  verifyTempPassword,
  forgotPassword,
  resetPasswordResetStatus,
} from "../Features/user/userSlice";

const PURPLE = "#7C3AED";
const PURPLE_LIGHT = "#EDE9FE";
const PURPLE_BG = "#F5F3FF";
const INK = "#1E1535";
const GREY_TEXT = "#8B8B9E";

export default function VerifyTempPasswordScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const dispatch = useDispatch();
  const { t } = useTranslation();

  const email = route?.params?.email;
  const [tempPassword, setTempPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const { passwordResetStatus, passwordResetError } = useSelector(
    (state) => state.user,
  );
  const isLoading = passwordResetStatus === "loading";

  useEffect(() => {
    dispatch(resetPasswordResetStatus());
  }, [dispatch]);

  const handleSubmit = async () => {
    if (!tempPassword.trim()) return;

    const result = await dispatch(
      verifyTempPassword({ email, tempPassword: tempPassword.trim() }),
    );
    if (verifyTempPassword.fulfilled.match(result)) {
      dispatch(resetPasswordResetStatus());
      navigation.navigate("NewPassword", {
        email,
        tempPassword: tempPassword.trim(),
      });
    }
  };

  const handleResend = () => {
    dispatch(forgotPassword(email));
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="chevron-back" size={20} color={PURPLE} />
        </TouchableOpacity>

        <View style={styles.center}>
          <View style={styles.iconCircle}>
            <Ionicons name="mail-open-outline" size={30} color={PURPLE} />
          </View>
          <Text style={styles.title}>{t("auth.verifyTempPassword.title")}</Text>
          <Text style={styles.subtitle}>
            {t("auth.verifyTempPassword.subtitle")}
          </Text>
          {!!email && <Text style={styles.email}>{email}</Text>}
        </View>

        <View style={styles.inputWrap}>
          <Ionicons
            name="lock-closed-outline"
            size={18}
            color={GREY_TEXT}
            style={styles.inputIcon}
          />
          <TextInput
            value={tempPassword}
            onChangeText={setTempPassword}
            placeholder={t("auth.verifyTempPassword.placeholder")}
            placeholderTextColor="#B3A6E8"
            style={styles.input}
            autoCapitalize="none"
            secureTextEntry={!showPassword}
            editable={!isLoading}
          />
          <TouchableOpacity onPress={() => setShowPassword((s) => !s)}>
            <Ionicons
              name={showPassword ? "eye-off-outline" : "eye-outline"}
              size={18}
              color={GREY_TEXT}
            />
          </TouchableOpacity>
        </View>

        {!!passwordResetError && (
          <Text style={styles.errorText}>{passwordResetError}</Text>
        )}

        <TouchableOpacity
          style={[
            styles.submitBtn,
            (!tempPassword.trim() || isLoading) && styles.submitBtnDisabled,
          ]}
          onPress={handleSubmit}
          disabled={!tempPassword.trim() || isLoading}
          activeOpacity={0.85}
        >
          <Text style={styles.submitBtnText}>
            {isLoading
              ? t("auth.verifyTempPassword.submitLoading")
              : t("auth.verifyTempPassword.submit")}
          </Text>
          {!isLoading && <Ionicons name="checkmark" size={18} color="#fff" />}
        </TouchableOpacity>

        <View style={styles.resendRow}>
          <Text style={styles.resendText}>
            {t("auth.verifyTempPassword.resendText")}
          </Text>
          <TouchableOpacity onPress={handleResend} disabled={isLoading}>
            <Text style={styles.resendLink}>
              {t("auth.verifyTempPassword.resendLink")}
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#fff" },
  container: { flex: 1, paddingHorizontal: 24, paddingTop: 12 },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: PURPLE_BG,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  center: { alignItems: "center", marginBottom: 30 },
  iconCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: PURPLE_BG,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  title: { fontSize: 20, fontWeight: "800", color: INK },
  subtitle: {
    fontSize: 13.5,
    color: GREY_TEXT,
    textAlign: "center",
    marginTop: 8,
    lineHeight: 20,
    paddingHorizontal: 10,
  },
  email: { fontSize: 13, color: PURPLE, fontWeight: "700", marginTop: 6 },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: PURPLE_BG,
    borderWidth: 1,
    borderColor: PURPLE_LIGHT,
    borderRadius: 16,
    paddingHorizontal: 14,
    height: 52,
    gap: 10,
  },
  inputIcon: {},
  input: { flex: 1, fontSize: 15, color: INK },
  errorText: { color: "#EF4444", fontSize: 12.5, marginTop: 10 },
  submitBtn: {
    flexDirection: "row",
    backgroundColor: PURPLE,
    paddingVertical: 15,
    marginTop: 24,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    shadowColor: PURPLE,
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 5,
  },
  submitBtnDisabled: { opacity: 0.5 },
  submitBtnText: { color: "#fff", fontSize: 15, fontWeight: "800" },
  resendRow: { flexDirection: "row", justifyContent: "center", marginTop: 20 },
  resendText: { fontSize: 13, color: GREY_TEXT },
  resendLink: { fontSize: 13, color: PURPLE, fontWeight: "700" },
});
