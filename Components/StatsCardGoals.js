import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { useTranslation } from "react-i18next";
import CircularProgressForDayGoals from "./CirculareProgressForDayGoals";
import useAppTheme from "../Features/theme/Useapptheme";

const StatsCardGoals = ({ current = 0, total = 500, currency }) => {
  const { t } = useTranslation();
  const { isDark } = useAppTheme();
  const displayCurrency =
    currency ?? t("dashboardPrestataire.weekChart.currency");

  const percent =
    total > 0 ? Math.min(Math.round((current / total) * 100), 100) : 0;

  const getMotivation = (pct) => {
    if (pct >= 100)
      return t("dashboardPrestataire.dailyGoalCard.motivation.completed");
    if (pct >= 75)
      return t("dashboardPrestataire.dailyGoalCard.motivation.almost");
    if (pct >= 50)
      return t("dashboardPrestataire.dailyGoalCard.motivation.good");
    if (pct >= 25)
      return t("dashboardPrestataire.dailyGoalCard.motivation.ongoing");
    return t("dashboardPrestataire.dailyGoalCard.motivation.beginning");
  };

  // Sur le dégradé plus sombre et moins saturé du dark mode, on remonte
  // légèrement l'opacité des textes secondaires pour garder la même lisibilité.
  const labelColor = isDark
    ? "rgba(255,255,255,0.92)"
    : "rgba(255,255,255,0.85)";
  const totalColor = isDark
    ? "rgba(255,255,255,0.75)"
    : "rgba(255,255,255,0.65)";
  const subLabelColor = isDark
    ? "rgba(255,255,255,0.75)"
    : "rgba(255,255,255,0.65)";

  return (
    <View style={styles.row}>
      <CircularProgressForDayGoals current={current} total={total} size={90} />

      <View style={styles.info}>
        <Text style={[styles.label, { color: labelColor }]}>
          {t("dashboardPrestataire.dailyGoalCard.label")}
        </Text>

        <Text style={styles.ltrText}>
          <Text style={styles.current}>
            {current} {displayCurrency}
          </Text>
          <Text style={[styles.total, { color: totalColor }]}>
            {" "}
            / {total} {displayCurrency}
          </Text>
        </Text>

        <Text style={[styles.subLabel, { color: subLabelColor }]}>
          {getMotivation(percent)}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 18,
  },
  info: {
    flex: 1,
  },
  label: {
    fontSize: 13,
    fontWeight: "500",
    marginBottom: 4,
  },
  current: {
    fontSize: 22,
    fontWeight: "800",
    color: "#fff",
    letterSpacing: -0.5,
  },
  total: {
    fontSize: 14,
    fontWeight: "500",
  },
  ltrText: {
    writingDirection: "ltr",
    textAlign: "left",
    marginBottom: 2,
  },
  subLabel: {
    fontSize: 12,
  },
});

export default StatsCardGoals;
