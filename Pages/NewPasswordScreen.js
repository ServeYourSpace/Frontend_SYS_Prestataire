import React, { useState, useEffect, useMemo } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  Modal,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import useAppTheme from "../Features/theme/Useapptheme";
import {
  resetPassword,
  resetPasswordResetStatus,
} from "../Features/user/userSlice";

const PURPLE = "#7C3AED";
const PURPLE_LIGHT = "#EDE9FE";
const PURPLE_BG = "#F5F3FF";
const INK = "#1E1535";
const GREY_TEXT = "#8B8B9E";

// Violets du mode sombre : foncés, tirant vers le noir
const DARK_PURPLE = "#3B1578"; // remplissages (boutons, bulles, badges)
const DARK_PURPLE_TEXT = "#7C3AED"; // textes et icônes (reste lisible sur fond sombre)

export default function NewPasswordScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const dispatch = useDispatch();
  const { t } = useTranslation();

  const { colors, isDark } = useAppTheme();
  const styles = useMemo(() => makeStyles(colors, isDark), [colors, isDark]);
  // Violet des icônes, gris du placeholder et clavier selon le thème
  const accent = isDark ? DARK_PURPLE_TEXT : PURPLE;
  const placeholderColor = isDark ? colors.textMuted : placeholderColor;
  const greyIcon = isDark ? colors.textSecondary : "#8B8B9E";

  const { email, tempPassword } = route?.params || {};

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [successVisible, setSuccessVisible] = useState(false);

  const { passwordResetStatus, passwordResetError } = useSelector(
    (state) => state.user,
  );
  const isLoading = passwordResetStatus === "loading";

  useEffect(() => {
    dispatch(resetPasswordResetStatus());
  }, [dispatch]);

  const isLongEnough = newPassword.length >= 6;
  const passwordsMatch =
    newPassword.length > 0 && newPassword === confirmPassword;
  const canSubmit = isLongEnough && passwordsMatch && !isLoading;

  const handleSubmit = async () => {
    if (!canSubmit) return;

    const result = await dispatch(
      resetPassword({ email, tempPassword, newPassword }),
    );

    if (resetPassword.fulfilled.match(result)) {
      dispatch(resetPasswordResetStatus());
      setSuccessVisible(true);
    }
  };

  const handleGoToLogin = () => {
    setSuccessVisible(false);
    navigation.reset({ index: 0, routes: [{ name: "Login" }] });
  };

  return (
    <SafeAreaView edges={["top"]} style={styles.safeArea}>
      <StatusBar
        barStyle={isDark ? "light-content" : "dark-content"}
        backgroundColor={colors.statusBar}
      />
      <KeyboardAvoidingView style={styles.container} behavior="padding">
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="chevron-back" size={20} color={accent} />
        </TouchableOpacity>

        <View style={styles.center}>
          <View style={styles.iconCircle}>
            <Ionicons name="lock-closed-outline" size={30} color={accent} />
          </View>
          <Text style={styles.title}>{t("auth.newPassword.title")}</Text>
          <Text style={styles.subtitle}>{t("auth.newPassword.subtitle")}</Text>
        </View>

        <View style={styles.inputWrap}>
          <Ionicons
            name="key-outline"
            size={18}
            color={greyIcon}
            style={styles.inputIcon}
          />
          <TextInput
            value={newPassword}
            onChangeText={setNewPassword}
            placeholder={t("auth.newPassword.placeholderNew")}
            placeholderTextColor={placeholderColor}
            keyboardAppearance={isDark ? "dark" : "light"}
            style={styles.input}
            autoCapitalize="none"
            secureTextEntry={!showNew}
            editable={!isLoading}
          />
          <TouchableOpacity onPress={() => setShowNew((s) => !s)}>
            <Ionicons
              name={showNew ? "eye-off-outline" : "eye-outline"}
              size={18}
              color={greyIcon}
            />
          </TouchableOpacity>
        </View>

        <View style={[styles.inputWrap, { marginTop: 14 }]}>
          <Ionicons
            name="key-outline"
            size={18}
            color={greyIcon}
            style={styles.inputIcon}
          />
          <TextInput
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder={t("auth.newPassword.placeholderConfirm")}
            placeholderTextColor={placeholderColor}
            keyboardAppearance={isDark ? "dark" : "light"}
            style={styles.input}
            autoCapitalize="none"
            secureTextEntry={!showConfirm}
            editable={!isLoading}
          />
          <TouchableOpacity onPress={() => setShowConfirm((s) => !s)}>
            <Ionicons
              name={showConfirm ? "eye-off-outline" : "eye-outline"}
              size={18}
              color={greyIcon}
            />
          </TouchableOpacity>
        </View>

        {newPassword.length > 0 && !isLongEnough && (
          <Text style={styles.hintText}>
            {t("auth.newPassword.hintMinLength")}
          </Text>
        )}
        {confirmPassword.length > 0 && !passwordsMatch && (
          <Text style={styles.errorText}>
            {t("auth.newPassword.errorMismatch")}
          </Text>
        )}
        {!!passwordResetError && (
          <Text style={styles.errorText}>{passwordResetError}</Text>
        )}

        <TouchableOpacity
          style={[styles.submitBtn, !canSubmit && styles.submitBtnDisabled]}
          onPress={handleSubmit}
          disabled={!canSubmit}
          activeOpacity={0.85}
        >
          <Text style={styles.submitBtnText}>
            {isLoading
              ? t("auth.newPassword.submitLoading")
              : t("auth.newPassword.submit")}
          </Text>
          {!isLoading && <Ionicons name="checkmark" size={18} color="#fff" />}
        </TouchableOpacity>
      </KeyboardAvoidingView>

      {/* Custom success modal, styled to match the screen (replaces Alert.alert) */}
      <Modal
        visible={successVisible}
        transparent
        animationType="fade"
        onRequestClose={() => {}}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalIconCircle}>
              <Ionicons name="checkmark-circle" size={40} color={accent} />
            </View>
            <Text style={styles.modalTitle}>
              {t("auth.newPassword.modalTitle")}
            </Text>
            <Text style={styles.modalMessage}>
              {t("auth.newPassword.modalMessage")}
            </Text>
            <TouchableOpacity
              style={styles.modalBtn}
              onPress={handleGoToLogin}
              activeOpacity={0.85}
            >
              <Text style={styles.modalBtnText}>
                {t("auth.newPassword.modalButton")}
              </Text>
              <Ionicons name="arrow-forward" size={18} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const makeStyles = (colors, isDark) =>
  StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: colors.background },
    container: { flex: 1, paddingHorizontal: 24, paddingTop: 12 },
    backBtn: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: isDark ? colors.surfaceAlt : PURPLE_BG,
      justifyContent: "center",
      alignItems: "center",
      marginBottom: 20,
    },
    center: { alignItems: "center", marginBottom: 30 },
    iconCircle: {
      width: 68,
      height: 68,
      borderRadius: 34,
      backgroundColor: isDark ? colors.surfaceAlt : PURPLE_BG,
      justifyContent: "center",
      alignItems: "center",
      marginBottom: 16,
    },
    title: {
      fontSize: 20,
      fontWeight: "800",
      color: isDark ? colors.text : INK,
    },
    subtitle: {
      fontSize: 13.5,
      color: isDark ? colors.textSecondary : GREY_TEXT,
      textAlign: "center",
      marginTop: 8,
      lineHeight: 20,
      paddingHorizontal: 10,
    },
    inputWrap: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: isDark ? colors.surfaceAlt : PURPLE_BG,
      borderWidth: 1,
      borderColor: isDark ? colors.border : PURPLE_LIGHT,
      borderRadius: 16,
      paddingHorizontal: 14,
      height: 52,
      gap: 10,
    },
    inputIcon: {},
    input: { flex: 1, fontSize: 15, color: isDark ? colors.text : INK },
    hintText: {
      color: isDark ? colors.textSecondary : GREY_TEXT,
      fontSize: 12,
      marginTop: 8,
    },
    errorText: { color: "#EF4444", fontSize: 12.5, marginTop: 8 },
    submitBtn: {
      flexDirection: "row",
      backgroundColor: isDark ? DARK_PURPLE : PURPLE,
      paddingVertical: 15,
      marginTop: 24,
      borderRadius: 16,
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      shadowColor: isDark ? "#000" : PURPLE,
      shadowOpacity: 0.3,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 6 },
      elevation: 5,
    },
    submitBtnDisabled: { opacity: 0.5 },
    submitBtnText: { color: "#fff", fontSize: 15, fontWeight: "800" },

    // Success modal styles
    modalOverlay: {
      flex: 1,
      backgroundColor: isDark ? "rgba(0,0,0,0.7)" : "rgba(30, 21, 53, 0.5)",
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: 30,
    },
    modalCard: {
      width: "100%",
      backgroundColor: isDark ? colors.surface : "#fff",
      borderRadius: 24,
      paddingVertical: 28,
      paddingHorizontal: 24,
      alignItems: "center",
      shadowColor: "#000",
      shadowOpacity: 0.15,
      shadowRadius: 20,
      shadowOffset: { width: 0, height: 10 },
      elevation: 10,
      borderWidth: isDark ? 1 : 0,
      borderColor: colors.border,
    },
    modalIconCircle: {
      width: 68,
      height: 68,
      borderRadius: 34,
      backgroundColor: isDark ? colors.surfaceAlt : PURPLE_BG,
      justifyContent: "center",
      alignItems: "center",
      marginBottom: 16,
    },
    modalTitle: {
      fontSize: 18,
      fontWeight: "800",
      color: isDark ? colors.text : INK,
      textAlign: "center",
    },
    modalMessage: {
      fontSize: 13.5,
      color: isDark ? colors.textSecondary : GREY_TEXT,
      textAlign: "center",
      marginTop: 8,
      lineHeight: 20,
    },
    modalBtn: {
      flexDirection: "row",
      backgroundColor: isDark ? DARK_PURPLE : PURPLE,
      paddingVertical: 14,
      paddingHorizontal: 24,
      marginTop: 22,
      borderRadius: 16,
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      width: "100%",
      shadowColor: isDark ? "#000" : PURPLE,
      shadowOpacity: 0.3,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 6 },
      elevation: 5,
    },
    modalBtnText: { color: "#fff", fontSize: 15, fontWeight: "800" },
  });
