import React from "react";
import { StyleSheet, Switch, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { CRENEAUX, JOURS } from "../../Features/onboarding/onboardingApi";
import { Chip, SectionLabel, StepTitle } from "./ui";

const ICONES = { matin: "sunny-outline", apres_midi: "partly-sunny-outline", soir: "moon-outline" };
const SEMAINE = ["lun", "mar", "mer", "jeu", "ven"];

const preset = (jours, creneaux) => Object.fromEntries(jours.map((j) => [j, [...creneaux]]));

// Grille jours x créneaux : un tap allume / éteint une case.
export default function StepDispo({ dispo, setDispo, urgences, setUrgences, colors }) {
  const { t } = useTranslation();

  const toggle = (jour, cr) =>
    setDispo((prev) => {
      const cur = prev[jour] || [];
      const next = cur.includes(cr) ? cur.filter((c) => c !== cr) : [...cur, cr];
      const out = { ...prev, [jour]: CRENEAUX.filter((c) => next.includes(c)) };
      if (out[jour].length === 0) delete out[jour];
      return out;
    });

  const presets = [
    { key: "semaine", value: preset(SEMAINE, CRENEAUX) },
    { key: "tous", value: preset(JOURS, CRENEAUX) },
    { key: "weekend", value: preset(["sam", "dim"], CRENEAUX) },
    { key: "soirs", value: preset(JOURS, ["soir"]) },
  ];
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  return (
    <View>
      <StepTitle icon="calendar-outline" title={t("onboarding.dispo.title")} subtitle={t("onboarding.dispo.subtitle")} colors={colors} />

      <View style={styles.wrap}>
        {presets.map((p) => (
          <Chip
            key={p.key}
            small
            label={t(`onboarding.dispo.presets.${p.key}`)}
            selected={same(dispo, p.value)}
            onPress={() => setDispo(p.value)}
            colors={colors}
          />
        ))}
      </View>

      <View style={[styles.grid, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={styles.row}>
          <View style={styles.dayCol} />
          {CRENEAUX.map((c) => (
            <View key={c} style={styles.cellHead}>
              <Ionicons name={ICONES[c]} size={16} color={colors.textSecondary} />
              <Text style={[styles.headTxt, { color: colors.textSecondary }]}>{t(`onboarding.creneaux.${c}`)}</Text>
            </View>
          ))}
        </View>
        {JOURS.map((j) => (
          <View key={j} style={styles.row}>
            <Text style={[styles.dayCol, styles.dayTxt, { color: colors.text }]}>{t(`onboarding.jours.${j}`)}</Text>
            {CRENEAUX.map((c) => {
              const on = (dispo[j] || []).includes(c);
              return (
                <TouchableOpacity
                  key={c}
                  onPress={() => toggle(j, c)}
                  activeOpacity={0.7}
                  style={[
                    styles.cell,
                    { backgroundColor: on ? colors.purple : colors.surfaceAlt, borderColor: on ? colors.purple : colors.border },
                  ]}
                >
                  {on ? <Ionicons name="checkmark" size={16} color="#fff" /> : null}
                </TouchableOpacity>
              );
            })}
          </View>
        ))}
      </View>

      <SectionLabel colors={colors}>{t("onboarding.dispo.urgencesLabel")}</SectionLabel>
      <View style={[styles.urgence, { backgroundColor: colors.surface, borderColor: urgences ? colors.danger : colors.border }]}>
        <Ionicons name="flash" size={22} color={urgences ? colors.danger : colors.textSecondary} />
        <View style={{ flex: 1, marginHorizontal: 10 }}>
          <Text style={[styles.urgTitle, { color: colors.text }]}>{t("onboarding.dispo.urgences")}</Text>
          <Text style={[styles.urgSub, { color: colors.textSecondary }]}>{t("onboarding.dispo.urgencesSub")}</Text>
        </View>
        <Switch value={urgences} onValueChange={setUrgences} trackColor={{ true: colors.purple }} thumbColor="#fff" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: "row", flexWrap: "wrap", marginBottom: 6 },
  grid: { borderWidth: 1, borderRadius: 18, padding: 10 },
  row: { flexDirection: "row", alignItems: "center", marginVertical: 3 },
  dayCol: { width: 54 },
  dayTxt: { fontWeight: "700", fontSize: 14 },
  cellHead: { flex: 1, alignItems: "center" },
  headTxt: { fontSize: 11, marginTop: 2 },
  cell: { flex: 1, height: 36, marginHorizontal: 4, borderRadius: 10, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  urgence: { flexDirection: "row", alignItems: "center", padding: 14, borderRadius: 16, borderWidth: 1.5 },
  urgTitle: { fontWeight: "700", fontSize: 15 },
  urgSub: { fontSize: 12, marginTop: 2 },
});
