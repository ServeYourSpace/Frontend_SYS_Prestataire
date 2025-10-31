import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default function LocationItem({ icon, title, subtitle }) {
  return (
    <View style={styles.container}>
      <Ionicons name={icon} size={22} color="#6c3af0" />
      <View style={styles.textContainer}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 10,
  },
  textContainer: {
    marginLeft: 10,
    borderBottomWidth: 0.5,
    borderColor: "#ccc",
    flex: 1,
    paddingBottom: 6,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
    color: "#000",
  },
  subtitle: {
    color: "#555",
    fontSize: 14,
  },
});
