import React, { useEffect, useMemo, useState } from "react";
import { Modal, View, Text, TouchableOpacity, StyleSheet, Pressable, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import useAppTheme from "../../Features/theme/Useapptheme";
import ReportModal from "./ReportModal";
import { bloquer, debloquer, etatBlocage, participants, signaler } from "../../utils/moderation";

/**
 * Bouton « ⋯ » de l'en-tête du chat : signaler la personne ou la bloquer.
 * categorie : catégorie du ticket support ("PROBLEME_PRESTATAIRE" côté client,
 * "PROBLEME_CLIENT" côté prestataire).
 * onBlockedChange(bool) : true si l'un des deux a bloqué l'autre (la saisie est alors coupée).
 */
export default function ChatSafetyMenu({ conversationId, categorie, otherUserName, onBlockedChange }) {
  const { t } = useTranslation();
  const { colors, isDark } = useAppTheme();
  const styles = useMemo(() => makeStyles(colors, isDark), [colors, isDark]);
  const [open, setOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [confirmBlock, setConfirmBlock] = useState(false);
  const [busy, setBusy] = useState(false);
  const [info, setInfo] = useState(null); // {autreId, bloqueParMoi, bloqueParAutre, propositionId}

  const charger = async () => {
    if (!conversationId) return;
    try {
      const [etat, part] = await Promise.all([etatBlocage(conversationId), participants(conversationId)]);
      const next = { ...etat, propositionId: part?.propositionId };
      setInfo(next);
      onBlockedChange?.(!!(next.bloqueParMoi || next.bloqueParAutre));
    } catch (e) {
      // pas bloquant : le menu reste disponible au prochain essai
    }
  };

  useEffect(() => {
    setInfo(null);
    charger();
  }, [conversationId]);

  const basculerBlocage = async () => {
    if (!info?.autreId) return;
    setBusy(true);
    try {
      if (info.bloqueParMoi) {
        await debloquer(info.autreId);
      } else {
        await bloquer(info.autreId, conversationId);
        // Prévenir l'équipe (App Store : un blocage doit pouvoir être examiné)
        signaler({
          categorie,
          sujet: t("safety.blockSubject"),
          details: t("safety.blockDetails", { name: otherUserName || "" }),
          signaleId: info.autreId,
          propositionId: info.propositionId,
        }).catch(() => {});
      }
      await charger();
    } finally {
      setBusy(false);
      setConfirmBlock(false);
      setOpen(false);
    }
  };

  return (
    <>
      <TouchableOpacity
        onPress={() => {
          charger();
          setOpen(true);
        }}
        style={styles.trigger}
        hitSlop={8}
        accessibilityLabel={t("safety.menu")}
      >
        <Ionicons name="ellipsis-horizontal" size={20} color={colors.purple} />
      </TouchableOpacity>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => !busy && setOpen(false)}>
          <Pressable style={styles.sheet}>
            {confirmBlock ? (
              <>
                <Text style={styles.title}>
                  {t("safety.blockConfirmTitle", { name: otherUserName || "" })}
                </Text>
                <Text style={styles.sub}>{t("safety.blockConfirmText")}</Text>
                <TouchableOpacity style={[styles.row, styles.danger]} onPress={basculerBlocage} disabled={busy}>
                  {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.dangerText}>{t("safety.block")}</Text>}
                </TouchableOpacity>
                <TouchableOpacity style={styles.cancel} onPress={() => setConfirmBlock(false)} disabled={busy}>
                  <Text style={styles.cancelText}>{t("safety.cancel")}</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <TouchableOpacity
                  style={styles.row}
                  onPress={() => {
                    setOpen(false);
                    setReportOpen(true);
                  }}
                >
                  <Ionicons name="flag-outline" size={20} color={colors.danger} />
                  <Text style={styles.rowText}>{t("safety.report")}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.row}
                  disabled={!info?.autreId || busy}
                  onPress={() => (info?.bloqueParMoi ? basculerBlocage() : setConfirmBlock(true))}
                >
                  <Ionicons
                    name={info?.bloqueParMoi ? "lock-open-outline" : "ban-outline"}
                    size={20}
                    color={colors.danger}
                  />
                  <Text style={styles.rowText}>
                    {info?.bloqueParMoi ? t("safety.unblock") : t("safety.block")}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.cancel} onPress={() => setOpen(false)}>
                  <Text style={styles.cancelText}>{t("safety.cancel")}</Text>
                </TouchableOpacity>
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>

      <ReportModal
        visible={reportOpen}
        onClose={() => setReportOpen(false)}
        title={t("safety.reportUser", { name: otherUserName || "" })}
        ticket={{
          categorie,
          sujet: t("safety.reportSubject"),
          signaleId: info?.autreId,
          propositionId: info?.propositionId,
        }}
      />
    </>
  );
}

const makeStyles = (colors, isDark) =>
  StyleSheet.create({
    trigger: {
      width: 36,
      height: 36,
      borderRadius: 18,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.surfaceAlt,
      marginRight: 8,
    },
    backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.6)", justifyContent: "flex-end" },
    sheet: {
      backgroundColor: colors.surface,
      borderTopLeftRadius: 26,
      borderTopRightRadius: 26,
      padding: 20,
      paddingBottom: 34,
      borderWidth: isDark ? 1 : 0,
      borderColor: colors.border,
    },
    title: { fontSize: 17, fontWeight: "800", color: colors.text, marginBottom: 6 },
    sub: { fontSize: 13.5, color: colors.textSecondary, marginBottom: 12, lineHeight: 19 },
    row: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      paddingVertical: 15,
      paddingHorizontal: 6,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.border,
    },
    rowText: { fontSize: 15, fontWeight: "700", color: colors.text },
    danger: { backgroundColor: colors.danger, borderRadius: 14, justifyContent: "center", borderBottomWidth: 0 },
    dangerText: { color: "#fff", fontWeight: "800", fontSize: 15 },
    cancel: { paddingVertical: 14, alignItems: "center" },
    cancelText: { color: colors.textSecondary, fontWeight: "700" },
  });
