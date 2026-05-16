// here i will add the circular progress bar for the goals of a prestataire in the day and the bars for the goals of the week
import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import CircularProgressForDayGoals from "./CirculareProgressForDayGoals";

const StatsCardGoals = ({ current = 200, total = 500, currency = "DH" }) => {
  return (
    <LinearGradient
      colors={["#8B6BBE", "#6A4C9C"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.card}
    >
      <CircularProgressForDayGoals current={current} total={total} size={90} />

      <View style={styles.info}>
        <Text style={styles.label}>Objectif du jour</Text>
        <View style={styles.amountRow}>
          <Text style={styles.current}>
            {current}
            {currency}
          </Text>
          <Text style={styles.total}>
            {" "}
            /{total}
            {currency}
          </Text>
        </View>
        <Text style={styles.subLabel}>Continue comme ça...</Text>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
    shadowColor: "#6A4C9C",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 8,
  },
  info: {
    flex: 1,
  },
  label: {
    fontSize: 13,
    color: "rgba(255,255,255,0.85)",
    fontWeight: "500",
    marginBottom: 4,
  },
  amountRow: {
    flexDirection: "row",
    alignItems: "baseline",
    marginBottom: 2,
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
    color: "rgba(255,255,255,0.7)",
  },
  subLabel: {
    fontSize: 12,
    color: "rgba(255,255,255,0.65)",
  },
});

export default StatsCardGoals;
