import React, { useEffect, useRef } from "react";
import { Animated, Easing, Image, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";

// Étape 0 : accueil animé (logo qui flotte, 3 promesses qui arrivent une à une).
export default function StepWelcome({ prenom, colors, isDark }) {
  const { t } = useTranslation();
  const float = useRef(new Animated.Value(0)).current;
  const items = useRef([0, 1, 2].map(() => new Animated.Value(0))).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(float, { toValue: 1, duration: 1600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(float, { toValue: 0, duration: 1600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    ).start();
    Animated.stagger(
      180,
      items.map((v) => Animated.spring(v, { toValue: 1, useNativeDriver: true, friction: 7 })),
    ).start();
  }, [float, items]);

  const promesses = [
    { icon: "grid-outline", text: t("onboarding.welcome.p1") },
    { icon: "pricetag-outline", text: t("onboarding.welcome.p2") },
    { icon: "rocket-outline", text: t("onboarding.welcome.p3") },
  ];

  return (
    <View style={{ alignItems: "center", paddingTop: 10 }}>
      <Animated.View
        style={[
          styles.logoWrap,
          {
            backgroundColor: colors.surfaceAlt,
            transform: [{ translateY: float.interpolate({ inputRange: [0, 1], outputRange: [0, -10] }) }],
          },
        ]}
      >
        {/* Icône « S » seule (comme la maquette Figma) : le nom complet est déjà
            dans le texte de bienvenue juste en dessous, pas besoin de le répéter. */}
        <Image
          source={isDark ? require("../../assets/images/SYS_Logo_white.png") : require("../../assets/images/SyS_Logo.png")}
          style={styles.logo}
          resizeMode="contain"
        />
      </Animated.View>

      <Text style={[styles.hello, { color: colors.text }]}>
        {t("onboarding.welcome.title", { prenom: prenom || "" })}
      </Text>
      <Text style={[styles.sub, { color: colors.textSecondary }]}>
        {t("onboarding.welcome.subtitle")}
      </Text>

      <View style={{ alignSelf: "stretch", marginTop: 26 }}>
        {promesses.map((p, i) => (
          <Animated.View
            key={p.icon}
            style={[
              styles.row,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                opacity: items[i],
                transform: [{ translateX: items[i].interpolate({ inputRange: [0, 1], outputRange: [40, 0] }) }],
              },
            ]}
          >
            <View style={[styles.rowIcon, { backgroundColor: colors.surfaceAlt }]}>
              <Ionicons name={p.icon} size={20} color={colors.purple} />
            </View>
            <Text style={[styles.rowText, { color: colors.text }]}>{p.text}</Text>
          </Animated.View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  logoWrap: {
    width: 120,
    height: 120,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 22,
  },
  logo: { width: 72, height: 72 },
  hello: { fontSize: 28, fontWeight: "800", textAlign: "center" },
  sub: { fontSize: 15, textAlign: "center", marginTop: 8, lineHeight: 21, paddingHorizontal: 10 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 10,
  },
  rowIcon: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center", marginRight: 12 },
  rowText: { flex: 1, fontSize: 15, fontWeight: "600" },
});
