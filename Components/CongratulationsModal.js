import React, { useEffect, useRef } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
  Easing,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CARD_WIDTH = SCREEN_WIDTH * 0.85;

// ─── Particule dorée (rond ou barre) ────────────────────────────────────────
const GoldParticle = ({ delay, left, isBar, color, size, duration }) => {
  const translateY = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.timing(translateY, {
            toValue: -200,
            duration,
            easing: Easing.linear,
            useNativeDriver: true,
          }),
          Animated.sequence([
            Animated.timing(opacity, {
              toValue: 0.85,
              duration: 300,
              useNativeDriver: true,
            }),
            Animated.timing(opacity, {
              toValue: 0,
              duration: duration - 300,
              useNativeDriver: true,
            }),
          ]),
        ]),
        Animated.parallel([
          Animated.timing(translateY, {
            toValue: 0,
            duration: 0,
            useNativeDriver: true,
          }),
          Animated.timing(opacity, {
            toValue: 0,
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
    <Animated.View
      style={{
        position: "absolute",
        bottom: 0,
        left,
        width: isBar ? size * 0.6 : size,
        height: isBar ? size * 2 : size,
        borderRadius: isBar ? 3 : size / 2,
        backgroundColor: color,
        opacity,
        transform: [{ translateY }],
      }}
    />
  );
};

// ─── Anneau pulsant autour du trophée ────────────────────────────────────────
const PulseRing = ({ delay }) => {
  const scale = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(0.6)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.timing(scale, {
            toValue: 2.2,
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
            toValue: 0.6,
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
    <Animated.View
      style={{
        position: "absolute",
        width: 72,
        height: 72,
        borderRadius: 36,
        borderWidth: 2,
        borderColor: "rgba(245,158,11,0.6)",
        opacity,
        transform: [{ scale }],
      }}
    />
  );
};

// ─── Étoile scintillante ──────────────────────────────────────────────────────
const Sparkle = ({ style, delay, duration }) => {
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.timing(opacity, {
            toValue: 1,
            duration: duration / 2,
            useNativeDriver: true,
          }),
          Animated.timing(scale, {
            toValue: 1.2,
            duration: duration / 2,
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(opacity, {
            toValue: 0,
            duration: duration / 2,
            useNativeDriver: true,
          }),
          Animated.timing(scale, {
            toValue: 0.5,
            duration: duration / 2,
            useNativeDriver: true,
          }),
        ]),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, []);

  return (
    <Animated.Text style={[style, { opacity, transform: [{ scale }] }]}>
      ✦
    </Animated.Text>
  );
};

// ─── Trophée flottant ─────────────────────────────────────────────────────────
const FloatingTrophy = () => {
  const translateY = useRef(new Animated.Value(0)).current;
  const rotate = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(translateY, {
            toValue: -10,
            duration: 1250,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(rotate, {
            toValue: 1,
            duration: 1250,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(translateY, {
            toValue: 0,
            duration: 1250,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(rotate, {
            toValue: 0,
            duration: 1250,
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
    outputRange: ["-2deg", "2deg"],
  });

  return (
    <View style={styles.trophyWrap}>
      <PulseRing delay={0} />
      <PulseRing delay={600} />
      <PulseRing delay={1200} />

      <Animated.View
        style={{ transform: [{ translateY }, { rotate: rotateInterpolate }] }}
      >
        <Ionicons name="trophy" size={56} color="#F59E0B" />
      </Animated.View>

      <Sparkle style={styles.sparkle1} delay={0} duration={1400} />
      <Sparkle style={styles.sparkle2} delay={400} duration={1800} />
      <Sparkle style={styles.sparkle3} delay={700} duration={1600} />
      <Sparkle style={styles.sparkle4} delay={1000} duration={2000} />
    </View>
  );
};

const GOLD_COLORS = [
  "#F59E0B",
  "#FCD34D",
  "#FBBF24",
  "#D97706",
  "#FEF08A",
  "#A78BFA",
];

const PARTICLES = Array.from({ length: 20 }, (_, i) => ({
  id: i,
  delay: Math.random() * 3000,
  left: Math.random() * (CARD_WIDTH - 20),
  isBar: i % 2 === 0,
  color: GOLD_COLORS[Math.floor(Math.random() * GOLD_COLORS.length)],
  size: Math.random() * 7 + 4,
  duration: Math.random() * 2500 + 1500,
}));

// ─── Modal principal ──────────────────────────────────────────────────────────
const CongratulationsModal = ({ visible, amount, onNewGoal, onClose }) => {
  const { t } = useTranslation();
  const cardScale = useRef(new Animated.Value(0.85)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(cardScale, {
          toValue: 1,
          friction: 7,
          useNativeDriver: true,
        }),
        Animated.timing(cardOpacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      cardScale.setValue(0.85);
      cardOpacity.setValue(0);
    }
  }, [visible]);

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <Animated.View
          style={{
            transform: [{ scale: cardScale }],
            opacity: cardOpacity,
            width: "85%",
          }}
        >
          <LinearGradient
            colors={["#6f43e9", "#7c60e8", "#888edd"]}
            style={styles.card}
          >
            <View style={StyleSheet.absoluteFill} pointerEvents="none">
              {PARTICLES.map((p) => (
                <GoldParticle key={p.id} {...p} />
              ))}
            </View>

            <View style={styles.shimmerOverlay} pointerEvents="none" />

            <FloatingTrophy />

            <Text style={styles.title}>{t("congratulations.title")}</Text>

            <Text style={styles.sub}>
              {t("congratulations.reachedGoal")}{" "}
              <Text style={styles.amount}>
                {amount} {t("components.proposalCard.currency")}
              </Text>{" "}
              {t("congratulations.today")}
            </Text>

            <Text style={styles.congrats}>
              {t("congratulations.keepGoing")}
            </Text>

            <TouchableOpacity
              style={styles.goalButton}
              onPress={onNewGoal}
              activeOpacity={0.8}
            >
              <MaterialCommunityIcons name="target" size={20} color="#fff" />
              <Text style={styles.btnText}>
                {" "}
                {t("congratulations.newGoalBtn")}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={onClose} style={styles.skip}>
              <Text style={styles.skipText}>{t("common.close")}</Text>
            </TouchableOpacity>
          </LinearGradient>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "center",
    alignItems: "center",
  },
  card: {
    borderRadius: 24,
    padding: 30,
    alignItems: "center",
    gap: 12,
    overflow: "hidden",
  },
  shimmerOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(255,255,255,0.04)",
    borderRadius: 24,
  },
  trophyWrap: {
    width: 90,
    height: 90,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  sparkle1: {
    position: "absolute",
    top: 4,
    left: 6,
    fontSize: 13,
    color: "#FCD34D",
  },
  sparkle2: {
    position: "absolute",
    top: 8,
    right: 4,
    fontSize: 11,
    color: "#fff",
  },
  sparkle3: {
    position: "absolute",
    bottom: 4,
    left: 10,
    fontSize: 12,
    color: "#FCD34D",
  },
  sparkle4: {
    position: "absolute",
    bottom: 8,
    right: 8,
    fontSize: 10,
    color: "#A78BFA",
  },
  title: { fontSize: 24, fontWeight: "800", color: "#fff" },
  sub: { fontSize: 14, color: "rgba(255,255,255,0.9)", textAlign: "center" },
  amount: { fontWeight: "800", color: "#FCD34D" },
  congrats: {
    fontSize: 13,
    color: "rgba(255,255,255,0.75)",
    textAlign: "center",
  },
  goalButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.22)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 14,
    width: "100%",
    marginTop: 6,
  },
  btnText: { color: "#fff", fontSize: 16, fontWeight: "700", marginLeft: 8 },
  skip: { paddingVertical: 4 },
  skipText: { color: "rgba(255,255,255,0.65)", fontSize: 13 },
});

export default CongratulationsModal;
