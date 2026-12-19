import React, { useEffect, useMemo, useState } from "react";
import {
  KeyboardAvoidingView,
  ActivityIndicator,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import useAppTheme from "../Features/theme/Useapptheme";

const REASONS = {
  CLIENT: ["changedMind", "tooLong", "foundOther", "mistake", "other"],
  PRESTATAIRE: ["unavailable", "tooFar", "clientUnreachable", "mistake", "other"],
};

/**
 * Confirmation d'annulation d'une mission acceptée, avec motif.
 * role : "CLIENT" | "PRESTATAIRE". late : déjà « En route » (annulation signalée).
 * onConfirm(motif) est appelé avec le texte du motif.
 */
export default function CancelMissionModal({ visible, role = "CLIENT", late, loading, onClose, onConfirm }) {
  const { colors, isDark } = useAppTheme();
  const { t } = useTranslation();
  const styles = useMemo(() => makeStyles(colors, isDark), [colors, isDark]);
  const [reason, setReason] = useState(null);
  const [other, setOther] = useState("");

  useEffect(() => {
    if (visible) {
      setReason(null);
      setOther("");
    }
  }, [visible]);

  const reasons = REASONS[role] || REASONS.CLIENT;
  const motif =
    reason === "other" ? other.trim() : reason ? t(`mission.reasons.${reason}`) : "";
  const canConfirm = !!reason && (reason !== "other" || other.trim().length > 2) && !loading;

  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior="padding" style={styles.overlay}>
        <View style={styles.card}>
          <View style={styles.iconWrap}>
            <Ionicons name="close-circle" size={32} color="#EF4444" />
          </View>
          <Text style={styles.title}>{t("mission.cancelTitle")}</Text>
          <Text style={styles.text}>
            {t(role === "PRESTATAIRE" ? "mission.cancelTextProvider" : "mission.cancelTextClient")}
          </Text>

          {late && (
            <View style={styles.warn}>
              <Ionicons name="warning" size={16} color="#F97316" />
              <Text style={styles.warnText}>
                {t(role === "PRESTATAIRE" ? "mission.lateWarningProvider" : "mission.lateWarningClient")}
              </Text>
            </View>
          )}

          <Text style={styles.label}>{t("mission.reasonLabel")}</Text>
          {reasons.map((r) => {
            const active = reason === r;
            return (
              <TouchableOpacity
                key={r}
                style={[styles.reason, active && styles.reasonActive]}
                onPress={() => setReason(r)}
                activeOpacity={0.8}
              >
                <Ionicons
                  name={active ? "radio-button-on" : "radio-button-off"}
                  size={18}
                  color={active ? colors.purple : colors.textMuted}
                />
                <Text style={[styles.reasonText, active && { color: colors.text, fontWeight: "700" }]}>
                  {t(`mission.reasons.${r}`)}
                </Text>
              </TouchableOpacity>
            );
          })}
          {reason === "other" && (
            <TextInput
              style={styles.input}
              value={other}
              onChangeText={setOther}
              placeholder={t("mission.otherPlaceholder")}
              placeholderTextColor={colors.textMuted}
              maxLength={200}
              keyboardAppearance={isDark ? "dark" : "light"}
            />
          )}

          <View style={styles.row}>
            <TouchableOpacity style={styles.keepBtn} onPress={onClose} activeOpacity={0.8}>
              <Text style={styles.keepText}>{t("mission.keep")}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.cancelBtn, !canConfirm && { opacity: 0.45 }]}
              disabled={!canConfirm}
              onPress={() => onConfirm?.(motif)}
              activeOpacity={0.85}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.cancelText}>{t("mission.confirmCancel")}</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const makeStyles = (c, isDark) =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: "rgba(0,0,0,0.6)",
      justifyContent: "center",
      paddingHorizontal: 20,
    },
    card: {
      backgroundColor: c.surface,
      borderRadius: 22,
      padding: 22,
      borderWidth: 1,
      borderColor: c.border,
    },
    iconWrap: {
      alignSelf: "center",
      width: 60,
      height: 60,
      borderRadius: 18,
      backgroundColor: "rgba(239,68,68,0.12)",
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 10,
    },
    title: { fontSize: 18, fontWeight: "800", color: c.text, textAlign: "center" },
    text: { fontSize: 13, color: c.textSecondary, textAlign: "center", marginTop: 6, lineHeight: 19 },
    warn: {
      flexDirection: "row",
      gap: 8,
      alignItems: "center",
      backgroundColor: "rgba(249,115,22,0.1)",
      borderColor: "rgba(249,115,22,0.3)",
      borderWidth: 1,
      borderRadius: 12,
      padding: 10,
      marginTop: 12,
    },
    warnText: { flex: 1, fontSize: 12, color: isDark ? "#FDBA74" : "#92400E", lineHeight: 17 },
    label: { fontSize: 12, fontWeight: "700", color: c.textSecondary, marginTop: 16, marginBottom: 6 },
    reason: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      paddingVertical: 10,
      paddingHorizontal: 12,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: c.border,
      marginBottom: 6,
    },
    reasonActive: { borderColor: c.purple, backgroundColor: c.surfaceAlt },
    reasonText: { fontSize: 14, color: c.textSecondary, flex: 1 },
    input: {
      borderWidth: 1,
      borderColor: c.border,
      borderRadius: 12,
      paddingHorizontal: 12,
      paddingVertical: 10,
      color: c.text,
      backgroundColor: c.surfaceAlt,
      marginTop: 2,
    },
    row: { flexDirection: "row", gap: 10, marginTop: 16 },
    keepBtn: {
      flex: 1,
      paddingVertical: 14,
      borderRadius: 14,
      alignItems: "center",
      backgroundColor: c.surfaceAlt,
      borderWidth: 1,
      borderColor: c.border,
    },
    keepText: { fontWeight: "700", color: c.text },
    cancelBtn: {
      flex: 1,
      paddingVertical: 14,
      borderRadius: 14,
      alignItems: "center",
      backgroundColor: "#EF4444",
    },
    cancelText: { fontWeight: "800", color: "#fff" },
  });
