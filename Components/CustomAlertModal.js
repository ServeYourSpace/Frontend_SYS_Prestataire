import React from "react";
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Pressable,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import useAppTheme from "../Features/theme/Useapptheme";

/**
 * CustomAlertModal
 * Modal d'alerte réutilisable, style ServeYourSpace (mauve/blanc).
 *
 * Props:
 * - visible: bool
 * - type: "error" | "warning" | "success" | "info" (change l'icône/couleur)
 * - title: string
 * - message: string
 * - confirmText: string (texte du bouton principal)
 * - onConfirm: () => void
 * - onClose: () => void (optionnel, sinon = onConfirm)
 * - showCancel: bool (affiche un bouton secondaire "Annuler")
 * - onCancel: () => void
 */
export default function CustomAlertModal({
  visible,
  type = "error",
  title = "Oups",
  message = "",
  confirmText = "Compris",
  onConfirm,
  onClose,
  showCancel = false,
  cancelText = "Annuler",
  onCancel,
}) {
  const { colors } = useAppTheme();
  const handleClose = onClose || onConfirm;

  // Les couleurs d'icône par type restent fixes (sémantique universelle,
  // pas liée au thème) — seul "info" reprend le violet de marque.
  const ICONS = {
    error: { name: "close-circle", color: "#FF4D67" },
    warning: { name: "alert-circle", color: "#FFB020" },
    success: { name: "checkmark-circle", color: "#22C55E" },
    info: { name: "information-circle", color: colors.purple },
  };
  const icon = ICONS[type] || ICONS.error;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
      statusBarTranslucent
    >
      <Pressable style={styles.overlay} onPress={handleClose}>
        <Pressable
          style={[
            styles.card,
            { backgroundColor: colors.surface, shadowColor: colors.purple },
          ]}
          onPress={() => {}}
        >
          {/* Halo icône */}
          <View
            style={[styles.iconHalo, { backgroundColor: `${icon.color}15` }]}
          >
            <View style={[styles.iconCircle, { backgroundColor: icon.color }]}>
              <Ionicons name={icon.name} size={30} color="#fff" />
            </View>
          </View>

          <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
          <Text style={[styles.message, { color: colors.textSecondary }]}>
            {message}
          </Text>

          <View style={styles.buttonRow}>
            {showCancel && (
              <TouchableOpacity
                style={[
                  styles.secondaryBtn,
                  {
                    backgroundColor: colors.surfaceAlt,
                    borderColor: colors.border,
                  },
                ]}
                activeOpacity={0.8}
                onPress={onCancel || handleClose}
              >
                <Text
                  style={[styles.secondaryBtnText, { color: colors.purple }]}
                >
                  {cancelText}
                </Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={[
                styles.primaryBtn,
                { backgroundColor: colors.purple, shadowColor: colors.purple },
                showCancel && { flex: 1 },
              ]}
              activeOpacity={0.85}
              onPress={onConfirm || handleClose}
            >
              <Text style={styles.primaryBtnText}>{confirmText}</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(26, 26, 46, 0.55)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
  },
  card: {
    width: "100%",
    maxWidth: 340,
    borderRadius: 24,
    paddingTop: 28,
    paddingBottom: 20,
    paddingHorizontal: 22,
    alignItems: "center",
    shadowOpacity: 0.25,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 12,
  },
  iconHalo: {
    width: 76,
    height: 76,
    borderRadius: 38,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 8,
    textAlign: "center",
  },
  message: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 22,
  },
  buttonRow: {
    flexDirection: "row",
    width: "100%",
    gap: 10,
  },
  primaryBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 14,
    alignItems: "center",
    shadowOpacity: 0.35,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  primaryBtnText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700",
  },
  secondaryBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 14,
    alignItems: "center",
    borderWidth: 1,
  },
  secondaryBtnText: {
    fontSize: 14,
    fontWeight: "700",
  },
});
