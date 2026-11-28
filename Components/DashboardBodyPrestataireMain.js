import React from "react";
import { View, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import StatsCardGoals from "../Components/StatsCardGoals";
import BarDiagramForWeekGoalsHistorique from "../Components/BarDiagramForWeekGoalsHistorique";
import StatusCards from "../Components/StatusCard ";
import ServiceHistorique from "../Components/ServiceHistorique";
import useAppTheme from "../Features/theme/Useapptheme";
import { TourTarget } from "./tour/GuidedTour";

const DashboardBodyPrestataireMain = ({
  dailyCurrent,
  dailyTotal,
  weekData,
  completedCount,
  inProgressCount,
  services,
  onSeeMore,
}) => {
  const insets = useSafeAreaInsets();
  const { isDark } = useAppTheme();

  // Le fond de la carte reste violet dans les deux modes,
  // seule la nuance change pour rester lisible en dark mode.
  const bigCardGradient = isDark
    ? ["#5A3F82", "#2E1F45"]
    : ["#8B6BBE", "#6A4C9C"];

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom + 70 }]}>
      {/* 🔥 TOP CARD — hauteur AUTO, basée sur son contenu */}
      <View style={styles.topSection}>
        <TourTarget id="objectif">
        <LinearGradient
          colors={bigCardGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.bigCard}
        >
          <StatsCardGoals current={dailyCurrent} total={dailyTotal} />
          <BarDiagramForWeekGoalsHistorique data={weekData} />
        </LinearGradient>
        </TourTarget>
      </View>

      {/* 🔥 BOTTOM SECTION — prend tout l'espace restant */}
      <TourTarget id="missions" style={{ flex: 1 }}>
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
      </TourTarget>
    </View>
  );
};

export default DashboardBodyPrestataireMain;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 0,
  },

  topSection: {
    paddingHorizontal: 16,
    marginBottom: 12,
  },

  bigCard: {
    borderRadius: 22,
    padding: 18,
    gap: 18,
  },

  bottomSection: {
    flex: 1,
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
