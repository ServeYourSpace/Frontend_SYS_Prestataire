import React, { useEffect, useMemo, useState } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useTranslation } from "react-i18next";
import useAppTheme from "../../Features/theme/Useapptheme";
import { MOTIFS_SIGNALEMENT, signaler } from "../../utils/moderation";

/**
 * Formulaire de signalement : motif + détails, envoyé au support.
 * ticket : { categorie, signaleId, propositionId, contexte } (contexte = texte ajouté à la description,
 * ex. la réponse de ServiBot signalée).
 */
export default function ReportModal({ visible, onClose, ticket, title }) {
  const { t } = useTranslation();
  const { colors, isDark } = useAppTheme();
  const styles = useMemo(() => makeStyles(colors, isDark), [colors, isDark]);
  const [motif, setMotif] = useState(null);
  const [details, setDetails] = useState("");
  const [etat, setEtat] = useState("form"); // form | sending | done | error

  useEffect(() => {
    if (visible) {
      setMotif(null);
      setDetails("");
      setEtat("form");
    }
  }, [visible]);

  const envoyer = async () => {
    if (!motif) return;
    setEtat("sending");
    try {
      const libelle = t(`safety.reasons.${motif}`);
      await signaler({
        categorie: ticket?.categorie || "AUTRE",
        sujet: `${ticket?.sujet || t("safety.reportSubject")} : ${libelle}`,
        details: [details.trim(), ticket?.contexte].filter(Boolean).join("\n\n---\n"),
        signaleId: ticket?.signaleId,
        propositionId: ticket?.propositionId,
      });
      setEtat("done");
    } catch (e) {
      setEtat("error");
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.backdrop}>
        <View style={styles.sheet}>
          {etat === "done" ? (
            <>
              <Text style={styles.title}>{t("safety.reportSent")}</Text>
              <Text style={styles.sub}>{t("safety.reportSentText")}</Text>
              <TouchableOpacity style={styles.primary} onPress={onClose}>
                <Text style={styles.primaryText}>{t("safety.ok")}</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <Text style={styles.title}>{title || t("safety.reportTitle")}</Text>
              <Text style={styles.sub}>{t("safety.reportWhy")}</Text>
              <View style={styles.chips}>
                {MOTIFS_SIGNALEMENT.map((m) => (
                  <TouchableOpacity
                    key={m}
                    onPress={() => setMotif(m)}
                    style={[styles.chip, motif === m && styles.chipOn]}
                  >
                    <Text style={[styles.chipText, motif === m && styles.chipTextOn]}>
                      {t(`safety.reasons.${m}`)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <TextInput
                value={details}
                onChangeText={setDetails}
                placeholder={t("safety.detailsPlaceholder")}
                placeholderTextColor={colors.textMuted}
                style={styles.input}
                multiline
                maxLength={1000}
              />
              {etat === "error" && <Text style={styles.error}>{t("safety.error")}</Text>}
              <TouchableOpacity
                style={[styles.primary, !motif && styles.disabled]}
                onPress={envoyer}
                disabled={!motif || etat === "sending"}
              >
                {etat === "sending" ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.primaryText}>{t("safety.send")}</Text>
                )}
              </TouchableOpacity>
              <TouchableOpacity style={styles.secondary} onPress={onClose}>
                <Text style={styles.secondaryText}>{t("safety.cancel")}</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const makeStyles = (colors, isDark) =>
  StyleSheet.create({
    backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.6)", justifyContent: "flex-end" },
    sheet: {
      backgroundColor: colors.surface,
      borderTopLeftRadius: 26,
      borderTopRightRadius: 26,
      padding: 22,
      paddingBottom: 34,
      borderWidth: isDark ? 1 : 0,
      borderColor: colors.border,
    },
    title: { fontSize: 18, fontWeight: "800", color: colors.text, marginBottom: 6 },
    sub: { fontSize: 13.5, color: colors.textSecondary, marginBottom: 14, lineHeight: 19 },
    chips: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 14 },
    chip: {
      paddingHorizontal: 14,
      paddingVertical: 9,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surfaceAlt,
    },
    chipOn: { backgroundColor: "#5B17EB", borderColor: "#5B17EB" },
    chipText: { color: colors.text, fontWeight: "600", fontSize: 13 },
    chipTextOn: { color: "#fff" },
    input: {
      minHeight: 80,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surfaceAlt,
      color: colors.text,
      padding: 12,
      textAlignVertical: "top",
    },
    error: { color: colors.danger, marginTop: 10, fontWeight: "600" },
    primary: {
      backgroundColor: "#5B17EB",
      borderRadius: 14,
      paddingVertical: 14,
      alignItems: "center",
      marginTop: 16,
    },
    disabled: { opacity: 0.45 },
    primaryText: { color: "#fff", fontWeight: "800", fontSize: 15 },
    secondary: { paddingVertical: 12, alignItems: "center" },
    secondaryText: { color: colors.textSecondary, fontWeight: "700" },
  });
