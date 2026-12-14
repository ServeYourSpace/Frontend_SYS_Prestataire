import React, { useEffect } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useDispatch, useSelector } from "react-redux";
import { LinearGradient } from "expo-linear-gradient";
import Ionicons from "@expo/vector-icons/Ionicons";
import { fetchClientAccepted } from "../Features/user/userSlice";
import LoadingPage from "./LoadingPage";

const PrestataireServiceScreen = ({ route }) => {
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch();

  // 👉 id client passé depuis navigation
  //   const { idClientAccepted } = route.params;
  const idClientAccepted = 1;

  const { clientAccepted, isLoading } = useSelector((state) => state.user);

  useEffect(() => {
    if (idClientAccepted) {
      dispatch(fetchClientAccepted(1));
    }
  }, [dispatch, idClientAccepted]);

  //   // loading safe UI
  //   if (isLoading || !clientAccepted) {
  //     return (
  //       <View style={styles.container}>
  //         <LoadingPage />
  //       </View>
  //     );
  //   }

  console.log(idClientAccepted, clientAccepted);

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <LinearGradient colors={["#5E17EB", "#7F5AF0"]} style={[styles.header, { paddingTop: insets.top + 24 }]}>
        <Text style={styles.headerTitle}>Mission en cours</Text>
        <Text style={styles.headerSub}>✔ Accepté</Text>
      </LinearGradient>

      {/* CLIENT CARD */}
      <View style={styles.clientCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {clientAccepted?.prenom?.charAt(0)}
            {clientAccepted?.nom?.charAt(0)}
          </Text>
        </View>

        <View style={{ flex: 1 }}>
          <Text style={styles.name}>
            {clientAccepted?.prenom} {clientAccepted?.nom}
          </Text>

          <View style={styles.ratingRow}>
            <Ionicons name="star" size={14} color="#FFD700" />
            <Text style={styles.rating}>{clientAccepted?.rating || 4.5}</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.iconBtn}>
          <Ionicons name="call" size={18} color="#5E17EB" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.iconBtn}>
          <Ionicons name="chatbubble" size={18} color="#5E17EB" />
        </TouchableOpacity>
      </View>

      {/* DETAILS */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Détails</Text>

        <View style={styles.row}>
          <Ionicons name="construct-outline" size={18} color="#5E17EB" />
          <Text style={styles.item}>Réparation fuite d’eau</Text>
        </View>

        <View style={styles.row}>
          <Ionicons name="time-outline" size={18} color="#5E17EB" />
          <Text style={styles.item}>Aujourd’hui, 14:30</Text>
        </View>

        <View style={styles.row}>
          <Ionicons name="location-outline" size={18} color="#5E17EB" />
          <Text style={styles.item}>
            {clientAccepted?.ville || "Casablanca"}
          </Text>
        </View>

        <View style={styles.row}>
          <Ionicons name="cash-outline" size={18} color="#5E17EB" />
          <Text style={styles.item}>250 DH</Text>
        </View>
      </View>

      {/* LOCATION */}
      <View style={styles.locationCard}>
        <Ionicons name="location" size={20} color="#5E17EB" />
        <View style={styles.locationContent}>
          <Text style={styles.locationTitle}>Adresse du client</Text>
          <Text style={styles.locationText}>
            {clientAccepted?.adresse || "Casablanca - Maarif"}
          </Text>
        </View>
      </View>

      {/* METRICS */}
      <View style={styles.metricsRow}>
        <View style={styles.metricCard}>
          <Ionicons name="navigate" size={18} color="#5E17EB" />
          <Text style={styles.metricValue}>2.4 km</Text>
          <Text style={styles.metricLabel}>Distance</Text>
        </View>

        <View style={styles.metricCard}>
          <Ionicons name="time" size={18} color="#5E17EB" />
          <Text style={styles.metricValue}>8 min</Text>
          <Text style={styles.metricLabel}>ETA</Text>
        </View>
      </View>

      {/* STATUS */}
      <View style={styles.statusCard}>
        <View style={styles.statusRow}>
          <View style={styles.greenDot} />
          <Text style={styles.statusText}>En cours</Text>
        </View>

        <Text style={styles.statusSub}>
          Le service est actuellement en cours
        </Text>
      </View>

      {/* BUTTONS */}
      <TouchableOpacity style={styles.primaryBtn}>
        <Text style={styles.primaryText}>Démarrer</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.secondaryBtn}>
        <View style={styles.rowCenter}>
          <Ionicons name="checkmark-circle" size={20} color="#5E17EB" />
          <Text style={styles.secondaryText}>Marquer comme terminé</Text>
        </View>
      </TouchableOpacity>
    </View>
  );
};

