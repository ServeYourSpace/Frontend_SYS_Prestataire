import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Path, Circle } from "react-native-svg";
import { useTranslation } from "react-i18next";
import useAppTheme from "../Features/theme/Useapptheme";

const CheckIcon = () => (
  <Svg width={14} height={14} viewBox="0 0 14 14" fill="none">
    <Path
      d="M2 7L5.5 10.5L12 4"
      stroke="white"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const ClockIcon = () => (
  <Svg width={14} height={14} viewBox="0 0 14 14" fill="none">
    <Circle cx="7" cy="7" r="5" stroke="white" strokeWidth={2} />
    <Path
      d="M7 4V7L9 9"
      stroke="white"
      strokeWidth={1.5}
      strokeLinecap="round"
    />
  </Svg>
);

const StatusCard = ({ icon, label, count, colors, shadowColor }) => (
  <LinearGradient
    colors={colors}
    start={{ x: 0, y: 0 }}
    end={{ x: 1, y: 1 }}
    style={[styles.card, { shadowColor }]}
  >
    <View style={styles.iconCircle}>{icon}</View>
    <View>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.count}>+{count}</Text>
    </View>
  </LinearGradient>
);

const StatusCards = ({ completed = 18, inProgress = 8 }) => {
  const { t } = useTranslation();
  const { colors } = useAppTheme();

  return (
    <View style={styles.container}>
      <StatusCard
        icon={<CheckIcon />}
        label={t("statusCards.completed")}
        count={completed}
        colors={[colors.greenGradientStart, colors.greenGradientEnd]}
        shadowColor={colors.greenGradientEnd}
      />
      <StatusCard
        icon={<ClockIcon />}
        label={t("statusCards.inProgress")}
        count={inProgress}
        colors={[colors.blueGradientStart, colors.blueGradientEnd]}
        shadowColor={colors.blueGradientEnd}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 10,
  },
  card: {
    borderRadius: 14,
    padding: 10,
    flexDirection: "row",
    alignItems: "center",
    minHeight: 80,
    gap: 10,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  iconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.6)",
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    fontSize: 12,
    color: "rgba(255,255,255,0.85)",
    fontWeight: "500",
  },
  count: {
    fontSize: 20,
    fontWeight: "800",
    color: "#fff",
    lineHeight: 24,
  },
});

export default StatusCards;
