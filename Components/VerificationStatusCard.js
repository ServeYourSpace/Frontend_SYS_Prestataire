// components/VerificationStatusCard.js
import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

const STATUS_CONFIG = {
  ACCEPTED: {
    icon: "checkmark-circle",
    color: "#16A34A",
    bg: "#F0FDF4",
    title: "Vérification réussie",
  },
  PENDING: {
    icon: "time",
    color: "#D97706",
    bg: "#FFFBEB",
    title: "En attente",
  },
  RETAKE_PHOTO: {
    icon: "camera-reverse",
    color: "#D97706",
    bg: "#FFFBEB",
    title: "Photo à reprendre",
  },
  MANUAL_REVIEW: {
    icon: "hourglass",
    color: "#2563EB",
    bg: "#EFF6FF",
    title: "Vérification manuelle en cours",
  },
  REJECTED: {
    icon: "close-circle",
    color: "#DC2626",
    bg: "#FEF2F2",
    title: "Vérification échouée",
  },
};

const VerificationStatusCard = ({ statut, message }) => {
  const config = STATUS_CONFIG[statut] || STATUS_CONFIG.PENDING;

  return (
    <View style={[styles.card, { backgroundColor: config.bg }]}>
      <Ionicons name={config.icon} size={28} color={config.color} />
      <View style={styles.textContainer}>
        <Text style={[styles.title, { color: config.color }]}>
          {config.title}
        </Text>
        {message ? <Text style={styles.message}>{message}</Text> : null}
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
  message: { color: "#4B5563", fontSize: 13 },
});

export default VerificationStatusCard;
