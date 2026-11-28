import React, { useEffect, useRef } from "react";
import { Animated, Text, TouchableOpacity, View, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export const BRAND = "#5B17EB";

// Titre d'étape : grosse icône + titre + sous-titre, qui apparaissent en glissant.
export const StepTitle = ({ icon, title, subtitle, colors }) => {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(anim, { toValue: 1, useNativeDriver: true, friction: 7 }).start();
  }, [anim]);
  return (
    <Animated.View
      style={{
        opacity: anim,
        transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }],
        marginBottom: 18,
      }}
    >
      {icon ? (
        <View style={[s.iconBubble, { backgroundColor: colors.surfaceAlt }]}>
          <Ionicons name={icon} size={26} color={colors.purple} />
        </View>
      ) : null}
      <Text style={[s.title, { color: colors.text }]}>{title}</Text>
      {subtitle ? (
        <Text style={[s.subtitle, { color: colors.textSecondary }]}>{subtitle}</Text>
      ) : null}
    </Animated.View>
  );
};

export const Chip = ({ label, selected, onPress, colors, icon, small }) => (
  <TouchableOpacity
    onPress={onPress}
    activeOpacity={0.8}
    style={[
      s.chip,
      small && s.chipSmall,
      {
        backgroundColor: selected ? colors.purple : colors.surface,
        borderColor: selected ? colors.purple : colors.border,
      },
    ]}
  >
    {icon ? (
      <Ionicons
        name={icon}
        size={14}
        color={selected ? "#fff" : colors.textSecondary}
        style={{ marginRight: 4 }}
      />
    ) : null}
    <Text style={[s.chipText, { color: selected ? "#fff" : colors.text }]}>{label}</Text>
  </TouchableOpacity>
);

export const SectionLabel = ({ children, colors, style }) => (
  <Text style={[s.section, { color: colors.textSecondary }, style]}>{children}</Text>
);

const s = StyleSheet.create({
  iconBubble: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  title: { fontSize: 26, fontWeight: "800", lineHeight: 32 },
  subtitle: { fontSize: 15, marginTop: 6, lineHeight: 21 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 8,
    marginBottom: 8,
  },
  chipSmall: { paddingVertical: 6, paddingHorizontal: 10 },
  chipText: { fontWeight: "600", fontSize: 13 },
  section: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.6,
    textTransform: "uppercase",
    marginTop: 18,
    marginBottom: 10,
  },
});
