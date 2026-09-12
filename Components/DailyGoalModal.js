import React, { useState, useEffect, useRef } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Animated,
  Easing,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Circle, Line, Path, Polyline, G } from "react-native-svg";
import { useTranslation } from "react-i18next";
import useAppTheme from "../Features/theme/Useapptheme";

// ─── Anneau pulsant ────────────────────────────────────────────────────────
const PulseRing = ({ delay = 0 }) => {
  const scale = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.timing(scale, {
            toValue: 2,
            duration: 1800,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(opacity, {
            toValue: 0,
            duration: 1800,
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(scale, {
            toValue: 1,
            duration: 0,
            useNativeDriver: true,
          }),
          Animated.timing(opacity, {
            toValue: 0.5,
            duration: 0,
            useNativeDriver: true,
          }),
        ]),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, []);

  return (
    <Animated.View style={[styles.ring, { opacity, transform: [{ scale }] }]} />
  );
};

// ─── Icône cible flottante ─────────────────────────────────────────────────
const FloatingTargetIcon = () => {
  const translateY = useRef(new Animated.Value(0)).current;
  const rotate = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(translateY, {
            toValue: -8,
            duration: 1300,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(rotate, {
            toValue: 1,
            duration: 1300,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(translateY, {
            toValue: 0,
            duration: 1300,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(rotate, {
            toValue: 0,
            duration: 1300,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ]),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, []);

  const rotateInterpolate = rotate.interpolate({
    inputRange: [0, 1],
    outputRange: ["-3deg", "3deg"],
  });

  return (
    <Animated.View
      style={{ transform: [{ translateY }, { rotate: rotateInterpolate }] }}
    >
      <Svg width={36} height={36} viewBox="0 0 24 24" fill="none">
        <Circle cx="12" cy="12" r="10" stroke="#7c3aed" strokeWidth="1.8" />
        <Circle cx="12" cy="12" r="6" stroke="#7c3aed" strokeWidth="1.8" />
        <Circle cx="12" cy="12" r="2" fill="#7c3aed" />
        <Line
          x1="12"
          y1="2"
          x2="12"
          y2="5"
          stroke="#7c3aed"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <Line
          x1="12"
          y1="19"
          x2="12"
          y2="22"
          stroke="#7c3aed"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <Line
          x1="2"
          y1="12"
          x2="5"
          y2="12"
          stroke="#7c3aed"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <Line
          x1="19"
          y1="12"
          x2="22"
          y2="12"
          stroke="#7c3aed"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </Svg>
    </Animated.View>
  );
};

// ─── Modal principal ───────────────────────────────────────────────────────
const DailyGoalModal = ({
  visible,
  onConfirm,
  onClose,
  currentAchieved = 0,
}) => {
  const { t } = useTranslation();
  const { colors } = useAppTheme(); // 👈 le thème courant, se met à jour tout seul
  const [montant, setMontant] = useState("");
  const [focused, setFocused] = useState(false);

  const cardScale = useRef(new Animated.Value(0.88)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      setMontant("");
      Animated.parallel([
        Animated.spring(cardScale, {
          toValue: 1,
          friction: 7,
          tension: 60,
          useNativeDriver: true,
        }),
        Animated.timing(cardOpacity, {
          toValue: 1,
          duration: 280,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      cardScale.setValue(0.88);
      cardOpacity.setValue(0);
    }
  }, [visible]);

  const parsedVal = parseFloat(montant);
  const hasValue = montant.length > 0 && !isNaN(parsedVal);
  const isTooLow = hasValue && parsedVal <= currentAchieved;
  const isValid = hasValue && parsedVal > 0 && !isTooLow;

  const handleConfirm = () => {
    if (!isValid) return;
    onConfirm(parsedVal);
    setMontant("");
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.overlay}
      >
        <Animated.View
          style={[
            styles.animWrapper,
            { opacity: cardOpacity, transform: [{ scale: cardScale }] },
          ]}
        >
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <LinearGradient
              colors={["#8B6BBE", "#a98de0", "#6A4C9C"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.topStripe}
            />

            <View
              style={[styles.iconWrap, { backgroundColor: colors.surfaceAlt }]}
            >
              <PulseRing delay={0} />
              <PulseRing delay={800} />
              <FloatingTargetIcon />
            </View>

            <Text style={[styles.title, { color: colors.text }]}>
              {t("dailyGoal.title")}
            </Text>
            <Text style={[styles.sub, { color: colors.textSecondary }]}>
              {t("dailyGoal.subtitle")}
            </Text>

            {currentAchieved > 0 && (
              <Text style={[styles.currentInfo, { color: colors.purple }]}>
                {t("dailyGoal.alreadyEarned")}{" "}
                <Text style={styles.currentInfoAmount}>
                  {currentAchieved} {t("components.proposalCard.currency")}
                </Text>
              </Text>
            )}

            <View
              style={[
                styles.inputRow,
                {
                  borderColor: colors.border,
                  backgroundColor: colors.surfaceAlt,
                },
                focused && { borderColor: colors.purple },
                isTooLow && styles.inputRowError,
              ]}
            >
              <TextInput
                style={[styles.input, { color: colors.text }]}
                placeholder={t("dailyGoal.placeholder")}
                placeholderTextColor={colors.textMuted}
                keyboardType="numeric"
                value={montant}
                onChangeText={setMontant}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
              />
              <Text style={[styles.currency, { color: colors.purple }]}>
                {t("components.proposalCard.currency")}
              </Text>
            </View>

            {isTooLow && (
              <Text style={styles.errorText}>
                {t("dailyGoal.tooLowError", {
                  amount: currentAchieved,
                  currency: t("components.proposalCard.currency"),
                })}
              </Text>
            )}

            <LinearGradient
              colors={isValid ? ["#8B6BBE", "#6A4C9C"] : ["#cfc6e8", "#b9adde"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.btn}
            >
              <TouchableOpacity
                onPress={handleConfirm}
                activeOpacity={isValid ? 0.8 : 1}
                disabled={!isValid}
                style={styles.btnInner}
              >
                <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                  <Polyline
                    points="20 6 9 17 4 12"
                    stroke="white"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </Svg>
                <Text style={styles.btnText}>{t("dailyGoal.confirmBtn")}</Text>
              </TouchableOpacity>
            </LinearGradient>

            <TouchableOpacity
              onPress={onClose}
              style={styles.skip}
              activeOpacity={0.6}
            >
              <Text style={[styles.skipText, { color: colors.textMuted }]}>
                {t("dailyGoal.later")}
              </Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(10,5,30,0.72)",
    justifyContent: "center",
    alignItems: "center",
  },
  animWrapper: { width: "85%" },
  card: {
    borderRadius: 28,
    paddingHorizontal: 26,
    paddingTop: 10,
    paddingBottom: 26,
    alignItems: "center",
    overflow: "hidden",
    borderWidth: 1,
  },
  topStripe: { height: 4, width: "130%", marginBottom: 24, borderRadius: 2 },
  iconWrap: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },
  ring: {
    position: "absolute",
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 2,
    borderColor: "rgba(139,107,190,0.5)",
  },
  title: {
    fontSize: 20,
    fontWeight: "800",
    marginBottom: 6,
    letterSpacing: -0.3,
  },
  sub: {
    fontSize: 13,
    textAlign: "center",
    marginBottom: 10,
    lineHeight: 19,
    paddingHorizontal: 8,
  },
  currentInfo: {
    fontSize: 12,
    marginBottom: 14,
    textAlign: "center",
  },
  currentInfoAmount: { fontWeight: "800" },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 2,
    borderRadius: 16,
    paddingHorizontal: 14,
    marginBottom: 8,
    width: "100%",
  },
  inputRowError: { borderColor: "#EF4444", backgroundColor: "#fef2f2" },
  errorText: {
    fontSize: 12,
    color: "#EF4444",
    marginBottom: 12,
    textAlign: "center",
    paddingHorizontal: 4,
  },
  input: {
    flex: 1,
    fontSize: 22,
    fontWeight: "700",
    paddingVertical: 13,
  },
  currency: {
    fontSize: 15,
    fontWeight: "700",
    marginLeft: 6,
  },
  btn: { borderRadius: 16, width: "100%", marginTop: 6, marginBottom: 12 },
  btnInner: {
    paddingVertical: 15,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 9,
  },
  btnText: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 15,
    letterSpacing: 0.1,
  },
  skip: { paddingVertical: 6, paddingHorizontal: 12 },
  skipText: { fontSize: 13 },
});

export default DailyGoalModal;
