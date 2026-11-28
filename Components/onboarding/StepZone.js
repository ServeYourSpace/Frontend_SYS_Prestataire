import React, { useEffect, useRef } from "react";
import { Animated, StyleSheet, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { Chip, SectionLabel, StepTitle } from "./ui";

const VILLES = ["Casablanca", "Rabat", "Marrakech", "Fès", "Tanger", "Agadir", "Meknès", "Oujda", "Kénitra", "Tétouan", "Salé", "Mohammedia"];
const RAYONS = [3, 5, 10, 15, 20, 30];

// Cercle qui grandit avec le rayon choisi : on « voit » sa zone.
const Radar = ({ rayon, colors }) => {
  const size = useRef(new Animated.Value(rayon || 10)).current;
  const pulse = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(size, { toValue: rayon || 10, useNativeDriver: false, friction: 6 }).start();
  }, [rayon, size]);
  useEffect(() => {
    Animated.loop(Animated.timing(pulse, { toValue: 1, duration: 1800, useNativeDriver: true })).start();
  }, [pulse]);
  const d = size.interpolate({ inputRange: [3, 30], outputRange: [70, 190], extrapolate: "clamp" });
  return (
    <View style={styles.radarBox}>
      <Animated.View
        style={{
          width: d,
          height: d,
          borderRadius: 200,
          backgroundColor: colors.purple + "22",
          borderWidth: 2,
          borderColor: colors.purple + "66",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Animated.View
          style={[
            styles.pulse,
            {
              borderColor: colors.purple,
              opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.6, 0] }),
              transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1.6] }) }],
            },
          ]}
        />
        <Ionicons name="location" size={30} color={colors.purple} />
      </Animated.View>
    </View>
  );
};

export default function StepZone({ ville, setVille, rayon, setRayon, colors }) {
  const { t } = useTranslation();
  return (
    <View>
      <StepTitle icon="navigate-outline" title={t("onboarding.zone.title")} subtitle={t("onboarding.zone.subtitle")} colors={colors} />

      <Radar rayon={rayon} colors={colors} />
      <Text style={[styles.rayonTxt, { color: colors.text }]}>
        {rayon ? t("onboarding.zone.rayonTxt", { km: rayon, ville: ville || "…" }) : t("onboarding.zone.choisisRayon")}
      </Text>

      <SectionLabel colors={colors}>{t("onboarding.zone.ville")}</SectionLabel>
      <View style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Ionicons name="business-outline" size={18} color={colors.textSecondary} />
        <TextInput
          value={ville}
          onChangeText={setVille}
          placeholder={t("onboarding.zone.villePlaceholder")}
          placeholderTextColor={colors.textMuted}
          style={[styles.inputText, { color: colors.text }]}
          maxLength={100}
        />
      </View>
      <View style={styles.wrap}>
        {VILLES.map((v) => (
          <Chip key={v} small label={v} selected={ville === v} onPress={() => setVille(v)} colors={colors} />
        ))}
      </View>

      <SectionLabel colors={colors}>{t("onboarding.zone.rayon")}</SectionLabel>
      <View style={styles.wrap}>
        {RAYONS.map((r) => (
          <Chip key={r} label={`${r} km`} selected={rayon === r} onPress={() => setRayon(r)} colors={colors} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  radarBox: { height: 200, alignItems: "center", justifyContent: "center" },
  pulse: { position: "absolute", width: 60, height: 60, borderRadius: 30, borderWidth: 2 },
  rayonTxt: { textAlign: "center", fontWeight: "700", fontSize: 15, marginBottom: 4 },
  input: { flexDirection: "row", alignItems: "center", borderWidth: 1, borderRadius: 14, paddingHorizontal: 12, marginBottom: 10 },
  inputText: { flex: 1, paddingVertical: 12, marginLeft: 8, fontSize: 15 },
  wrap: { flexDirection: "row", flexWrap: "wrap" },
});
