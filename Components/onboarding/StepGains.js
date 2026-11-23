import React, { useEffect, useRef } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { StepTitle } from "./ui";

// Explique le modèle : le client propose, tu acceptes ou négocies,
// la commission est prélevée sur ton solde à la fin de la mission.
export default function StepGains({ taux, colors }) {
  const { t } = useTranslation();
  const pct = Math.round((taux || 0.2) * 100);
  const exemple = 200;
  const commission = Math.round(exemple * (taux || 0.2));
  const bar = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(bar, { toValue: 1, duration: 900, delay: 300, useNativeDriver: false }).start();
  }, [bar]);

  const etapes = [
    { icon: "notifications-outline", txt: t("onboarding.gains.e1") },
    { icon: "swap-horizontal-outline", txt: t("onboarding.gains.e2") },
    { icon: "checkmark-done-outline", txt: t("onboarding.gains.e3", { pct }) },
    { icon: "wallet-outline", txt: t("onboarding.gains.e4") },
  ];

  return (
    <View>
      <StepTitle icon="cash-outline" title={t("onboarding.gains.title")} subtitle={t("onboarding.gains.subtitle")} colors={colors} />

      {etapes.map((e, i) => (
        <View key={e.icon} style={styles.etape}>
          <View style={[styles.num, { backgroundColor: colors.purple }]}>
            <Text style={styles.numTxt}>{i + 1}</Text>
          </View>
          <Ionicons name={e.icon} size={20} color={colors.purple} style={{ marginRight: 10 }} />
          <Text style={[styles.etapeTxt, { color: colors.text }]}>{e.txt}</Text>
        </View>
      ))}

      <View style={[styles.exemple, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.exTitle, { color: colors.textSecondary }]}>{t("onboarding.gains.exemple", { prix: exemple })}</Text>
        <View style={[styles.barBg, { backgroundColor: colors.surfaceAlt }]}>
          <Animated.View
            style={[
              styles.barFill,
              {
                backgroundColor: colors.green,
                width: bar.interpolate({ inputRange: [0, 1], outputRange: ["0%", `${100 - pct}%`] }),
              },
            ]}
          />
        </View>
        <View style={styles.legende}>
          <Text style={[styles.toi, { color: colors.green }]}>
            {t("onboarding.gains.pourToi", { montant: exemple - commission })}
          </Text>
          <Text style={[styles.com, { color: colors.textSecondary }]}>
            {t("onboarding.gains.commission", { montant: commission, pct })}
          </Text>
        </View>
      </View>

      <View style={[styles.alerte, { backgroundColor: colors.gold + "22" }]}>
        <Ionicons name="information-circle-outline" size={20} color={colors.gold} />
        <Text style={[styles.alerteTxt, { color: colors.text }]}>{t("onboarding.gains.solde")}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  etape: { flexDirection: "row", alignItems: "center", marginBottom: 14 },
  num: { width: 24, height: 24, borderRadius: 12, alignItems: "center", justifyContent: "center", marginRight: 10 },
  numTxt: { color: "#fff", fontWeight: "800", fontSize: 12 },
  etapeTxt: { flex: 1, fontSize: 14, lineHeight: 20 },
  exemple: { borderWidth: 1, borderRadius: 18, padding: 16, marginTop: 6 },
  exTitle: { fontSize: 13, fontWeight: "600", marginBottom: 10 },
  barBg: { height: 14, borderRadius: 7, overflow: "hidden" },
  barFill: { height: 14, borderRadius: 7 },
  legende: { flexDirection: "row", justifyContent: "space-between", marginTop: 10 },
  toi: { fontWeight: "800", fontSize: 15 },
  com: { fontSize: 13 },
  alerte: { flexDirection: "row", padding: 12, borderRadius: 14, marginTop: 14 },
  alerteTxt: { flex: 1, marginLeft: 8, fontSize: 13, lineHeight: 18 },
});
