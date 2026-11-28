import React, { useEffect, useMemo, useRef } from "react";
import { Animated, Dimensions, Easing, StyleSheet, View } from "react-native";

const COULEURS = ["#5B17EB", "#A78BFA", "#F5A623", "#16A34A", "#EC4899", "#38BDF8"];
const { width: W, height: H } = Dimensions.get("window");

// Pluie de confettis (sans dépendance) pour fêter la fin du parcours.
export default function Confetti({ count = 60, onDone }) {
  const progress = useRef(new Animated.Value(0)).current;
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        x: Math.random() * W,
        drift: (Math.random() - 0.5) * 160,
        delay: Math.random() * 0.35,
        size: 6 + Math.random() * 8,
        color: COULEURS[i % COULEURS.length],
        spin: (Math.random() > 0.5 ? 1 : -1) * (360 + Math.random() * 720),
        round: Math.random() > 0.6,
      })),
    [count],
  );

  useEffect(() => {
    Animated.timing(progress, { toValue: 1, duration: 2200, easing: Easing.out(Easing.quad), useNativeDriver: true }).start(
      () => onDone && onDone(),
    );
  }, [progress, onDone]);

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {pieces.map((p, i) => {
        const local = progress.interpolate({
          inputRange: [0, p.delay, 1],
          outputRange: [0, 0, 1],
          extrapolate: "clamp",
        });
        return (
          <Animated.View
            key={i}
            style={{
              position: "absolute",
              left: p.x,
              top: -20,
              width: p.size,
              height: p.round ? p.size : p.size * 0.5,
              borderRadius: p.round ? p.size / 2 : 2,
              backgroundColor: p.color,
              opacity: local.interpolate({ inputRange: [0, 0.85, 1], outputRange: [1, 1, 0] }),
              transform: [
                { translateY: local.interpolate({ inputRange: [0, 1], outputRange: [0, H + 40] }) },
                { translateX: local.interpolate({ inputRange: [0, 1], outputRange: [0, p.drift] }) },
                { rotate: local.interpolate({ inputRange: [0, 1], outputRange: ["0deg", `${p.spin}deg`] }) },
              ],
            }}
          />
        );
      })}
    </View>
  );
}
