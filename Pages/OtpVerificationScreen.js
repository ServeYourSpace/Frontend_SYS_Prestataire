import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";

const OTP_LENGTH = 6;
const RESEND_DELAY = 60;

export default function OtpVerificationScreen({
  email,
  purpose = "login",
  onVerify,
  onResend,
  onBack,
  loading = false,
  errorMessage = "",
  colors,
  isDark,
}) {
  const { t } = useTranslation();
  const [digits, setDigits] = useState(Array(OTP_LENGTH).fill(""));
  const [secondsLeft, setSecondsLeft] = useState(RESEND_DELAY);
  const inputsRef = useRef([]);

  // Fond d'erreur non exposé par le thème de référence : dérivé localement.
  const errorBg = isDark ? "#3A1518" : "#FEF2F2";

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  const handleChange = (value, index) => {
    const clean = value.replace(/[^0-9]/g, "");
    if (!clean) {
      const next = [...digits];
      next[index] = "";
      setDigits(next);
      return;
    }
    const next = [...digits];
    next[index] = clean[clean.length - 1];
    setDigits(next);

    if (index < OTP_LENGTH - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e, index) => {
    if (e.nativeEvent.key === "Backspace" && !digits[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  const code = digits.join("");
  const isComplete = code.length === OTP_LENGTH;

  const handleSubmit = () => {
    if (!isComplete) {
      Alert.alert(
        t("otp.incompleteTitle"),
        t("otp.incompleteMessage", { count: OTP_LENGTH }),
      );
      return;
    }
    onVerify?.(code);
  };

  const handleResend = () => {
    if (secondsLeft > 0) return;
    setDigits(Array(OTP_LENGTH).fill(""));
    setSecondsLeft(RESEND_DELAY);
    inputsRef.current[0]?.focus();
    onResend?.();
  };

  const title =
    purpose === "reset-password" ? t("otp.titleReset") : t("otp.titleLogin");
  const subtitle =
    purpose === "reset-password"
      ? t("otp.subtitleReset")
      : purpose === "change-email"
        ? t("otp.subtitleChangeEmail")
        : t("otp.subtitleLogin");

  return (
    <View style={styles.container}>
      {onBack && (
        <TouchableOpacity
          style={styles.backButton}
          onPress={onBack}
          hitSlop={10}
        >
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </TouchableOpacity>
      )}

      <View style={styles.center}>
        <View
          style={[styles.iconCircle, { backgroundColor: colors.surfaceAlt }]}
        >
          <Ionicons name="mail-open-outline" size={30} color={colors.purple} />
        </View>
        <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>
          {subtitle}
        </Text>
        {!!email && (
          <Text style={[styles.email, { color: colors.purple }]}>{email}</Text>
        )}
      </View>

      <View style={styles.otpRow}>
        {digits.map((d, i) => (
          <TextInput
            key={i}
            ref={(r) => (inputsRef.current[i] = r)}
            style={[
              styles.otpBox,
              {
                borderColor: colors.border,
                backgroundColor: colors.surfaceAlt,
                color: colors.text,
              },
              d && {
                borderColor: colors.purple,
                backgroundColor: colors.surface,
              },
              !!errorMessage && {
                borderColor: colors.danger,
                backgroundColor: errorBg,
              },
            ]}
            value={d}
            onChangeText={(v) => handleChange(v, i)}
            onKeyPress={(e) => handleKeyPress(e, i)}
            keyboardType="number-pad"
            maxLength={1}
            textAlign="center"
            editable={!loading}
          />
        ))}
      </View>

      {!!errorMessage && (
        <Text style={[styles.errorText, { color: colors.danger }]}>
          {errorMessage}
        </Text>
      )}

      <TouchableOpacity
        style={[
          styles.confirmButton,
          { backgroundColor: colors.purple, shadowColor: colors.purple },
          (!isComplete || loading) && styles.confirmButtonDisabled,
        ]}
        onPress={handleSubmit}
        activeOpacity={0.85}
        disabled={!isComplete || loading}
      >
        <Text style={styles.buttonText}>
          {loading ? t("otp.verifying") : t("otp.verify")}
        </Text>
        {!loading && <Ionicons name="checkmark" size={18} color="#fff" />}
      </TouchableOpacity>

      <View style={styles.resendRow}>
        <Text style={[styles.resendText, { color: colors.textMuted }]}>
          {t("otp.resendText")}
        </Text>
        <TouchableOpacity onPress={handleResend} disabled={secondsLeft > 0}>
          <Text
            style={[
              styles.resendLink,
              { color: colors.purple },
              secondsLeft > 0 && { color: colors.purpleLight },
            ]}
          >
            {secondsLeft > 0
              ? t("otp.resendCountdown", { seconds: secondsLeft })
              : t("otp.resend")}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 8 },
  backButton: { marginBottom: 12 },
  center: { alignItems: "center", marginBottom: 26 },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  title: { fontWeight: "800", fontSize: 19 },
  subtitle: {
    fontSize: 13,
    marginTop: 4,
    textAlign: "center",
    paddingHorizontal: 20,
  },
  email: { fontSize: 13, fontWeight: "700", marginTop: 6 },
  otpRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  otpBox: {
    width: 46,
    height: 54,
    borderWidth: 1.5,
    borderRadius: 14,
    fontSize: 20,
    fontWeight: "800",
  },
  errorText: {
    fontSize: 12,
    marginTop: 4,
    marginBottom: 6,
    textAlign: "center",
  },
  confirmButton: {
    flexDirection: "row",
    paddingVertical: 15,
    marginTop: 20,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  confirmButtonDisabled: { opacity: 0.5 },
  buttonText: { color: "white", fontSize: 15, fontWeight: "800" },
  resendRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 18,
  },
  resendText: { fontSize: 13 },
  resendLink: { fontSize: 13, fontWeight: "700" },
});
