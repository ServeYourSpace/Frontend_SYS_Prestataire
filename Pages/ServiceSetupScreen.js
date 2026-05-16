import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";

import { useDispatch, useSelector } from "react-redux";
import {
  addServiceToPrestataire,
  getSousServices,
} from "../Features/services/servicesSlice";

import { AddAnotherServicePopUp } from "../Components";

export default function ServiceSetupScreen({ route }) {
  const navigation = useNavigation();
  const dispatch = useDispatch();

  const { service } = route.params;

  // Redux state
  const { sousServices, isLoading } = useSelector((state) => state.services);

  const [showChoice, setShowChoice] = useState(false);
  const [pricingType, setPricingType] = useState("hour");

  // 🔥 FETCH SOUS SERVICES
  useEffect(() => {
    if (service?.title) {
      dispatch(getSousServices(service.title));
    }
  }, [service?.title, dispatch]);

  // 🔥 CONFIRM SERVICE
  const handleConfirm = async () => {
    try {
      await dispatch(
        addServiceToPrestataire({
          nomService: service.title,
          tarificationType: pricingType,
        }),
      ).unwrap();

      setShowChoice(true);
    } catch (err) {
      console.log(err);
    }
  };
  // console.log("SERVICE:", service);
  return (
    <ScrollView style={styles.container}>
      {/* HEADER */}
      <LinearGradient colors={["#8a47fa", "#8B5CF6"]} style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={26} color="#fff" />
        </TouchableOpacity>

        <Text style={styles.title}>{service.title}</Text>
      </LinearGradient>

      {/* CONTENT */}
      <View style={styles.content}>
        {/* SOUS SERVICES */}
        <Text style={styles.sectionTitle}>Types de services proposés</Text>

        <View style={styles.tagsContainer}>
          {isLoading ? (
            <Text>Chargement...</Text>
          ) : sousServices?.length > 0 ? (
            sousServices.map((item, index) => (
              <View key={index} style={styles.tag}>
                <Text style={styles.tagText}>{item}</Text>
              </View>
            ))
          ) : (
            <Text>Aucun sous-service pour ce service</Text>
          )}
        </View>

        {/* PRICING */}
        <Text style={styles.sectionTitle}>Type de tarification</Text>

        <TouchableOpacity
          style={styles.option}
          onPress={() => setPricingType("hour")}
        >
          <Text style={styles.optionTitle}>Tarif horaire</Text>
          <Text>{pricingType === "hour" ? "✓" : ""}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.option}
          onPress={() => setPricingType("package")}
        >
          <Text style={styles.optionTitle}>Tarif forfaitaire</Text>
          <Text>{pricingType === "package" ? "✓" : ""}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.option}
          onPress={() => setPricingType("visit")}
        >
          <Text style={styles.optionTitle}>Sur devis</Text>
          <Text>{pricingType === "visit" ? "✓" : ""}</Text>
        </TouchableOpacity>

        {/* CONFIRM */}
        <TouchableOpacity style={styles.confirmBtn} onPress={handleConfirm}>
          <Text style={styles.confirmText}>Confirmer</Text>
        </TouchableOpacity>

        {/* POPUP */}
        <AddAnotherServicePopUp
          visible={showChoice}
          onAddAnother={() => {
            setShowChoice(false);
            navigation.goBack(); // ou navigate("ServicesList")
          }}
          onContinue={() => {
            setShowChoice(false);
            navigation.navigate("Dashboard");
          }}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },

  header: {
    paddingTop: 60,
    paddingBottom: 40,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    justifyContent: "center",
  },

  backBtn: {
    position: "absolute",
    top: 60,
    left: 20,
  },

  title: {
    color: "#fff",
    fontSize: 26,
    fontWeight: "bold",
    alignSelf: "center",
  },

  content: {
    padding: 20,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
    color: "#8a47fa",
  },

  tagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 30,
  },

  tag: {
    backgroundColor: "#EDE9FE",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    marginRight: 10,
    marginBottom: 10,
  },
  tagSelected: {
    backgroundColor: "#8a47fa",
  },

  tagText: {
    color: "#8a47fa",
    fontWeight: "600",
  },

  tagTextSelected: {
    color: "#fff",
  },

  option: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
  },

  optionTitle: {
    fontWeight: "600",
  },

  confirmBtn: {
    marginTop: 30,
    backgroundColor: "#8a47fa",
    padding: 15,
    borderRadius: 25,
    alignItems: "center",
  },

  confirmText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
});
