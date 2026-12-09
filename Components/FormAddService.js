import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Modal,
} from "react-native";
import useAppTheme from "../Features/theme/Useapptheme";

const FormAddService = ({ visible, onClose, onSubmit }) => {
  const { colors, isDark } = useAppTheme();
  const [intitule, setIntitule] = useState("");
  const [detail, setDetail] = useState("");
  const [message, setMessage] = useState("");

  const resetForm = () => {
    setIntitule("");
    setDetail("");
    setMessage("");
  };

  const handleSubmit = async () => {
    if (!intitule || !detail) {
      setMessage("⚠️ Veuillez remplir tous les champs.");
      return;
    }

    try {
      await onSubmit({ intitule, detail });
      setMessage("✅ Service ajouté avec succès !");
      setTimeout(() => {
        resetForm();
        onClose();
      }, 1000);
    } catch (error) {
      setMessage(`⚠️ ${error}`);
    }
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <KeyboardAvoidingView
        behavior="padding"
        style={[
          styles.overlay,
          { backgroundColor: isDark ? "rgba(0,0,0,0.6)" : "rgba(0,0,0,0.2)" },
        ]}
      >
        <View style={[styles.modal, { backgroundColor: colors.surface }]}>
          <Text style={[styles.title, { color: colors.purple }]}>
            Service introuvable ?{"\n"}Ajoute-le.
          </Text>

          <Text style={[styles.label, { color: colors.textSecondary }]}>
            Intitulé du service
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.surfaceAlt,
                borderColor: colors.border,
                color: colors.text,
              },
            ]}
            placeholder="nom du service"
            placeholderTextColor={colors.textMuted}
            value={intitule}
            onChangeText={setIntitule}
          />

          <Text style={[styles.label, { color: colors.textSecondary }]}>
            Détail du service
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                height: 60,
                backgroundColor: colors.surfaceAlt,
                borderColor: colors.border,
                color: colors.text,
              },
            ]}
            placeholder="Description du service"
            placeholderTextColor={colors.textMuted}
            value={detail}
            onChangeText={setDetail}
            multiline
          />

          {message ? (
            <Text style={[styles.message, { color: colors.textSecondary }]}>
              {message}
            </Text>
          ) : null}

          <TouchableOpacity
            style={[styles.button, { backgroundColor: colors.purple }]}
            onPress={handleSubmit}
          >
            <Text style={styles.buttonText}>Vérifier</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.closeBtn} onPress={handleClose}>
            <Text style={[styles.closeText, { color: colors.purple }]}>
              Fermer
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: "center", alignItems: "center" },
  modal: {
    width: "85%",
    borderRadius: 18,
    padding: 22,
    alignItems: "stretch",
    elevation: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 18,
    textAlign: "center",
  },
  label: { fontSize: 14, marginTop: 8, marginBottom: 2 },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    fontSize: 15,
    marginBottom: 8,
  },
  button: {
    borderRadius: 8,
    paddingVertical: 12,
    marginTop: 12,
    alignItems: "center",
  },
  buttonText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  closeBtn: { alignItems: "center", marginTop: 10 },
  closeText: { fontSize: 14 },
  message: { textAlign: "center", marginVertical: 6 },
});

export default FormAddService;
