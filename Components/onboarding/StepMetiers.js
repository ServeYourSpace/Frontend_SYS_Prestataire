import React, { useEffect, useRef } from "react";
import { Animated, ImageBackground, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { serviceImageSource } from "../../Features/onboarding/onboardingApi";
import { StepTitle } from "./ui";

export const MAX_METIERS = 3;

// Une carte métier : photo plein cadre, nom, description, coche animée.
const MetierCard = ({ service, selected, disabled, onPress, colors, t }) => {
  const scale = useRef(new Animated.Value(1)).current;
  const check = useRef(new Animated.Value(selected ? 1 : 0)).current;

  useEffect(() => {
    Animated.spring(check, { toValue: selected ? 1 : 0, useNativeDriver: true, friction: 5 }).start();
  }, [selected, check]);

  const press = () => {
    Animated.sequence([
      Animated.timing(scale, { toValue: 0.96, duration: 80, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, useNativeDriver: true, friction: 4 }),
    ]).start();
    onPress();
  };

  const nbPrestations = service.sousServices?.length || 0;

  return (
    <Animated.View style={{ transform: [{ scale }], marginBottom: 14, opacity: disabled ? 0.45 : 1 }}>
      <TouchableOpacity activeOpacity={0.9} onPress={press} disabled={disabled}>
        <View
          style={[
            styles.card,
            { borderColor: selected ? colors.purple : colors.border, backgroundColor: colors.surface },
          ]}
        >
          <ImageBackground source={serviceImageSource(service)} style={styles.image} imageStyle={styles.imageRadius}>
            <LinearGradient colors={["transparent", "rgba(20,8,48,0.85)"]} style={styles.shade}>
              <Text style={styles.name}>{service.nom}</Text>
              {nbPrestations > 0 ? (
                <Text style={styles.count}>
                  {t("onboarding.metiers.prestations", { count: nbPrestations })}
                </Text>
              ) : null}
            </LinearGradient>
            <Animated.View
              style={[
                styles.check,
                {
                  backgroundColor: colors.purple,
                  opacity: check,
                  transform: [{ scale: check.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }) }],
                },
              ]}
            >
              <Ionicons name="checkmark" size={18} color="#fff" />
            </Animated.View>
          </ImageBackground>
          <Text numberOfLines={2} style={[styles.desc, { color: colors.textSecondary }]}>
            {service.description || t("services.defaultDescription")}
          </Text>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

export default function StepMetiers({ catalogue, selectedIds, onToggle, colors }) {
  const { t } = useTranslation();
  const plein = selectedIds.length >= MAX_METIERS;
  return (
    <View>
      <StepTitle
        icon="grid-outline"
        title={t("onboarding.metiers.title")}
        subtitle={t("onboarding.metiers.subtitle", { max: MAX_METIERS })}
        colors={colors}
      />
      <Text style={[styles.counter, { color: colors.purple }]}>
        {t("onboarding.metiers.counter", { n: selectedIds.length, max: MAX_METIERS })}
      </Text>
      {catalogue.map((s) => {
        const sel = selectedIds.includes(s.id);
        return (
          <MetierCard
            key={s.id}
            service={s}
            selected={sel}
            disabled={!sel && plein}
            onPress={() => onToggle(s.id)}
            colors={colors}
            t={t}
          />
        );
      })}
      {catalogue.length === 0 ? (
        <Text style={{ color: colors.textSecondary, textAlign: "center", marginTop: 20 }}>
          {t("common.loading")}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  counter: { fontWeight: "700", marginBottom: 12 },
  card: { borderRadius: 20, borderWidth: 2, overflow: "hidden" },
  image: { height: 150, justifyContent: "flex-end" },
  imageRadius: { borderTopLeftRadius: 18, borderTopRightRadius: 18 },
  shade: { padding: 14, paddingTop: 40 },
  name: { color: "#fff", fontSize: 20, fontWeight: "800" },
  count: { color: "rgba(255,255,255,0.85)", fontSize: 13, marginTop: 2 },
  check: {
    position: "absolute",
    top: 12,
    right: 12,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#fff",
  },
  desc: { fontSize: 13, lineHeight: 18, padding: 12 },
});
