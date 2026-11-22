import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  Animated,
  Easing,
  Dimensions,
  StatusBar,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import useAppTheme from "../Features/theme/Useapptheme";

const { width, height } = Dimensions.get("window");

// Palette claire (reprise telle quelle)
const PURPLE_DARK_LIGHT = "#3B1E7A";
const PURPLE_LIGHT_MODE = "#6C47FF";
const PURPLE_LIGHT_LIGHT = "#8B6BFF";

// Nuance assombrie pour le dark mode — même identité violette, tirée vers le noir
const PURPLE_DARK_DARK = "#1E1338";
const PURPLE_DARK_MID = "#2E1F55";
const PURPLE_DARK_LIGHT_ = "#3F2C6E";

/**
 * LoadingScreen — écran de chargement animé ServeYourSpace
 *
 * Usage :
 *   <LoadingScreen />
 *
 * Place tes 2 logos dans /assets/images/ :
 *   - ServeyourSpacelogoWhiteBgNone.png  (icône "S")
 *   - ServeYourSpaceBgNone.png           (wordmark texte)
 */
export default function LoadingScreen() {
  const { isDark } = useAppTheme();

  const gradientColors = isDark
    ? [PURPLE_DARK_DARK, PURPLE_DARK_MID, PURPLE_DARK_LIGHT_]
    : [PURPLE_DARK_LIGHT, PURPLE_LIGHT_MODE, PURPLE_LIGHT_LIGHT];
  const rootBg = isDark ? PURPLE_DARK_DARK : PURPLE_DARK_LIGHT;

  // ── Animations ──────────────────────────────────────────────────────────
  const iconScale = useRef(new Animated.Value(0.3)).current;
  const iconOpacity = useRef(new Animated.Value(0)).current;
  const iconRotate = useRef(new Animated.Value(0)).current;

  const wordmarkOpacity = useRef(new Animated.Value(0)).current;
  const wordmarkTranslate = useRef(new Animated.Value(16)).current;

  const glowScale = useRef(new Animated.Value(0.8)).current;
  const glowOpacity = useRef(new Animated.Value(0.5)).current;

  const taglineOpacity = useRef(new Animated.Value(0)).current;

  const dot1 = useRef(new Animated.Value(0)).current;
  const dot2 = useRef(new Animated.Value(0)).current;
  const dot3 = useRef(new Animated.Value(0)).current;

  const particle1 = useRef(new Animated.Value(0)).current;
  const particle2 = useRef(new Animated.Value(0)).current;
  const particle3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.delay(150),
      Animated.parallel([
        Animated.spring(iconScale, {
          toValue: 1,
          friction: 5,
          tension: 60,
          useNativeDriver: true,
        }),
        Animated.timing(iconOpacity, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(iconRotate, {
          toValue: 1,
          duration: 700,
          easing: Easing.out(Easing.back(1.2)),
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    Animated.sequence([
      Animated.delay(450),
      Animated.parallel([
        Animated.timing(wordmarkOpacity, {
          toValue: 1,
          duration: 450,
          useNativeDriver: true,
        }),
        Animated.timing(wordmarkTranslate, {
          toValue: 0,
          duration: 450,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    Animated.sequence([
      Animated.delay(750),
      Animated.timing(taglineOpacity, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(glowScale, {
            toValue: 1.25,
            duration: 1400,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(glowOpacity, {
            toValue: 0.15,
            duration: 1400,
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(glowScale, {
            toValue: 0.8,
            duration: 1400,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(glowOpacity, {
            toValue: 0.5,
            duration: 1400,
            useNativeDriver: true,
          }),
        ]),
      ]),
    ).start();

    const bounceDot = (dot, delay) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(dot, {
            toValue: 1,
            duration: 350,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(dot, {
            toValue: 0,
            duration: 350,
            easing: Easing.in(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.delay(600 - delay),
        ]),
      );

    Animated.parallel([
      bounceDot(dot1, 0),
      bounceDot(dot2, 130),
      bounceDot(dot3, 260),
    ]).start();

    const floatParticle = (anim, duration) =>
      Animated.loop(
        Animated.sequence([
          Animated.timing(anim, {
            toValue: 1,
            duration,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(anim, {
            toValue: 0,
            duration,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ]),
      );

    floatParticle(particle1, 3200).start();
    floatParticle(particle2, 4000).start();
    floatParticle(particle3, 3600).start();
  }, []);

  const iconRotateDeg = iconRotate.interpolate({
    inputRange: [0, 1],
    outputRange: ["-15deg", "0deg"],
  });

  const dotStyle = (dot) => ({
    opacity: dot.interpolate({ inputRange: [0, 1], outputRange: [0.35, 1] }),
    transform: [
      {
        translateY: dot.interpolate({
          inputRange: [0, 1],
          outputRange: [0, -8],
        }),
      },
    ],
  });

  const particleStyle = (anim, xRange, yRange) => ({
    opacity: anim.interpolate({ inputRange: [0, 1], outputRange: [0.15, 0.4] }),
    transform: [
      {
        translateX: anim.interpolate({
          inputRange: [0, 1],
          outputRange: xRange,
        }),
      },
      {
        translateY: anim.interpolate({
          inputRange: [0, 1],
          outputRange: yRange,
        }),
      },
    ],
  });

  return (
    <View style={[styles.root, { backgroundColor: rootBg }]}>
      <StatusBar barStyle="light-content" backgroundColor={rootBg} />

      <LinearGradient
        colors={gradientColors}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* ── Particules décoratives ── */}
      <Animated.View
        style={[
          styles.particle,
          { width: 140, height: 140, top: height * 0.12, left: -30 },
          particleStyle(particle1, [0, 20], [0, 30]),
        ]}
      />
      <Animated.View
        style={[
          styles.particle,
          { width: 90, height: 90, top: height * 0.65, right: -20 },
          particleStyle(particle2, [0, -18], [0, -24]),
        ]}
      />
      <Animated.View
        style={[
          styles.particle,
          { width: 60, height: 60, top: height * 0.25, right: 40 },
          particleStyle(particle3, [0, 14], [0, -18]),
        ]}
      />

      {/* ── Contenu central ── */}
      <View style={styles.center}>
        <Animated.View
          style={[
            styles.glow,
            {
              opacity: glowOpacity,
              transform: [{ scale: glowScale }],
            },
          ]}
        />

        <Animated.View
          style={{
            opacity: iconOpacity,
            transform: [{ scale: iconScale }, { rotate: iconRotateDeg }],
          }}
        >
          <Image
            source={require("../assets/images/ServeyourSpacelogoWhiteBgNone.png")}
            style={styles.iconLogo}
            resizeMode="contain"
          />
        </Animated.View>

        <Animated.Text style={[styles.tagline, { opacity: taglineOpacity }]}>
          Votre espace, vos prestataires
        </Animated.Text>
      </View>

      {/* ── Dots de chargement ── */}
      <View style={styles.dotsWrap}>
        <Animated.View style={[styles.dot, dotStyle(dot1)]} />
        <Animated.View style={[styles.dot, dotStyle(dot2)]} />
        <Animated.View style={[styles.dot, dotStyle(dot3)]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  particle: {
    position: "absolute",
    borderRadius: 999,
    backgroundColor: "#FFFFFF",
  },
  center: {
    alignItems: "center",
    justifyContent: "center",
  },
  glow: {
    position: "absolute",
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: "#FFFFFF",
  },
  iconLogo: {
    width: 110,
    height: 110,
  },
  wordmarkLogo: {
    width: 200,
    height: 56,
  },
  tagline: {
    marginTop: 18,
    fontSize: 13,
    fontWeight: "600",
    color: "rgba(255,255,255,0.75)",
    letterSpacing: 0.6,
  },
  dotsWrap: {
    position: "absolute",
    bottom: 64,
    flexDirection: "row",
    gap: 10,
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: "#FFFFFF",
  },
});
