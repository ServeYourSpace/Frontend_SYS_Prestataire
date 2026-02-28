// SuggestionBotton.js
import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

export default function SuggestionBotton({
  icon,
  title,
  subtitle,
  onPress,
  highlighted,
}) {
  return (
    <TouchableOpacity
      style={[
        styles.button,
        highlighted ? styles.highlightedButton : styles.normalButton,
      ]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <MaterialCommunityIcons
        name={icon}
        size={24}
        color={highlighted ? "#FFFFFF" : "#6A1BFF"}
        style={styles.icon}
      />
      <View style={styles.textContainer}>
        <Text style={[styles.title, highlighted && styles.highlightedText]}>
          {title}
        </Text>
        <Text style={[styles.subtitle, highlighted && styles.highlightedText]}>
          {subtitle}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: "row",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  normalButton: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#6A1BFF",
  },
  highlightedButton: {
    backgroundColor: "#6A1BFF",
  },
  icon: {
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
    color: "#6A1BFF",
  },
  subtitle: {
    fontSize: 12,
    color: "#6A1BFF",
    marginTop: 4,
  },
  highlightedText: {
    color: "#FFFFFF",
  },
});
