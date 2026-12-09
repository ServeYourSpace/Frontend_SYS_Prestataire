import React, { useMemo } from "react";
import { Modal, View, Text, TouchableOpacity, StyleSheet, Linking, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import useAppTheme from "../Features/theme/Useapptheme";
import { LEGAL_URL } from "../utils/legal";

/**
 * Demande l'accord avant d'envoyer des données à une IA tierce.
 * feature : "servibot" (Groq) ou "cin" (Google Gemini).
 * onAccept / onDecline : réponse de l'utilisateur (à enregistrer avec utils/aiConsent).
 */
export default function AiConsentModal({ visible, feature, onAccept, onDecline }) {
  const { t } = useTranslation();
  const { colors, isDark } = useAppTheme();
  const styles = useMemo(() => makeStyles(colors, isDark), [colors, isDark]);
  const k = (key) => t(`aiConsent.${feature}.${key}`);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onDecline}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.iconWrap}>
            <Ionicons name={feature === "cin" ? "id-card-outline" : "sparkles-outline"} size={26} color="#fff" />
          </View>
          <Text style={styles.title}>{k("title")}</Text>
          <ScrollView style={{ maxHeight: 260 }}>
            <Text style={styles.body}>{k("body")}</Text>
            <Text style={styles.point}>• {k("what")}</Text>
            <Text style={styles.point}>• {k("who")}</Text>
            <Text style={styles.point}>• {k("why")}</Text>
            <Text style={styles.point}>• {t("aiConsent.noAds")}</Text>
          </ScrollView>
          <TouchableOpacity onPress={() => Linking.openURL(`${LEGAL_URL}/confidentialite`)}>
            <Text style={styles.link}>{t("aiConsent.privacyLink")}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.accept} onPress={onAccept} activeOpacity={0.85}>
            <Text style={styles.acceptText}>{t("aiConsent.accept")}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.decline} onPress={onDecline} activeOpacity={0.7}>
            <Text style={styles.declineText}>{t("aiConsent.decline")}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const makeStyles = (colors, isDark) =>
  StyleSheet.create({
    backdrop: {
      flex: 1,
      backgroundColor: "rgba(0,0,0,0.6)",
      justifyContent: "center",
      padding: 22,
    },
    card: {
      backgroundColor: colors.surface,
      borderRadius: 24,
      padding: 22,
      borderWidth: isDark ? 1 : 0,
      borderColor: colors.border,
    },
    iconWrap: {
      width: 52,
      height: 52,
      borderRadius: 26,
      backgroundColor: "#5B17EB",
      alignItems: "center",
      justifyContent: "center",
      alignSelf: "center",
      marginBottom: 12,
    },
    title: { fontSize: 19, fontWeight: "800", color: colors.text, textAlign: "center", marginBottom: 10 },
    body: { fontSize: 14, color: colors.text, lineHeight: 20, marginBottom: 8 },
    point: { fontSize: 13.5, color: colors.textSecondary, lineHeight: 20, marginBottom: 4 },
    link: { color: colors.purple, fontWeight: "700", textDecorationLine: "underline", marginTop: 10, textAlign: "center" },
    accept: {
      backgroundColor: "#5B17EB",
      borderRadius: 14,
      paddingVertical: 14,
      alignItems: "center",
      marginTop: 16,
    },
    acceptText: { color: "#fff", fontWeight: "800", fontSize: 15 },
    decline: { paddingVertical: 12, alignItems: "center" },
    declineText: { color: colors.textSecondary, fontWeight: "700", fontSize: 14 },
  });
