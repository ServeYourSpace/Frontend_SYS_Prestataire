import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
} from "react-native";
import MapView, { Marker } from "react-native-maps";

import { Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";
import { useDispatch, useSelector } from "react-redux";

import {
  updateUserLocation,
  getAllLocalisations,
} from "../Features/location/locationSlice";
import { getUserFromStorage } from "../Features/user/userSlice";

import logoUser from "../assets/images/logo_user.png";
import { url } from "../utils/axios";

export default function MapsPageReal({ navigation }) {
  const dispatch = useDispatch();
  const mapRef = useRef(null);

  const { localisations } = useSelector((state) => state.localisation || {});

  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState(null);
  const [selectedProvider, setSelectedProvider] = useState(null);

  // 📍 Casablanca par défaut
  const INITIAL_REGION = {
    latitude: 33.5731,
    longitude: -7.5898,
    latitudeDelta: 0.03,
    longitudeDelta: 0.03,
  };

  useEffect(() => {
    let mounted = true;

    const initMap = async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();

        if (status !== "granted") {
          Alert.alert(
            "Permission requise",
            "Activez la localisation pour utiliser la carte."
          );
          setLoading(false);
          return;
        }

        const location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        });

        if (!mounted) return;

        setUserLocation(location);

        mapRef.current?.animateToRegion(
          {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            latitudeDelta: 0.015,
            longitudeDelta: 0.015,
          },
          800
        );

        const user = await getUserFromStorage();
        const userId = user?.idUtilisateur ?? user?.id;

        if (userId) {
          dispatch(
            updateUserLocation({
              userId,
              latitude: location.coords.latitude,
              longitude: location.coords.longitude,
            })
          );
        }

        dispatch(getAllLocalisations());
      } catch (err) {
        console.log("Erreur carte :", err);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    initMap();

    return () => {
      mounted = false;
    };
  }, []);

  const goToMyLocation = () => {
    if (!userLocation) return;

    mapRef.current?.animateToRegion(
      {
        latitude: userLocation.coords.latitude,
        longitude: userLocation.coords.longitude,
        latitudeDelta: 0.015,
        longitudeDelta: 0.015,
      },
      500
    );

    setSelectedProvider(null);
  };

  const handleMarkerPress = (loc) => {
    const u = loc.utilisateur || {};

    const avatar =
      u.userImage && u.userImage !== ""
        ? { uri: `${url}/assets/userProfile/${u.userImage}` }
        : logoUser;

    setSelectedProvider({
      nom: u.nom || "Prestataire",
      service: u.service || "Service",
      adresse: u.adresse || "Adresse inconnue",
      avatar,
      latitude: loc.latitude,
      longitude: loc.longitude,
    });

    mapRef.current?.animateToRegion(
      {
        latitude: loc.latitude,
        longitude: loc.longitude,
        latitudeDelta: 0.015,
        longitudeDelta: 0.015,
      },
      400
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.loader}>
        <ActivityIndicator size="large" />
        <Text style={{ marginTop: 10 }}>Chargement de la carte...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} />
        </TouchableOpacity>

        <Text style={styles.title}>Carte des services</Text>

        <TouchableOpacity onPress={goToMyLocation}>
          <Ionicons name="locate" size={24} color="#8224E3" />
        </TouchableOpacity>
      </View>

      {/* MAP */}
      <MapView
        ref={mapRef}
        style={{ flex: 1 }}
        initialRegion={INITIAL_REGION}
        mapType="standard"
        showsUserLocation={true}
        showsMyLocationButton={false}
      >
        {/* Marqueur utilisateur */}
        {userLocation && (
          <Marker
            coordinate={{
              latitude: userLocation.coords.latitude,
              longitude: userLocation.coords.longitude,
            }}
            title="Vous êtes ici"
          />
        )}

        {/* Marqueurs prestataires */}
        {localisations?.map((loc, index) => (
          <Marker
            key={index}
            coordinate={{
              latitude: Number(loc.latitude),
              longitude: Number(loc.longitude),
            }}
            onPress={() => handleMarkerPress(loc)}
            title={loc.utilisateur?.nom || "Prestataire"}
          />
        ))}
      </MapView>

      {/* BOTTOM SHEET */}
      {selectedProvider && (
        <View style={styles.sheet}>
          <View style={styles.sheetRow}>
            <Image source={selectedProvider.avatar} style={styles.avatar} />

            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.name}>{selectedProvider.nom}</Text>
              <Text style={styles.role}>{selectedProvider.service}</Text>
            </View>

            <Ionicons name="call" size={24} color="#8224E3" />
          </View>

          <Text style={styles.info}>📍 {selectedProvider.adresse}</Text>
          <Text style={styles.info}>⏱ À proximité</Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 14,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  title: { fontSize: 18, fontWeight: "bold" },
  map: { flex: 1 },
  sheet: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    padding: 16,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    elevation: 10,
  },
  sheetRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatar: { width: 48, height: 48, borderRadius: 24 },
  name: { fontSize: 16, fontWeight: "bold" },
  role: { color: "#777" },
  info: { marginTop: 6, color: "#444" },
});
