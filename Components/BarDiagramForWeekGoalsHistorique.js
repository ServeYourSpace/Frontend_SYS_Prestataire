import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

const DEFAULT_DATA = [
  { day: "Lun", value: 320 },
  { day: "Mar", value: 450 },
  { day: "Mer", value: 280 },
  { day: "Jeu", value: 500 },
  { day: "Ven", value: 390 },
  { day: "Sam", value: 460 },
  { day: "Dim", value: 200 },
];

const Y_LABELS = [500, 400, 300, 200, 100, 0];
const CHART_HEIGHT = 240;
const MAX_VALUE = 500;

const BarDiagramForWeekGoalsHistorique = ({ data = DEFAULT_DATA }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Activité de la semaine</Text>

      <View style={styles.chartArea}>
        {/* Y-axis */}
        <View style={styles.yAxis}>
          {Y_LABELS.map((label) => (
            <Text key={label} style={styles.yLabel}>
              {label}
            </Text>
          ))}
        </View>

        {/* Bars */}
        <View style={styles.barsContainer}>
          {/* Grid lines */}
          {Y_LABELS.slice(0, -1).map((_, i) => (
            <View
              key={i}
              style={[styles.gridLine, { top: (i / 5) * CHART_HEIGHT }]}
            />
          ))}

          {/* Bars row */}
          <View style={styles.barsRow}>
            {data.map((item, index) => {
              const heightPct = (item.value / MAX_VALUE) * CHART_HEIGHT;
              const isHighlighted = index === 3;
              return (
                <View key={index} style={styles.barWrapper}>
                  <View style={[styles.barOuter, { height: CHART_HEIGHT }]}>
                    <LinearGradient
                      colors={
                        isHighlighted
                          ? ["#fff", "rgba(255,255,255,0.7)"]
                          : ["rgba(255,255,255,0.5)", "rgba(255,255,255,0.25)"]
                      }
                      start={{ x: 0, y: 0 }}
                      end={{ x: 0, y: 1 }}
                      style={[styles.bar, { height: heightPct }]}
                    />
                  </View>
                  <Text style={styles.xLabel}>{item.day}</Text>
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
    paddingTop: 7,
  },
  title: {
    fontSize: 13,
    fontWeight: "700",
    color: "#fff",
    marginBottom: 12,
    opacity: 0.95,
  },
  chartArea: {
    flexDirection: "row",
    gap: 6,
  },
  yAxis: {
    height: CHART_HEIGHT + 20,
    justifyContent: "space-between",
    paddingBottom: 20,
  },
  yLabel: {
    fontSize: 9,
    color: "rgba(255,255,255,0.6)",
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
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  barsRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    height: CHART_HEIGHT,
    gap: 5,
  },
  barWrapper: {
    flex: 1,
    alignItems: "center",
    gap: 4,
    height: CHART_HEIGHT + 20,
    justifyContent: "flex-end",
  },
  barOuter: {
    width: "100%",
    justifyContent: "flex-end",
  },
  bar: {
    width: "100%",
    borderRadius: 4,
    minHeight: 4,
  },
  xLabel: {
    fontSize: 9,
    color: "rgba(255,255,255,0.6)",
    fontWeight: "500",
    marginTop: 4,
  },
});

export default BarDiagramForWeekGoalsHistorique;
