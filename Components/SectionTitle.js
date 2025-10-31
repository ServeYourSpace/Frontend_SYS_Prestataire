import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default function SectionTitle({ icon, title }) {
  return (
    <View style={styles.container}>
      <Ionicons name={icon} size={20} color="#6c3af0" />
      <Text style={styles.text}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  text: {
    fontSize: 18,
    fontWeight: "700",
    color: "#000",
    marginLeft: 6,
  },
});