export default PrestataireServiceScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f4f4f4",
  },

  header: {
    padding: 25,
    paddingTop: 60,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  rowCenter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6, // si supporté (sinon marginLeft sur texte)
  },
  headerTitle: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "bold",
  },

  headerSub: {
    color: "#fff",
    opacity: 0.9,
    marginTop: 5,
  },

  clientCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    marginHorizontal: 15,
    marginTop: -10, // effet flottant 🔥
    padding: 15,
    borderRadius: 20,
    elevation: 5,
  },

  avatar: {
    width: 55,
    height: 55,
    borderRadius: 30,
    backgroundColor: "#5E17EB",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },

  avatarText: {
    color: "#fff",
    fontWeight: "bold",
  },

  name: {
    fontWeight: "bold",
    fontSize: 16,
  },

  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  rating: {
    marginLeft: 4,
    color: "#666",
  },

  iconBtn: {
    backgroundColor: "#f3f0ff",
    padding: 10,
    borderRadius: 12,
    marginLeft: 6,
  },

  card: {
    backgroundColor: "#fff",
    margin: 15,
    padding: 15,
    borderRadius: 15,
  },

  sectionTitle: {
    fontWeight: "bold",
    marginBottom: 10,
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
  },

  item: {
    marginLeft: 8,
    color: "#444",
  },

  statusCard: {
    backgroundColor: "#e6f4ea",
    marginHorizontal: 15,
    padding: 15,
    borderRadius: 12,
  },

  statusRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  greenDot: {
    width: 8,
    height: 8,
    borderRadius: 5,
    backgroundColor: "green",
    marginRight: 6,
  },

  statusText: {
    color: "green",
    fontWeight: "bold",
  },

  statusSub: {
    fontSize: 12,
    color: "#555",
    marginTop: 5,
  },

  primaryBtn: {
    backgroundColor: "#5E17EB",
    margin: 15,
    padding: 15,
    borderRadius: 14,
    alignItems: "center",
  },

  primaryText: {
    color: "#fff",
    fontWeight: "bold",
  },

  secondaryBtn: {
    borderWidth: 1,
    borderColor: "#5E17EB",
    marginHorizontal: 15,
    padding: 15,
    borderRadius: 14,
    alignItems: "center",
  },

  secondaryText: {
    color: "#5E17EB",
    fontWeight: "bold",
  },
  locationCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    marginHorizontal: 15,
    padding: 15,
    borderRadius: 15,
    elevation: 3,
    marginBottom: 15,
  },
  locationTitle: {
    fontWeight: "bold",
  },
  locationText: {
    color: "#666",
    marginTop: 2,
    marginBottom: 2,
  },
  progressCard: {
    backgroundColor: "#fff",
    margin: 15,
    padding: 15,
    borderRadius: 15,
  },

  metricsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginHorizontal: 15,
    marginBottom: 15,
  },

  metricCard: {
    flex: 1,
    backgroundColor: "#fff",
    marginHorizontal: 5,
    padding: 15,
    borderRadius: 15,
    alignItems: "center",
  },

  metricValue: {
    fontWeight: "bold",
    marginTop: 5,
  },

  metricLabel: {
    fontSize: 12,
    color: "#666",
  },

  noteCard: {
    backgroundColor: "#fff7e6",
    margin: 15,
    padding: 15,
    borderRadius: 15,
  },

  noteTitle: {
    fontWeight: "bold",
    marginBottom: 5,
  },

  noteText: {
    color: "#444",
  },

  floatingActions: {
    flexDirection: "row",
    justifyContent: "space-around",
    margin: 15,
  },

  circleBtn: {
    backgroundColor: "#5E17EB",
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
  },
});
