// CarteNationaleUploadScreen.js

import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
  Modal,
  Animated,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import {
  verifierCarteNationale,
  resetSubmitError,
  resetCarteNationale,
} from "../Features/carteNationale/carteNationaleSlice";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useDispatch, useSelector } from "react-redux";
import { useNavigation } from "@react-navigation/native";
import { useTranslation } from "react-i18next";
import VerificationStatusCard from "./VerificationStatusCard";
import useAppTheme from "../Features/theme/Useapptheme";
import AiConsentModal from "./AiConsentModal";
import { aConsenti, enregistrerConsentement } from "../utils/aiConsent";

// ─────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────

const toTitleCase = (str = "") =>
  str
    .toLowerCase()
    .split(" ")
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

const formatCinDateToIso = (dateStr = "") => {
  const parts = dateStr.split("-");

  if (parts.length !== 3) return dateStr;

  const [jj, mm, aaaa] = parts;

  return `${aaaa}-${mm}-${jj}`;
};

const mapSexeToGenre = (sexe) => {
  if (sexe === "F") return "Femelle";
  if (sexe === "M") return "Male";

  return "";
};

// ─────────────────────────────────────────────────────────────
// Loading Overlay
// ─────────────────────────────────────────────────────────────

const LoadingOverlay = ({ visible }) => {
  const { t } = useTranslation();
  const { colors } = useAppTheme();
  const overlayStyles = getOverlayStyles(colors);

  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let loop;

    if (visible) {
      pulse.setValue(0);

      loop = Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, {
            toValue: 1,
            duration: 900,
            useNativeDriver: true,
          }),
          Animated.timing(pulse, {
            toValue: 0,
            duration: 900,
            useNativeDriver: true,
          }),
        ]),
      );

      loop.start();
    }

    return () => loop && loop.stop();
  }, [visible]);

  const scale = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.4],
  });

  const ringOpacity = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.35, 0],
  });

  return (
    <Modal transparent visible={visible} animationType="fade">
      <View style={overlayStyles.backdrop}>
        <View style={overlayStyles.card}>
          <View style={overlayStyles.iconWrap}>
            <Animated.View
              style={[
                overlayStyles.pulseRing,
                {
                  transform: [{ scale }],
                  opacity: ringOpacity,
                },
              ]}
            />

            <LinearGradient
              colors={[colors.purpleDark, colors.purple]}
              style={overlayStyles.iconCircle}
            >
              <Ionicons name="shield-checkmark" size={26} color="#fff" />
            </LinearGradient>
          </View>

          <ActivityIndicator
            size="small"
            color={colors.purple}
            style={{ marginTop: 16 }}
          />

          <Text style={overlayStyles.title}>
            {t("carteNationale.verificationInProgress")}
          </Text>

          <Text style={overlayStyles.subtitle}>
            {t("carteNationale.verificationMessage")}
          </Text>
        </View>
      </View>
    </Modal>
  );
};

// ─────────────────────────────────────────────────────────────
// Main Screen
// ─────────────────────────────────────────────────────────────

