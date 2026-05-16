import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  LayoutAnimation,
  Platform,
  UIManager,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import { useSelector, useDispatch } from "react-redux";
import { getAllServices } from "../Features/services/servicesSlice";
import { getPrestateurServices } from "../Features/user/userSlice";

if (Platform.OS === "android") {
  UIManager.setLayoutAnimationEnabledExperimental &&
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

// 🎨 Config UI
const serviceUIConfig = {
  Plombier: {
    icon: "brush",
    gradient: ["#8B5CF6", "#7C3AED"],
  },
  Electricien: {
    icon: "flash",
    gradient: ["#A855F7", "#7C3AED"],
  },
  Peintre: {
    icon: "brush",
    gradient: ["#8B5CF6", "#A855F7"],
  },
  Jardinier: {
    icon: "leaf",
    gradient: ["#7C3AED", "#8B5CF6"],
  },
  "Femme de ménage": {
    icon: "sparkles",
    gradient: ["#A855F7", "#8B5CF6"],
  },
};

const CardService = () => {
  const [expandedCardId, setExpandedCardId] = useState(null);
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const { services, isLoading } = useSelector((state) => state.services);
  const { prestateurServices } = useSelector((state) => state.user);

  // 🚀 Fetch API
  useEffect(() => {
    dispatch(getAllServices());
    dispatch(getPrestateurServices()); // 👈 id prestataire
  }, []);
  const disabledServiceNames =
    prestateurServices?.map((s) => s.nom?.trim().toLowerCase()) || [];

  // 🔥 Mapper API → UI
  const formattedServices = services.map((service) => {
    const config = serviceUIConfig[service.nom] || {};

    const isDisabled = disabledServiceNames.includes(
      service.nom?.trim().toLowerCase(),
    );

    return {
      id: service.id,
      title: service.nom,
      subtitle: `+100 ${service.nom}s confirmés`,
      description: service.description || "Service professionnel disponible",
      icon: config.icon || "construct",
      gradient: config.gradient || ["#8B5CF6", "#7C3AED"],
      disabled: isDisabled,
    };
  });

  const toggleExpand = (id) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedCardId(expandedCardId === id ? null : id);
  };

  if (isLoading) {
    return (
      <Text style={{ textAlign: "center", marginTop: 20 }}>Chargement...</Text>
    );
  }

  return (
    <View style={styles.listContainer}>
      {formattedServices.map((service) => {
        const isExpanded = expandedCardId === service.id;

        return (
          <TouchableOpacity
            key={service.id}
            style={[styles.cardContainer, service.disabled && { opacity: 0.6 }]}
            activeOpacity={service.disabled ? 1 : 0.95}
            onPress={() => {
              if (service.disabled) return;
              toggleExpand(service.id);
            }}
          >
            <LinearGradient
              colors={service.gradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.card, isExpanded && { paddingBottom: 24 }]}
            >
              <View style={styles.cardHeader}>
                <View style={styles.iconContainer}>
                  <Ionicons name={service.icon} size={20} color="#8B5CF6" />
                </View>

                <View style={styles.cardContent}>
                  <Text style={styles.cardTitle}>{service.title}</Text>

                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>
                      {isExpanded ? "Voir moins" : "Voir plus"}
                    </Text>
                  </View>
                </View>
              </View>

              <Text style={styles.cardSubtitle}>{service.subtitle}</Text>

              {isExpanded && (
                <Text style={styles.descriptionExpanded}>
                  {service.description}
                </Text>
              )}

              <TouchableOpacity
                style={[
                  styles.cardBtn,
                  service.disabled && { backgroundColor: "#ccc" },
                ]}
                disabled={service.disabled}
                onPress={() => navigation.navigate("ServiceSetup", { service })}
              >
                <Text style={styles.cardBtnText}>
                  {service.disabled ? "Déjà ajouté" : "On y va ?"}
                </Text>
              </TouchableOpacity>
            </LinearGradient>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  listContainer: {
    paddingHorizontal: 20,
    marginTop: 30,
  },
  cardContainer: {
    marginBottom: 16,
  },
  card: {
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 6,
  },
  badge: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 3,
    alignSelf: "flex-start",
  },
  badgeText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "500",
  },
  cardSubtitle: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 12,
  },
  descriptionExpanded: {
    color: "#fff",
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 12,
  },
  cardBtn: {
    backgroundColor: "#fff",
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignSelf: "flex-end",
  },
  cardBtnText: {
    color: "#8B5CF6",
    fontWeight: "bold",
    fontSize: 13,
  },
});

export default CardService;
