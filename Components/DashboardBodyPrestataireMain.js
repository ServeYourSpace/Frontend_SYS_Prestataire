import React from "react";
import { View, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

import StatsCardGoals from "../Components/StatsCardGoals";
import BarDiagramForWeekGoalsHistorique from "../Components/BarDiagramForWeekGoalsHistorique";
import StatusCards from "../Components/StatusCard ";
import ServiceHistorique from "../Components/ServiceHistorique";

const DashboardBodyPrestataireMain = ({
  dailyCurrent,
  dailyTotal,
  weekData,
  completedCount,
  inProgressCount,
  services,
  onSeeMore,
}) => {
  return (
    <View style={styles.container}>
      {/* 🔥 TOP CARD */}
      <View style={styles.topSection}>
        <LinearGradient
          colors={["#8B6BBE", "#6A4C9C"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.bigCard}
        >
          <StatsCardGoals current={dailyCurrent} total={dailyTotal} />

          <BarDiagramForWeekGoalsHistorique data={weekData} />
        </LinearGradient>
      </View>

      {/* 🔥 BOTTOM SECTION */}
      <View style={styles.bottomSection}>
        {/* LEFT */}
        <View style={styles.leftBox}>
          <StatusCards
            completed={completedCount}
            inProgress={inProgressCount}
          />
        </View>

        {/* RIGHT */}
        <View style={styles.rightBox}>
          <ServiceHistorique services={services} onSeeMore={onSeeMore} />
        </View>
      </View>
    </View>
  );
};

export default DashboardBodyPrestataireMain;
const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingBottom: 10,
  },

  topSection: {
    flex: 0.8, // 🔥 80% écran
    paddingHorizontal: 16,
    marginBottom: 12,
  },

  bigCard: {
    flex: 1,
    borderRadius: 22,
    padding: 18,
    justifyContent: "space-between",
  },

  bottomSection: {
    flex: 0.35, // 🔥 35% écran
    flexDirection: "row",
    paddingHorizontal: 16,
    gap: 12,
  },

  leftBox: {
    flex: 0.4,
  },

  rightBox: {
    flex: 0.6,
  },
});
