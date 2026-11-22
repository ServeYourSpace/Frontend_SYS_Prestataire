import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";

/**
 * PasswordStep — second half of the old PageTwoQuestionnaire, isolated.
 * Only reached after the email has been verified via OTP, so no need
 * to re-validate the email here — just set the password.
 *
 * Props:
 *  formData, setFormData
 *  onSubmit()        — called once both password fields are valid
 *  loading
 *  errorMessage
 *  colors, isDark    — thème courant (fourni par PageTwoQuestionnaire)
 */
const PasswordStep = ({
  formData,
  setFormData,
  onSubmit,
  loading = false,
  errorMessage = "",
  colors,
  isDark,
}) => {
  const { t } = useTranslation();
  const [errors, setErrors] = useState({});
  const [focusedField, setFocusedField] = useState(null);
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);

  // Fond d'erreur non exposé par le thème de référence : dérivé localement.
  const errorBg = isDark ? "#3A1518" : "#FEF2F2";
  // Palette de force de mot de passe : rouge/or/vert du thème.
  const strengthColors = [colors.danger, colors.gold, colors.green];

  const validateForm = () => {
    const newErrors = {};
    if (!formData.motDePasse || formData.motDePasse.length < 6) {
      newErrors.motDePasse = t("auth.pageTwo.passwordTooShort");
    }
    if (formData.motDePasse !== formData.confirmPassword) {
      newErrors.confirmPassword = t("auth.pageTwo.passwordMismatch");
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validateForm() && !loading) {
      onSubmit?.();
    }
  };

  const pwdStrength = (() => {
    const v = formData.motDePasse || "";
    if (v.length === 0) return 0;
    let score = 0;
    if (v.length >= 6) score++;
    if (v.length >= 10) score++;
    if (/[0-9]/.test(v) && /[a-zA-Z]/.test(v)) score++;
    if (/[^a-zA-Z0-9]/.test(v)) score++;
    return Math.min(score, 3);
  })();
  const strengthLabels = [
    t("auth.pageTwo.strengthWeak"),
    t("auth.pageTwo.strengthMedium"),
    t("auth.pageTwo.strengthStrong"),
  ];

  return (
    <View>
      <View style={styles.center}>
        <View
          style={[styles.iconCircle, { backgroundColor: colors.surfaceAlt }]}
        >
          <Ionicons name="checkmark-circle" size={30} color={colors.green} />
        </View>
        <Text style={[styles.title, { color: colors.text }]}>
          {t("auth.pageTwo.emailVerifiedTitle")}
        </Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>
          {t("auth.pageTwo.emailVerifiedSubtitle")}
        </Text>
      </View>

      <View
        style={[
          styles.inputBox,
          { borderColor: colors.border, backgroundColor: colors.surfaceAlt },
          focusedField === "motDePasse" && {
            borderColor: colors.purple,
            backgroundColor: colors.surface,
          },
          errors.motDePasse && {
            borderColor: colors.danger,
            backgroundColor: errorBg,
          },
        ]}
      >
        <Ionicons
          name="lock-closed-outline"
          size={18}
          color={
            errors.motDePasse
              ? colors.danger
              : focusedField === "motDePasse"
                ? colors.purple
                : colors.purpleLight
          }
        />
        <TextInput
          style={[styles.input, { color: colors.text }]}
          placeholder={t("auth.pageTwo.passwordPlaceholder")}
          placeholderTextColor={colors.purpleLight}
          secureTextEntry={!showPwd}
          value={formData.motDePasse}
          onChangeText={(text) =>
            setFormData({ ...formData, motDePasse: text })
          }
          onFocus={() => setFocusedField("motDePasse")}
          onBlur={() => setFocusedField(null)}
        />
        <TouchableOpacity onPress={() => setShowPwd((s) => !s)}>
          <Ionicons
            name={showPwd ? "eye-off-outline" : "eye-outline"}
            size={18}
            color={colors.purpleLight}
          />
        </TouchableOpacity>
      </View>

      {formData.motDePasse?.length > 0 && (
        <View style={styles.strengthRow}>
          {[0, 1, 2].map((i) => (
            <View
              key={i}
              style={[
                styles.strengthBar,
                {
                  backgroundColor:
                    i <= pwdStrength - 1
                      ? strengthColors[pwdStrength - 1]
                      : colors.border,
                },
              ]}
            />
          ))}
          <Text
            style={[
              styles.strengthLabel,
              { color: strengthColors[Math.max(pwdStrength - 1, 0)] },
            ]}
          >
            {strengthLabels[Math.max(pwdStrength - 1, 0)]}
          </Text>
        </View>
      )}
      {errors.motDePasse && (
        <Text style={[styles.errorText, { color: colors.danger }]}>
          {errors.motDePasse}
        </Text>
      )}

      <View
        style={[
          styles.inputBox,
          { borderColor: colors.border, backgroundColor: colors.surfaceAlt },
          focusedField === "confirmPassword" && {
            borderColor: colors.purple,
            backgroundColor: colors.surface,
          },
          errors.confirmPassword && {
            borderColor: colors.danger,
            backgroundColor: errorBg,
          },
        ]}
      >
        <Ionicons
          name="lock-closed-outline"
          size={18}
          color={
            errors.confirmPassword
              ? colors.danger
              : focusedField === "confirmPassword"
                ? colors.purple
                : colors.purpleLight
          }
        />
        <TextInput
          style={[styles.input, { color: colors.text }]}
          placeholder={t("auth.pageTwo.confirmPasswordPlaceholder")}
          placeholderTextColor={colors.purpleLight}
          secureTextEntry={!showConfirmPwd}
          value={formData.confirmPassword}
          onChangeText={(text) =>
            setFormData({ ...formData, confirmPassword: text })
          }
          onFocus={() => setFocusedField("confirmPassword")}
          onBlur={() => setFocusedField(null)}
        />
        <TouchableOpacity onPress={() => setShowConfirmPwd((s) => !s)}>
          <Ionicons
            name={showConfirmPwd ? "eye-off-outline" : "eye-outline"}
            size={18}
            color={colors.purpleLight}
          />
        </TouchableOpacity>
      </View>
      {errors.confirmPassword && (
        <Text style={[styles.errorText, { color: colors.danger }]}>
          {errors.confirmPassword}
        </Text>
      )}
      {!!errorMessage && (
        <Text style={[styles.errorText, { color: colors.danger }]}>
          {errorMessage}
        </Text>
      )}

      <TouchableOpacity
        style={[
          styles.confirmButton,
          { backgroundColor: colors.purple, shadowColor: colors.purple },
          loading && styles.confirmButtonDisabled,
        ]}
        onPress={handleSubmit}
        activeOpacity={0.85}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading ? t("auth.pageTwo.creating") : t("auth.pageOne.next")}
        </Text>
        {!loading && <Ionicons name="arrow-forward" size={18} color="#fff" />}
      </TouchableOpacity>
    </View>
  );
};

export default PasswordStep;

const styles = StyleSheet.create({
  center: { alignItems: "center", marginBottom: 18 },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  title: { fontWeight: "800", fontSize: 19 },
  subtitle: { fontSize: 13, marginTop: 2, textAlign: "center" },
  inputBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1.5,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 10,
  },
  input: {
    flex: 1,
    fontSize: 15,
    fontWeight: "500",
    padding: 0,
  },
  strengthRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginBottom: 10,
    marginTop: -2,
  },
  strengthBar: { height: 4, flex: 1, borderRadius: 2 },
  strengthLabel: { fontSize: 11, fontWeight: "700", marginLeft: 6 },
  confirmButton: {
    flexDirection: "row",
    paddingVertical: 15,
    marginTop: 16,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  confirmButtonDisabled: { opacity: 0.6 },
  buttonText: { color: "white", fontSize: 15, fontWeight: "800" },
  errorText: {
    fontSize: 12,
    marginTop: -6,
    marginBottom: 10,
    marginLeft: 4,
  },
});
