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
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import useAppTheme from "../Features/theme/Useapptheme";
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

// Violets du mode sombre : foncés, tirant vers le noir
const DARK_PURPLE = "#3B1578"; // remplissages (boutons, bulles, badges)
const DARK_PURPLE_TEXT = "#7C3AED"; // textes et icônes (reste lisible sur fond sombre)

export default function VerifyTempPasswordScreen() {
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
            <Ionicons name="mail-open-outline" size={30} color={accent} />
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
            color={greyIcon}
            style={styles.inputIcon}
          />
          <TextInput
            value={tempPassword}
            onChangeText={setTempPassword}
            placeholder={t("auth.verifyTempPassword.placeholder")}
            placeholderTextColor={placeholderColor}
            keyboardAppearance={isDark ? "dark" : "light"}
            style={styles.input}
            autoCapitalize="none"
            secureTextEntry={!showPassword}
            editable={!isLoading}
          />
          <TouchableOpacity onPress={() => setShowPassword((s) => !s)}>
            <Ionicons
              name={showPassword ? "eye-off-outline" : "eye-outline"}
              size={18}
              color={greyIcon}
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
    email: {
      fontSize: 13,
      color: isDark ? DARK_PURPLE_TEXT : PURPLE,
      fontWeight: "700",
      marginTop: 6,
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
    errorText: { color: "#EF4444", fontSize: 12.5, marginTop: 10 },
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
    resendRow: {
      flexDirection: "row",
      justifyContent: "center",
      marginTop: 20,
    },
    resendText: {
      fontSize: 13,
      color: isDark ? colors.textSecondary : GREY_TEXT,
    },
    resendLink: {
      fontSize: 13,
      color: isDark ? DARK_PURPLE_TEXT : PURPLE,
      fontWeight: "700",
    },
  });