const CarteNationaleUploadScreen = () => {
  const { t } = useTranslation();
  const { colors, isDark } = useAppTheme();
  const insets = useSafeAreaInsets();
  const styles = getStyles(colors, isDark);

  const dispatch = useDispatch();
  const navigation = useNavigation();

  const { isSubmitting, submitError, carte } = useSelector(
    (state) => state.carteNationale,
  );

  const [rectoUri, setRectoUri] = useState(null);
  const [versoUri, setVersoUri] = useState(null);
  // Accord avant d'envoyer la CIN à Groq (App Store 5.1.2(i))
  const [showConsent, setShowConsent] = useState(false);

  const isAccepted = carte?.valide === true && carte?.statut === "ACCEPTED";

  const isRejected = carte && !isAccepted;

  useEffect(() => {
    if (!isAccepted) return;

    console.log("=== CARTE OBJECT COMPLET ===", carte);

    console.log("=== cinSessionToken dans carte ===", carte.cinSessionToken);

    const timer = setTimeout(() => {
      navigation.replace("SignUp", {
        cinPrefill: {
          nom: toTitleCase(carte.nom),
          prenom: toTitleCase(carte.prenom),
          dateNaissance: formatCinDateToIso(carte.dateNaissance),
          genre: mapSexeToGenre(carte.sexe),
          cinSessionToken: carte.cinSessionToken,
        },
      });
    }, 1400);

    return () => clearTimeout(timer);
  }, [isAccepted]);

  const pickImage = async (setUri) => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();

    if (status !== "granted") {
      Alert.alert(
        t("carteNationale.permissionTitle"),
        t("carteNationale.permissionMessage"),
      );

      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      quality: 0.9,
      allowsEditing: true,
      aspect: [16, 10],
    });

    if (!result.canceled) {
      setUri(result.assets[0].uri);
    }
  };

  // Importer une photo déjà prise (galerie / fichiers) au lieu de la caméra.
  // Android 13+ et iOS 14+ utilisent le sélecteur système : pas de permission.
  const importImage = async (setUri) => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        quality: 0.9,
        allowsEditing: true,
        aspect: [16, 10],
      });

      if (!result.canceled && result.assets?.[0]?.uri) {
        setUri(result.assets[0].uri);
      }
    } catch (e) {
      Alert.alert(
        t("carteNationale.permissionTitle"),
        t("carteNationale.galleryError"),
      );
    }
  };

  // Photo déjà choisie : proposer de la reprendre ou d'en importer une autre
  const changeImage = (setUri) => {
    Alert.alert(t("carteNationale.changeTitle"), undefined, [
      { text: t("carteNationale.takePhoto"), onPress: () => pickImage(setUri) },
      { text: t("carteNationale.importPhoto"), onPress: () => importImage(setUri) },
      { text: t("common.cancel", "Annuler"), style: "cancel" },
    ]);
  };

  const removeImage = (setUri) => {
    setUri(null);
  };

  const canSubmit = rectoUri && versoUri && !isSubmitting;

  const handleSubmit = async () => {
    if (!rectoUri || !versoUri) {
      Alert.alert(
        t("carteNationale.missingPhotosTitle"),
        t("carteNationale.missingPhotosMessage"),
      );

      return;
    }

    if (!(await aConsenti("cin"))) {
      setShowConsent(true);
      return;
    }

    envoyer();
  };

  const envoyer = () => {
    dispatch(resetSubmitError());

    dispatch(
      verifierCarteNationale({
        rectoUri,
        versoUri,
      }),
    );
  };

  const handleRetry = () => {
    dispatch(resetCarteNationale());

    setRectoUri(null);
    setVersoUri(null);
  };

  const renderCaptureBox = (uri, setUri, label) => (
    <View style={styles.captureWrapper}>
      {uri ? (
        <TouchableOpacity
          style={styles.captureBox}
          onPress={() => changeImage(setUri)}
          activeOpacity={0.8}
          disabled={isSubmitting}
        >
          <Image source={{ uri }} style={styles.preview} />

          <TouchableOpacity
            style={styles.removeBtn}
            onPress={() => removeImage(setUri)}
            disabled={isSubmitting}
          >
            <Ionicons name="close-circle" size={22} color="#fff" />
          </TouchableOpacity>
        </TouchableOpacity>
      ) : (
        <View style={styles.captureBox}>
          <TouchableOpacity
            style={styles.choiceBtn}
            onPress={() => pickImage(setUri)}
            activeOpacity={0.8}
            disabled={isSubmitting}
          >
            <Ionicons name="camera" size={24} color={colors.purple} />
            <Text style={styles.captureLabel}>
              {t("carteNationale.takePhoto")}
            </Text>
          </TouchableOpacity>

          <View style={styles.choiceDivider} />

          <TouchableOpacity
            style={styles.choiceBtn}
            onPress={() => importImage(setUri)}
            activeOpacity={0.8}
            disabled={isSubmitting}
          >
            <Ionicons name="images" size={22} color={colors.purple} />
            <Text style={styles.captureLabel}>
              {t("carteNationale.importPhoto")}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      <Text style={styles.captureCaption}>{label}</Text>
    </View>
  );

  return (
    <ScrollView
      contentContainerStyle={[styles.container, { paddingTop: insets.top + 20 }]}
    >
      {/* Step */}
      <View style={styles.stepBadge}>
        <Text style={styles.stepBadgeText}>{t("carteNationale.step")}</Text>
      </View>

      {/* Title */}
      <Text style={styles.title}>{t("carteNationale.title")}</Text>

      {/* Description */}
      <Text style={styles.subtitle}>{t("carteNationale.subtitle")}</Text>

      {!isAccepted && (
        <>
          {/* Photos */}
          <View style={styles.row}>
            {renderCaptureBox(rectoUri, setRectoUri, t("carteNationale.front"))}

            {renderCaptureBox(versoUri, setVersoUri, t("carteNationale.back"))}
          </View>

          {/* Error */}
          {submitError && (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={18} color={colors.danger} />

              <Text style={styles.errorText}>{String(submitError)}</Text>
            </View>
          )}

          {/* Submit */}
          <TouchableOpacity
            onPress={handleSubmit}
            disabled={!canSubmit}
            activeOpacity={0.85}
          >
            <LinearGradient
              colors={
                !canSubmit
                  ? isDark
                    ? ["#3F2C6E", "#3F2C6E"]
                    : [colors.purpleLight, colors.purpleLight]
                  : isDark
                    ? ["#8B6BBE", "#5A3F82"]
                    : ["#8B6BBE", "#6A4C9C"]
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.submitButton}
            >
              <Text style={styles.submitButtonText}>
                {t("carteNationale.verifyButton")}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </>
      )}

      {/* Verification status */}
      {carte?.statut && (
        <VerificationStatusCard statut={carte.statut} message={carte.message} />
      )}

      {/* Accepted */}
      {isAccepted && (
        <Text style={styles.redirectHint}>
          {t("carteNationale.identityConfirmed", {
            firstName: toTitleCase(carte.prenom),
            lastName: toTitleCase(carte.nom),
          })}
        </Text>
      )}

      {/* Rejected */}
      {isRejected && (
        <TouchableOpacity style={styles.retryButton} onPress={handleRetry}>
          <Ionicons name="refresh" size={16} color={colors.purple} />

          <Text style={styles.retryButtonText}>
            {t("carteNationale.retry")}
          </Text>
        </TouchableOpacity>
      )}

      {/* Disclaimer */}
      <Text style={styles.disclaimer}>{t("carteNationale.disclaimer")}</Text>

      {/* Loading */}
      <LoadingOverlay visible={isSubmitting} />
      <AiConsentModal
        visible={showConsent}
        feature="cin"
        onAccept={async () => {
          await enregistrerConsentement("cin", true);
          setShowConsent(false);
          envoyer();
        }}
        onDecline={() => {
          setShowConsent(false);
          Alert.alert(t("aiConsent.cin.title"), t("aiConsent.cinDeclined"));
        }}
      />
    </ScrollView>
  );
};

// ─────────────────────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────────────────────

const getStyles = (colors, isDark) =>
  StyleSheet.create({
    container: {
      padding: 20,
      paddingBottom: 40,
      backgroundColor: colors.background,
      flexGrow: 1,
    },

    stepBadge: {
      alignSelf: "flex-start",
      backgroundColor: colors.surfaceAlt,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 999,
      marginBottom: 10,
    },

    stepBadgeText: {
      color: colors.purpleDark,
      fontSize: 11,
      fontWeight: "700",
    },

    title: {
      fontSize: 20,
      fontWeight: "700",
      color: colors.text,
      marginBottom: 6,
    },

    subtitle: {
      fontSize: 13,
      color: colors.textSecondary,
      marginBottom: 24,
      lineHeight: 18,
    },

    row: {
      flexDirection: "row",
      justifyContent: "space-between",
      gap: 12,
    },

    captureWrapper: {
      flex: 1,
    },

    captureBox: {
      height: 140,
      borderRadius: 12,
      borderWidth: 2,
      borderColor: colors.purple,
      borderStyle: "dashed",
      justifyContent: "center",
      alignItems: "center",
      overflow: "hidden",
      backgroundColor: colors.surfaceAlt,
    },

    placeholder: {
      alignItems: "center",
      gap: 6,
    },

    choiceBtn: {
      flex: 1,
      width: "100%",
      alignItems: "center",
      justifyContent: "center",
      gap: 4,
      paddingHorizontal: 6,
    },

    choiceDivider: {
      height: 1,
      width: "70%",
      backgroundColor: colors.purple,
      opacity: 0.25,
    },

    captureLabel: {
      textAlign: "center",
      color: colors.purple,
      fontWeight: "600",
      fontSize: 13,
    },

    captureCaption: {
      textAlign: "center",
      marginTop: 6,
      fontSize: 12,
      color: colors.textSecondary,
    },

    preview: {
      width: "100%",
      height: "100%",
      resizeMode: "cover",
    },

    removeBtn: {
      position: "absolute",
      top: 6,
      right: 6,
      backgroundColor: "rgba(0,0,0,0.5)",
      borderRadius: 12,
    },

    errorBox: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      backgroundColor: isDark ? "rgba(239,68,68,0.15)" : "#FEF2F2",
      padding: 12,
      borderRadius: 8,
      marginTop: 16,
    },

    errorText: {
      color: colors.danger,
      flex: 1,
      fontSize: 13,
    },

    submitButton: {
      marginTop: 28,
      backgroundColor: colors.purple,
      paddingVertical: 15,
      borderRadius: 10,
      alignItems: "center",
    },

    submitButtonDisabled: {
      backgroundColor: colors.purpleLight,
    },

    submitButtonText: {
      color: "#fff",
      fontWeight: "700",
      fontSize: 16,
    },

    redirectHint: {
      marginTop: 12,
      textAlign: "center",
      fontSize: 13,
      color: colors.purpleDark,
      fontWeight: "600",
    },

    retryButton: {
      marginTop: 16,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 6,
      paddingVertical: 10,
    },

    retryButtonText: {
      color: colors.purple,
      fontWeight: "700",
      fontSize: 13,
    },

    disclaimer: {
      marginTop: 16,
      fontSize: 11,
      color: colors.textMuted,
      textAlign: "center",
      lineHeight: 16,
    },
  });

