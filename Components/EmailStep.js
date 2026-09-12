import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Image,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useTranslation } from "react-i18next";

/**
 * EmailStep — purement présentationnel.
 * Ne dispatch RIEN lui-même : il appelle juste onSubmit(email), et c'est
 * le parent (PageTwoQuestionnaire) qui dispatch sendOtp(...) du slice.
 *
 * Props:
 *  formData, setFormData
 *  onSubmit(email)   — appelé quand l'email est valide
 *  loading
 *  errorMessage
 *  colors, isDark    — thème courant (fourni par PageTwoQuestionnaire)
 */
const EmailStep = ({
  formData,
  setFormData,
  onSubmit,
  loading = false,
  errorMessage = "",
  colors,
  isDark,
}) => {
  const { t } = useTranslation();
  const [focused, setFocused] = useState(false);
  const [touched, setTouched] = useState(false);

  // Fond d'erreur non exposé par le thème de référence : dérivé localement.
  const errorBg = isDark ? "#3A1518" : "#FEF2F2";

  const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;
  const isValid = emailRegex.test(formData.email || "");

  const handlePickImage = async () => {
    try {
      const { status } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        alert(t("auth.pageTwo.galleryPermissionDenied"));
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 1,
      });
      if (!result.canceled && result.assets?.length > 0) {
        setFormData((prev) => ({ ...prev, photoUri: result.assets[0].uri }));
      }
    } catch (error) {
      console.error("Erreur lors de la sélection d'image:", error);
      alert(t("auth.pageTwo.imagePickError"));
    }
  };

  const handleNext = () => {
    setTouched(true);
    if (!isValid || loading) return;
    onSubmit?.(formData.email);
  };

  return (
    <View>
      <View style={styles.center}>
        <View style={styles.avatarContainer}>
          <View style={[styles.avatarRing, { borderColor: colors.purple }]}>
            <View style={[styles.avatar, { backgroundColor: colors.purple }]}>
              {formData.photoUri ? (
                <Image
                  source={{ uri: formData.photoUri }}
                  style={{ width: 92, height: 92, borderRadius: 46 }}
                />
              ) : (
                <Ionicons name="person" size={38} color="#fff" />
              )}
            </View>
          </View>
          <TouchableOpacity
            style={[
              styles.addButton,
              { backgroundColor: colors.purple, borderColor: colors.surface },
            ]}
            onPress={handlePickImage}
            activeOpacity={0.8}
          >
            <Ionicons name="camera" size={16} color="#fff" />
          </TouchableOpacity>
        </View>
        <Text style={[styles.title, { color: colors.text }]}>
          {t("auth.pageTwo.emailStepTitle")}
        </Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>
          {t("auth.pageTwo.emailStepSubtitle")}
        </Text>
      </View>

      <View
        style={[
          styles.inputBox,
          { borderColor: colors.border, backgroundColor: colors.surfaceAlt },
          focused && {
            borderColor: colors.purple,
            backgroundColor: colors.surface,
          },
          touched &&
            !isValid && {
              borderColor: colors.danger,
              backgroundColor: errorBg,
            },
        ]}
      >
        <Ionicons
          name="mail-outline"
          size={18}
          color={
            touched && !isValid
              ? colors.danger
              : focused
                ? colors.purple
                : colors.purpleLight
          }
        />
        <TextInput
          style={[styles.input, { color: colors.text }]}
          placeholder={t("auth.pageTwo.emailPlaceholder")}
          placeholderTextColor={colors.purpleLight}
          value={formData.email}
          onChangeText={(text) => setFormData({ ...formData, email: text })}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          autoCapitalize="none"
          keyboardType="email-address"
        />
      </View>
      {touched && !isValid && (
        <Text style={[styles.errorText, { color: colors.danger }]}>
          {t("auth.pageTwo.invalidEmail")}
        </Text>
      )}
      {!!errorMessage && (
        <Text style={[styles.errorText, { color: colors.danger }]}>
          {errorMessage}
        </Text>
      )}

      <TouchableOpacity
        style={[
          styles.confirmButton,
          { backgroundColor: colors.purple, shadowColor: colors.purple },
          loading && styles.confirmButtonDisabled,
        ]}
        onPress={handleNext}
        activeOpacity={0.85}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading
            ? t("auth.pageTwo.sendingCode")
            : t("auth.pageTwo.receiveCode")}
        </Text>
        {!loading && <Ionicons name="arrow-forward" size={18} color="#fff" />}
      </TouchableOpacity>
    </View>
  );
};

export default EmailStep;

const styles = StyleSheet.create({
  center: { alignItems: "center", marginBottom: 18 },
  avatarContainer: {
    width: 106,
    height: 106,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  avatarRing: {
    width: 106,
    height: 106,
    borderRadius: 53,
    borderWidth: 2,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
  },
  avatar: {
    width: 92,
    height: 92,
    borderRadius: 46,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  addButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    position: "absolute",
    bottom: 0,
    right: 0,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
  },
  title: { fontWeight: "800", fontSize: 19 },
  subtitle: { fontSize: 13, marginTop: 2, textAlign: "center" },
  inputBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1.5,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 10,
  },
  input: {
    flex: 1,
    fontSize: 15,
    fontWeight: "500",
    padding: 0,
  },
  errorText: {
    fontSize: 12,
    marginTop: -6,
    marginBottom: 10,
    marginLeft: 4,
  },
  confirmButton: {
    flexDirection: "row",
    paddingVertical: 15,
    marginTop: 16,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  confirmButtonDisabled: { opacity: 0.6 },
  buttonText: { color: "white", fontSize: 15, fontWeight: "800" },
});
