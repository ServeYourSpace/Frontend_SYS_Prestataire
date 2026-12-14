import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Image,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import * as Location from "expo-location";
import { useDispatch, useSelector } from "react-redux";
import SectionTitle from "../Components/SectionTitle";
import LocationItem from "../Components/LocationItem";
import PositionSelector from "../Components/PositionSelector";
import { updateUserLocation } from "../Features/location/locationSlice";

export default function PrestateurOnMapsScreen() {
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch();
  const { searchResults = [], isLoading } = useSelector(
    (state) => state.localisation,
  );

  const [selectedLocation, setSelectedLocation] = useState(null);

  // Récupérer la position actuelle du téléphone
  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        console.log("Permission refusée");
        return;
      }

      const loc = await Location.getCurrentPositionAsync({});
      const latitude = loc.coords.latitude;
      const longitude = loc.coords.longitude;

      dispatch(updateUserLocation({ latitude, longitude, userId: 1 }));
    })();
  }, []);

  // Sélection d’une suggestion de position
  const handleSelectLocation = (location) => {
    setSelectedLocation(location);
    dispatch(
      updateUserLocation({
        latitude: parseFloat(location.lat),
        longitude: parseFloat(location.lon),
        userId: 1,
      }),
    );
  };

  const handleOpenMap = () => console.log("Carte ouverte !");

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      {/* <View style={styles.headerContainer}>
        <LinearGradient
          colors={["rgba(105, 41, 216, 1)", "#b58df0ff"]}
          style={styles.headerBackground}
        >
          <View style={styles.headerContent}>
            <Image
              source={require("../assets/images/sg2.png")}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>
        </LinearGradient>
      </View> */}

      <View style={[styles.body, { paddingTop: insets.top + 20 }]}>
        <Text style={styles.title}>Plombier</Text>
        <Text style={styles.subtitle}>Choisissez votre position</Text>

        {/* Sélecteur de position */}
        <PositionSelector
          onSelectLocation={handleSelectLocation}
          onOpenMap={handleOpenMap}
        />

        {/* Domicile */}
        <SectionTitle icon="home-outline" title="à domicile" />
        <LocationItem
          icon="home"
          title="Home"
          subtitle="Bloc 206 Derb Houria"
        />

        {/* Résultats dynamiques du search */}
        <SectionTitle icon="location-outline" title="à proximité" />
        {isLoading ? (
          <ActivityIndicator
            size="large"
            color="#6c3af0"
            style={{ marginTop: 10 }}
          />
        ) : searchResults.length > 0 ? (
          searchResults.map((item) => (
            <LocationItem
              key={item.place_id}
              icon="location"
              title={item.name || "Lieu inconnu"}
              subtitle={item.type ? `Type: ${item.type}` : ""}
              onPress={() => handleSelectLocation(item)}
            />
          ))
        ) : (
          <Text style={styles.noResult}>Aucun lieu trouvé</Text>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  headerContainer: {
    height: 100,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    overflow: "hidden",
  },
  headerBackground: { flex: 1, justifyContent: "center", alignItems: "center" },
  headerContent: {
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },
  logo: { width: 120, height: 120 },
  body: { paddingHorizontal: 20, paddingTop: 20 },
  title: { fontSize: 28, fontWeight: "700", marginBottom: 6, color: "#000" },
  subtitle: {
    fontSize: 16,
    fontWeight: "500",
    color: "#333",
    marginBottom: 20,
  },
  noResult: { color: "#777", marginTop: 10, fontStyle: "italic" },
});
