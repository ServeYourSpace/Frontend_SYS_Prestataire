import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Modal } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import useAppTheme from "../Features/theme/Useapptheme";

// type: "success" | "error"
const SignupResultModal = ({
  visible,
  type = "success",
  title,
  message,
  onClose,
  onRetry, // optionnel, affiche un bouton "Réessayer" en plus si fourni (utile en cas d'erreur)
}) => {
  const { t } = useTranslation();
  const { colors, isDark } = useAppTheme();
  const isSuccess = type === "success";

  const accentColor = isSuccess ? colors.green : colors.danger;
  // Fonds d'icône teintés non exposés par le thème de référence : dérivés localement.
  const iconBg = isSuccess
    ? isDark
      ? "#0F2A20"
      : "#F0FDF4"
    : isDark
      ? "#3A1518"
      : "#FEF2F2";
  const overlayColor = isDark ? "rgba(0,0,0,0.7)" : "rgba(10,5,30,0.55)";

  const iconName = isSuccess ? "checkmark-circle" : "close-circle";
  const defaultTitle = isSuccess
    ? t("auth.signup.resultSuccessTitle")
    : t("auth.signup.resultErrorTitle");
  const defaultMessage = isSuccess
    ? t("auth.signup.resultSuccessMessage")
    : t("auth.signup.resultErrorMessage");

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={[styles.overlay, { backgroundColor: overlayColor }]}>
        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          <View style={[styles.topStripe, { backgroundColor: accentColor }]} />

          <View style={styles.header}>
            <View style={[styles.iconWrap, { backgroundColor: iconBg }]}>
              <Ionicons name={iconName} size={44} color={accentColor} />
            </View>

            <Text style={[styles.title, { color: colors.text }]}>
              {title || defaultTitle}
            </Text>
            <Text style={[styles.message, { color: colors.textMuted }]}>
              {message || defaultMessage}
            </Text>
          </View>

          <View style={[styles.footer, { borderTopColor: colors.border }]}>
            {!isSuccess && onRetry && (
              <TouchableOpacity
                style={[
                  styles.secondaryBtn,
                  { backgroundColor: colors.surfaceAlt },
                ]}
                onPress={onRetry}
                activeOpacity={0.7}
              >
                <Text
                  style={[styles.secondaryBtnText, { color: colors.purple }]}
                >
                  {t("auth.signup.retry")}
                </Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={[styles.primaryBtn, { backgroundColor: accentColor }]}
              onPress={onClose}
              activeOpacity={0.85}
            >
              <Ionicons
                name={isSuccess ? "arrow-forward" : "close"}
                size={17}
                color="#fff"
              />
              <Text style={styles.primaryBtnText}>
                {isSuccess
                  ? t("auth.signup.continueBtn")
                  : t("auth.signup.closeBtn")}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default SignupResultModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  card: {
    width: "100%",
    maxWidth: 360,
    borderRadius: 26,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 12,
  },
  topStripe: {
    height: 5,
  },
  header: {
    alignItems: "center",
    paddingTop: 26,
    paddingBottom: 18,
    paddingHorizontal: 24,
  },
  iconWrap: {
    width: 84,
    height: 84,
    borderRadius: 42,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 8,
  },
  message: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },
  footer: {
    flexDirection: "row",
    gap: 10,
    padding: 16,
    borderTopWidth: 1,
  },
  primaryBtn: {
    flex: 1,
    flexDirection: "row",
    gap: 6,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryBtnText: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 14,
  },
  secondaryBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryBtnText: {
    fontWeight: "700",
    fontSize: 14,
  },
});
