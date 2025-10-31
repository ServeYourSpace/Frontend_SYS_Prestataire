import React from "react";
import { View, Text, ScrollView, StyleSheet, Image } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import PositionSelector from "../Components/PositionSelector";
import SectionTitle from "../Components/SectionTitle";
import LocationItem from "../Components/LocationItem";

export default function PrestateurOnMapsScreen() {
  const nearbyLocations = [
    { title: "Hay hassani", subtitle: "Derb raja centre du centre" },
    { title: "Derb Ghalaf", subtitle: "Anas Phone Store" },
    { title: "Derb sultan", subtitle: "Allo Anas snack food" },
    { title: "Derb milan", subtitle: "Mhamed smito 3lih" },
  ];

  return (
    <ScrollView style={styles.container}>
      {/* En-tête avec effet mauve et logo */}
      <View style={styles.headerContainer}>
        <LinearGradient
          colors={["#8a47fa", "#b07bff"]}
          style={styles.headerBackground}
        >
          <View style={styles.headerContent}>
            <View style={styles.circle1} />
            <View style={styles.circle2} />
            <Image
              source={require("../assets/images/sg2.png")}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>
        </LinearGradient>
      </View>

      <View style={styles.body}>
        <Text style={styles.title}>Plombier</Text>
        <Text style={styles.subtitle}>Choisissez votre position</Text>

        <PositionSelector />

        <SectionTitle icon="home-outline" title="à domicile" />
        <LocationItem
          icon="home"
          title="Home"
          subtitle="Bloc 206 Derb Houria"
        />

        <SectionTitle icon="location-outline" title="à proximité" />
        {nearbyLocations.map((item, index) => (
          <LocationItem
            key={index}
            icon="location"
            title={item.title}
            subtitle={item.subtitle}
          />
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  headerContainer: {
    height: 220,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    overflow: "hidden",
  },
  headerBackground: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  headerContent: {
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },
  circle1: {
    position: "absolute",
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: "rgba(255,255,255,0.15)",
    top: 20,
    left: -60,
  },
  circle2: {
    position: "absolute",
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: "rgba(255,255,255,0.25)",
    bottom: -30,
    right: -40,
  },
  logo: {
    width: 120,
    height: 120,
  },
  body: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 6,
    color: "#000",
  },
  subtitle: {
    fontSize: 16,
    fontWeight: "500",
    color: "#333",
    marginBottom: 20,
  },
});
