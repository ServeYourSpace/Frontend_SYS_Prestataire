import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default function PositionSelector() {
  return (
    <View style={styles.container}>
      <Ionicons name="navigate-outline" size={18} color="#6c3af0" />
      <Text style={styles.text}>Où êtes-vous</Text>
      <TouchableOpacity style={styles.button}>
        <Text style={styles.buttonText}>Carte</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderColor: "#6c3af0",
    borderRadius: 10,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 30,
  },
  text: {
    flex: 1,
    marginLeft: 10,
    color: "#bbb",
    fontWeight: "500",
  },
  button: {
    backgroundColor: "#ede3ff",
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  buttonText: {
    color: "#6c3af0",
    fontWeight: "600",
  },
});
