import React, { useState, useCallback } from "react";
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
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useSelector, useDispatch } from "react-redux";
import { useTranslation } from "react-i18next";
import { getAllServices } from "../Features/services/servicesSlice";
import { getPrestateurServices } from "../Features/user/userSlice";
import useAppTheme from "../Features/theme/Useapptheme";

if (Platform.OS === "android") {
  UIManager.setLayoutAnimationEnabledExperimental &&
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

const serviceUIConfig = {
  Plombier: {
    icon: "brush",
    gradient: { light: ["#8B5CF6", "#7C3AED"], dark: ["#5B3AC7", "#4C1D95"] },
  },
  Electricien: {
    icon: "flash",
    gradient: { light: ["#A855F7", "#7C3AED"], dark: ["#6D3FB0", "#4C1D95"] },
  },
  Peintre: {
    icon: "brush",
    gradient: { light: ["#8B5CF6", "#A855F7"], dark: ["#5B3AC7", "#6D3FB0"] },
  },
  Jardinier: {
    icon: "leaf",
    gradient: { light: ["#7C3AED", "#8B5CF6"], dark: ["#4C1D95", "#5B3AC7"] },
  },
  "Femme de ménage": {
    icon: "sparkles",
    gradient: { light: ["#A855F7", "#8B5CF6"], dark: ["#6D3FB0", "#5B3AC7"] },
  },
};

const CardService = () => {
  const { t } = useTranslation();
  const { colors, isDark } = useAppTheme();
  const [expandedCardId, setExpandedCardId] = useState(null);
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const { services, isLoading } = useSelector((state) => state.services);
  const { prestateurServices } = useSelector((state) => state.user);

  useFocusEffect(
    useCallback(() => {
      dispatch(getAllServices());
      dispatch(getPrestateurServices());
    }, [dispatch]),
  );

  const disabledServiceNames =
    prestateurServices?.map((s) => s.nom?.trim().toLowerCase()) || [];

  const formattedServices = services.map((service) => {
    const config = serviceUIConfig[service.nom] || {};
    const gradient = config.gradient?.[isDark ? "dark" : "light"] || [
      "#8B5CF6",
      "#7C3AED",
    ];
    const isDisabled = disabledServiceNames.includes(
      service.nom?.trim().toLowerCase(),
    );

    return {
      id: service.id,
      title: service.nom,
      subtitle: t("services.confirmedSubtitle", { nom: service.nom }),
      description: service.description || t("services.defaultDescription"),
      icon: config.icon || "construct",
      gradient,
      disabled: isDisabled,
    };
  });

  const toggleExpand = (id) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedCardId(expandedCardId === id ? null : id);
  };

  if (isLoading) {
    return (
      <Text
        style={{
          textAlign: "center",
          marginTop: 20,
          color: colors.textSecondary,
        }}
      >
        {t("common.loading")}
      </Text>
    );
  }

  return (
    <View style={styles.listContainer}>
      {formattedServices.map((service) => {
        const isExpanded = expandedCardId === service.id;

        return (
          <TouchableOpacity
            key={service.id}
            style={[
              styles.cardContainer,
              service.disabled && { opacity: isDark ? 0.75 : 0.6 },
            ]}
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
                <View
                  style={[
                    styles.iconContainer,
                    { backgroundColor: colors.surface },
                  ]}
                >
                  <Ionicons
                    name={service.icon}
                    size={20}
                    color={colors.purple}
                  />
                </View>

                <View style={styles.cardContent}>
                  <Text style={styles.cardTitle}>{service.title}</Text>

                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>
                      {isExpanded
                        ? t("services.seeLess")
                        : t("services.seeMore")}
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
                  {
                    backgroundColor: isDark
                      ? "rgba(255,255,255,0.15)"
                      : colors.surface, // to check the light mode color for the button background
                  },
                  service.disabled && {
                    backgroundColor: isDark
                      ? "rgba(255,255,255,0.08)"
                      : colors.textMuted,
                  },
                ]}
                disabled={service.disabled}
                onPress={() => navigation.navigate("ServiceSetup", { service })}
              >
                <Text
                  style={[
                    styles.cardBtnText,
                    { color: isDark ? "#fff" : colors.purple },
                    service.disabled && {
                      color: isDark ? "rgba(255,255,255,0.5)" : "#fff",
                    },
                  ]}
                >
                  {service.disabled
                    ? t("services.alreadyAdded")
                    : t("services.letsGo")}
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
  listContainer: { paddingHorizontal: 20, marginTop: 30 },
  cardContainer: { marginBottom: 16 },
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
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  cardContent: { flex: 1 },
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
  badgeText: { color: "#fff", fontSize: 11, fontWeight: "500" },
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
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignSelf: "flex-end",
  },
  cardBtnText: { fontWeight: "bold", fontSize: 13 },
});

export default CardService;
