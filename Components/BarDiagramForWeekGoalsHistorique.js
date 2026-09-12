import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useTranslation } from "react-i18next";
import { getShortDayLabel } from "../i18n/weekDayLabels";
import useAppTheme from "../Features/theme/Useapptheme";

const CHART_HEIGHT = 160;

const BarDiagramForWeekGoalsHistorique = ({ data = [] }) => {
  const { t, i18n } = useTranslation();
  const { isDark } = useAppTheme();

  const maxValue =
    data.length > 0 ? Math.max(...data.map((d) => d.value), 1) : 1;

  const yMax = Math.ceil(maxValue / 100) * 100 || 100;
  const yLabels = [
    yMax,
    Math.round(yMax * 0.75),
    Math.round(yMax * 0.5),
    Math.round(yMax * 0.25),
    0,
  ];

  const getDayLabel = (item) => {
    if (item.date) {
      const d = item.date instanceof Date ? item.date : new Date(item.date);
      return getShortDayLabel(d, i18n.language);
    }
    return item.label;
  };

  // Fond plus sombre en dark mode → grid lines et labels un peu plus visibles
  const yLabelColor = isDark
    ? "rgba(255,255,255,0.7)"
    : "rgba(255,255,255,0.55)";
  const gridLineColor = isDark
    ? "rgba(255,255,255,0.14)"
    : "rgba(255,255,255,0.08)";
  const xLabelColor = isDark
    ? "rgba(255,255,255,0.7)"
    : "rgba(255,255,255,0.55)";
  const barInactiveGradient = isDark
    ? ["rgba(255,255,255,0.55)", "rgba(255,255,255,0.25)"]
    : ["rgba(255,255,255,0.45)", "rgba(255,255,255,0.2)"];

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        {t("dashboardPrestataire.weekChart.title")}
      </Text>

      <View style={styles.chartArea}>
        <View style={styles.yAxis}>
          {yLabels.map((label) => (
            <Text key={label} style={[styles.yLabel, { color: yLabelColor }]}>
              {label}
            </Text>
          ))}
        </View>

        <View style={styles.barsContainer}>
          {[0, 0.25, 0.5, 0.75].map((pct, i) => (
            <View
              key={i}
              style={[
                styles.gridLine,
                { top: pct * CHART_HEIGHT, backgroundColor: gridLineColor },
              ]}
            />
          ))}

          <View style={styles.barsRow}>
            {data.map((item, index) => {
              const heightPct = (item.value / yMax) * CHART_HEIGHT;
              const isToday = item.isToday === true;
              return (
                <View key={index} style={styles.barWrapper}>
                  <View style={[styles.barOuter, { height: CHART_HEIGHT }]}>
                    <LinearGradient
                      colors={
                        isToday
                          ? ["#fff", "rgba(255,255,255,0.85)"]
                          : barInactiveGradient
                      }
                      start={{ x: 0, y: 0 }}
                      end={{ x: 0, y: 1 }}
                      style={[styles.bar, { height: Math.max(heightPct, 4) }]}
                    />
                  </View>
                  <Text
                    style={[
                      styles.xLabel,
                      { color: xLabelColor },
                      isToday && styles.xLabelToday,
                    ]}
                  >
                    {getDayLabel(item)}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingTop: 4,
  },
  title: {
    fontSize: 13,
    fontWeight: "700",
    color: "#fff",
    marginBottom: 10,
    opacity: 0.95,
  },
  chartArea: {
    flexDirection: "row",
    gap: 6,
  },
  yAxis: {
    height: CHART_HEIGHT + 16,
    justifyContent: "space-between",
    paddingBottom: 16,
  },
  yLabel: {
    fontSize: 9,
    textAlign: "right",
    lineHeight: 10,
  },
  barsContainer: {
    flex: 1,
    position: "relative",
  },
  gridLine: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 1,
  },
  barsRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    height: CHART_HEIGHT,
    gap: 8,
  },
  barWrapper: {
    flex: 1,
    alignItems: "center",
    height: CHART_HEIGHT + 16,
    justifyContent: "flex-end",
  },
  barOuter: {
    width: "100%",
    justifyContent: "flex-end",
  },
  bar: {
    width: "100%",
    borderRadius: 4,
  },
  xLabel: {
    fontSize: 9,
    fontWeight: "500",
    marginTop: 4,
  },
  xLabelToday: {
    color: "#fff",
    fontWeight: "800",
  },
});

export default BarDiagramForWeekGoalsHistorique;
