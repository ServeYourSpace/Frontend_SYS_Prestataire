import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

const DEFAULT_SERVICES = [
  { icon: "🔧", label: "fuite robinet", date: "11/04 22:12" },
  { icon: "🚽", label: "montage WC", date: "11/04 22:12" },
];

const ServiceHistorique = ({ services = DEFAULT_SERVICES, onSeeMore }) => {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>Historique de service</Text>

      {services.map((service, index) => (
        <View key={index} style={styles.row}>
          <View style={styles.iconBox}>
            <Text style={styles.iconText}>{service.icon}</Text>
          </View>
          <Text style={styles.label} numberOfLines={1}>
            {service.label}
          </Text>
          <Text style={styles.date}>{service.date}</Text>
        </View>
      ))}

      <TouchableOpacity onPress={onSeeMore} activeOpacity={0.7}>
        <Text style={styles.seeMore}>savoir plus →</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 7,
    paddingLeft: 12,
    paddingRight: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
    gap: 8,

    maxHeight: 150,
  },
  title: {
    fontSize: 13,
    fontWeight: "700",
    color: "#1a1a2e",
    marginBottom: 2,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  iconBox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: "#f0ebfa",
    alignItems: "center",
    justifyContent: "center",
  },
  iconText: {
    fontSize: 13,
  },
  label: {
    flex: 1,
    fontSize: 11,
    color: "#333",
    fontWeight: "500",
  },
  date: {
    fontSize: 10,
    color: "#aaa",
  },
  seeMore: {
    fontSize: 11,
    color: "#7B5EA7",
    fontWeight: "700",
    marginTop: 2,
  },
});

export default ServiceHistorique;
