import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useTranslation } from "react-i18next";
import useAppTheme from "../Features/theme/Useapptheme";
import AcceptTerms from "./AcceptTerms";

// Ces dégradés restent identiques en clair/sombre : ce sont des accents de
// marque par type de profil, pas des couleurs de surface/texte.
const PROFILE_VISUALS = {
  PRESTATAIRE: {
    icon: "construct",
    gradient: ["#4C1D95", "#7C3AED", "#A78BFA"],
  },
  CLIENT: { icon: "person", gradient: ["#0369A1", "#0EA5E9", "#7DD3FC"] },
  PRESTATEUR_CLIENT: {
    icon: "people",
    gradient: ["#065F46", "#10B981", "#6EE7B7"],
  },
};

const PageThreeQuestionnaire = ({ formData, handleSubmit }) => {
  const { t } = useTranslation();
  const { colors, isDark } = useAppTheme();
  const [isSubmitting, setIsSubmitting] = useState(false);
  // CGU + confidentialité acceptées (obligatoire pour créer le compte)
  const [accepted, setAccepted] = useState(false);
  const [showTermsError, setShowTermsError] = useState(false);

  const type = formData.typeUtilisateur || "CLIENT";
  const visuals = PROFILE_VISUALS[type] || PROFILE_VISUALS.CLIENT;
  const copy = t(`auth.pageThree.profiles.${type}`, { returnObjects: true });

  const badgeBg = isDark ? colors.surface : "#F3F4F6";
  const checklistBg = isDark ? colors.surface : "#F9FAFB";

  const scaleIcon = useRef(new Animated.Value(0)).current;
  const fadeContent = useRef(new Animated.Value(0)).current;
  const slideContent = useRef(new Animated.Value(24)).current;
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.spring(scaleIcon, {
        toValue: 1,
        friction: 5,
        tension: 60,
        useNativeDriver: true,
      }),
      Animated.parallel([
        Animated.timing(fadeContent, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(slideContent, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1.08,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, []);

  const onConfirm = async () => {
    if (isSubmitting) return;
    if (!accepted) {
      setShowTermsError(true);
      return;
    }
    setIsSubmitting(true);
    try {
      await handleSubmit();
    } catch (error) {
      alert(t("auth.pageThree.registrationError"));
    } finally {
      setIsSubmitting(false);
    }
  };

  const title = formData.prenom
    ? t(`auth.pageThree.profiles.${type}.titleNamed`, {
        prenom: formData.prenom,
      })
    : copy.title;

  return (
    <View style={styles.wrapper}>
      <Animated.View style={{ opacity: fadeContent }}>
        <View style={[styles.badge, { backgroundColor: badgeBg }]}>
          <Text style={[styles.badgeText, { color: colors.textMuted }]}>
            {copy.badge}
          </Text>
        </View>
      </Animated.View>

      <View style={styles.iconZone}>
        <Animated.View
          style={[
            styles.pulseRing,
            {
              transform: [{ scale: pulse }],
              backgroundColor: visuals.gradient[1] + "33",
            },
          ]}
        />
        <Animated.View style={{ transform: [{ scale: scaleIcon }] }}>
          <LinearGradient colors={visuals.gradient} style={styles.iconCircle}>
            <Ionicons name={visuals.icon} size={44} color="#fff" />
          </LinearGradient>
        </Animated.View>
      </View>

      <Animated.View
        style={{
          opacity: fadeContent,
          transform: [{ translateY: slideContent }],
          alignItems: "center",
        }}
      >
        <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>
          {copy.subtitle}
        </Text>

        <View style={[styles.checklist, { backgroundColor: checklistBg }]}>
          <View style={styles.checkRow}>
            <Ionicons
              name="checkmark-circle"
              size={18}
              color={visuals.gradient[1]}
            />
            <Text style={[styles.checkText, { color: colors.textSecondary }]}>
              {t("auth.pageThree.checklist.accountCreated")}
            </Text>
          </View>
          <View style={styles.checkRow}>
            <Ionicons
              name="checkmark-circle"
              size={18}
              color={visuals.gradient[1]}
            />
            <Text style={[styles.checkText, { color: colors.textSecondary }]}>
              {t("auth.pageThree.checklist.identityVerified")}
            </Text>
          </View>
          <View style={styles.checkRow}>
            <Ionicons
              name="checkmark-circle"
              size={18}
              color={visuals.gradient[1]}
            />
            <Text style={[styles.checkText, { color: colors.textSecondary }]}>
              {t("auth.pageThree.checklist.readyToStart")}
            </Text>
          </View>
        </View>
      </Animated.View>

      <AcceptTerms checked={accepted} onChange={setAccepted} error={showTermsError} />

      <TouchableOpacity
        style={[
          styles.confirmButton,
          isSubmitting && styles.confirmButtonDisabled,
        ]}
        onPress={onConfirm}
        disabled={isSubmitting}
        activeOpacity={0.85}
      >
        <LinearGradient
          colors={visuals.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.confirmGradient}
        >
          {isSubmitting ? (
            <Text style={styles.buttonText}>
              {t("auth.pageThree.finalizing")}
            </Text>
          ) : (
            <>
              <Text style={styles.buttonText}>
                {t("auth.pageThree.letsGo")}
              </Text>
              <Ionicons name="arrow-forward" size={18} color="#fff" />
            </>
          )}
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );
};

export default PageThreeQuestionnaire;

const styles = StyleSheet.create({
  wrapper: { alignItems: "center", paddingVertical: 8 },
  badge: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    marginBottom: 20,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  iconZone: {
    width: 110,
    height: 110,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
  pulseRing: {
    position: "absolute",
    width: 110,
    height: 110,
    borderRadius: 55,
  },
  iconCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  title: {
    fontSize: 21,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 13.5,
    textAlign: "center",
    lineHeight: 19,
    paddingHorizontal: 8,
    marginBottom: 22,
  },
  checklist: {
    width: "100%",
    borderRadius: 14,
    padding: 16,
    marginBottom: 24,
    gap: 10,
  },
  checkRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  checkText: { fontSize: 13, fontWeight: "500" },
  confirmButton: {
    width: "100%",
    borderRadius: 14,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  confirmButtonDisabled: { opacity: 0.7 },
  confirmGradient: {
    flexDirection: "row",
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  buttonText: { color: "white", fontSize: 15, fontWeight: "800" },
});