const getOverlayStyles = (colors) =>
  StyleSheet.create({
    backdrop: {
      flex: 1,
      backgroundColor: "rgba(17, 24, 39, 0.55)",
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: 32,
    },

    card: {
      width: "100%",
      backgroundColor: colors.surface,
      borderRadius: 20,
      paddingVertical: 32,
      paddingHorizontal: 24,
      alignItems: "center",
      shadowColor: "#000",
      shadowOpacity: 0.2,
      shadowRadius: 20,
      shadowOffset: {
        width: 0,
        height: 10,
      },
      elevation: 10,
    },

    iconWrap: {
      width: 64,
      height: 64,
      alignItems: "center",
      justifyContent: "center",
    },

    pulseRing: {
      position: "absolute",
      width: 64,
      height: 64,
      borderRadius: 32,
      backgroundColor: colors.purple,
    },

    iconCircle: {
      width: 52,
      height: 52,
      borderRadius: 26,
      alignItems: "center",
      justifyContent: "center",
    },

    title: {
      marginTop: 18,
      fontSize: 15,
      fontWeight: "700",
      color: colors.text,
    },

    subtitle: {
      marginTop: 6,
      fontSize: 12,
      color: colors.textSecondary,
      textAlign: "center",
      lineHeight: 17,
    },
    submitButton: {
      marginTop: 28,
      paddingVertical: 15,
      borderRadius: 10,
      alignItems: "center",
    },

    submitButtonText: {
      color: "#fff",
      fontWeight: "700",
      fontSize: 16,
    },
  });

export default CarteNationaleUploadScreen;
