import React from "react";
import { View, Text, Modal, Pressable, StyleSheet } from "react-native";
import { useTranslation } from "react-i18next";
import useAppTheme from "../Features/theme/Useapptheme";

const LogoutModal = ({ visible, onConfirm, onCancel }) => {
  const { t } = useTranslation();
  const { colors } = useAppTheme(); // 👈 le thème courant, se met à jour tout seul

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View style={styles.modalOverlay}>
        <View
          style={[styles.modalContent, { backgroundColor: colors.surface }]}
        >
          <Text style={[styles.modalTitle, { color: colors.text }]}>
            {t("dashboard.logoutTitle")}
          </Text>
          <Text style={[styles.modalMessage, { color: colors.textSecondary }]}>
            {t("dashboard.logoutMessage")}
          </Text>
          <View style={styles.modalButtonsRow}>
            <Pressable
              style={[styles.logoutButton, { backgroundColor: colors.purple }]}
              onPress={onConfirm}
            >
              <Text style={styles.logoutButtonText}>
                {t("dashboard.logoutConfirm")}
              </Text>
            </Pressable>
            <Pressable
              style={[
                styles.cancelButton,
                { backgroundColor: colors.surface, borderColor: colors.purple },
              ]}
              onPress={onCancel}
            >
              <Text style={[styles.cancelButtonText, { color: colors.purple }]}>
                {t("common.cancel")}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    borderRadius: 16,
    padding: 24,
    width: "80%",
    alignItems: "center",
    elevation: 10,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 10,
  },
  modalMessage: {
    fontSize: 16,
    marginBottom: 24,
    textAlign: "center",
  },
  modalButtonsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
  },
  logoutButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    marginRight: 8,
  },
  logoutButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  cancelButton: {
    flex: 1,
    borderWidth: 2,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    marginLeft: 8,
  },
  cancelButtonText: {
    fontWeight: "bold",
    fontSize: 16,
  },
});

export default LogoutModal;
