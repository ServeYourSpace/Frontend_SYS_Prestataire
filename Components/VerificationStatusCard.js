// components/VerificationStatusCard.js
import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import useAppTheme from "../Features/theme/Useapptheme";

// Statut de la vérification CIN (traduit, clair et sombre)
const STATUS_CONFIG = {
  ACCEPTED: { icon: "checkmark-circle", color: "#16A34A", bg: "#F0FDF4", key: "accepted" },
  PENDING: { icon: "time", color: "#D97706", bg: "#FFFBEB", key: "pending" },
  RETAKE_PHOTO: { icon: "camera-reverse", color: "#D97706", bg: "#FFFBEB", key: "retake" },
  MANUAL_REVIEW: { icon: "hourglass", color: "#2563EB", bg: "#EFF6FF", key: "manual" },
  REJECTED: { icon: "close-circle", color: "#DC2626", bg: "#FEF2F2", key: "rejected" },
};

const VerificationStatusCard = ({ statut, message }) => {
  const { t } = useTranslation();
  const { colors, isDark } = useAppTheme();
  const config = STATUS_CONFIG[statut] || STATUS_CONFIG.PENDING;

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: isDark ? `${config.color}22` : config.bg },
      ]}
    >
      <Ionicons name={config.icon} size={28} color={config.color} />
      <View style={styles.textContainer}>
        <Text style={[styles.title, { color: config.color }]}>
          {t(`cinStatus.${config.key}`)}
        </Text>
        {message ? (
          <Text style={[styles.message, { color: colors.textSecondary }]}>{message}</Text>
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 12,
    marginTop: 16,
    gap: 12,
  },
  textContainer: { flex: 1 },
  title: { fontWeight: "700", fontSize: 15, marginBottom: 2 },
  message: { fontSize: 13 },
});

export default VerificationStatusCard;
