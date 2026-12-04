import React from "react";
import { View, Text, StyleSheet } from "react-native";

export default function MapComponent() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Carte des services</Text>
      <Text style={styles.message}>
        La carte est disponible dans l'application mobile.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    height: "60%",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#f5f5f5",
  },
  title: { fontSize: 20, fontWeight: "bold", marginBottom: 10 },
  message: { fontSize: 14, textAlign: "center", color: "#555" },
});
