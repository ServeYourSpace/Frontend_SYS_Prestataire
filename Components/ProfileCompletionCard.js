import React, { useCallback, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useTranslation } from "react-i18next";
import useAppTheme from "../Features/theme/Useapptheme";
import { ETAPE_POUR, getOnboarding } from "../Features/onboarding/onboardingApi";

let masqueeCetteSession = false;

// « Profil complété à X % » : renvoie vers l'étape de l'onboarding qui manque.
// Disparaît à 100 % ; la croix la cache jusqu'au prochain lancement de l'app.
export default function ProfileCompletionCard() {
  const { t } = useTranslation();
  const { colors } = useAppTheme();
  const navigation = useNavigation();
  const [etat, setEtat] = useState(null);
  const [masquee, setMasquee] = useState(masqueeCetteSession);

  useFocusEffect(
    useCallback(() => {
      let vivant = true;
      getOnboarding()
        .then((d) => vivant && setEtat(d))
        .catch(() => {});
      return () => {
        vivant = false;
      };
    }, []),
  );

  if (masquee || !etat || etat.completion >= 100) return null;

  const manque = etat.etapesManquantes || [];
  const ouvrir = () =>
    navigation.navigate("OnboardingPrestataire", { startAt: ETAPE_POUR[manque[0]] ?? 1 });

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={ouvrir}
      style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
    >
      <View style={[styles.ring, { borderColor: colors.purple }]}>
        <Text style={[styles.pct, { color: colors.purple }]}>{etat.completion}%</Text>
      </View>
      <View style={{ flex: 1, marginHorizontal: 12 }}>
        <Text style={[styles.title, { color: colors.text }]}>
          {t("onboarding.completion.title", { pct: etat.completion })}
        </Text>
        <View style={[styles.barBg, { backgroundColor: colors.surfaceAlt }]}>
          <View style={[styles.barFill, { width: `${etat.completion}%`, backgroundColor: colors.purple }]} />
        </View>
        <Text style={[styles.sub, { color: colors.textSecondary }]} numberOfLines={1}>
          {t("onboarding.completion.ajoute", {
            items: manque.map((m) => t(`onboarding.completion.items.${m}`)).join(", "),
          })}
        </Text>
      </View>
      <TouchableOpacity
        hitSlop={10}
        onPress={() => {
          masqueeCetteSession = true;
          setMasquee(true);
        }}
      >
        <Ionicons name="close" size={18} color={colors.textMuted} />
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginTop: 8,
    padding: 12,
    borderRadius: 18,
    borderWidth: 1,
  },
  ring: { width: 48, height: 48, borderRadius: 24, borderWidth: 3, alignItems: "center", justifyContent: "center" },
  pct: { fontWeight: "800", fontSize: 13 },
  title: { fontWeight: "700", fontSize: 14 },
  barBg: { height: 6, borderRadius: 3, marginVertical: 6, overflow: "hidden" },
  barFill: { height: 6, borderRadius: 3 },
  sub: { fontSize: 12 },
});
