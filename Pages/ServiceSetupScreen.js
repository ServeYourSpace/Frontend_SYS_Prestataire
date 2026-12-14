import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useTranslation } from "react-i18next";

import { useDispatch, useSelector } from "react-redux";
import {
  addServiceToPrestataire,
  getSousServices,
} from "../Features/services/servicesSlice";

import { AddAnotherServicePopUp } from "../Components";
import useAppTheme from "../Features/theme/Useapptheme";

export default function ServiceSetupScreen({ route }) {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const { colors, isDark } = useAppTheme();
  const insets = useSafeAreaInsets();

  const { service } = route.params;

  // Redux state
  const { sousServices, isLoading } = useSelector((state) => state.services);

  const [showChoice, setShowChoice] = useState(false);
  const [pricingType, setPricingType] = useState("hour");

  console.log("🚀 ServiceSetupScreen rendu, service:", service, service?.id);

  // 🔥 FETCH SOUS SERVICES — utilise l'ID, pas le titre
  useEffect(() => {
    if (service?.id) {
      dispatch(getSousServices(service.id));
    }
  }, [service?.id, dispatch]);

  // 🔥 CONFIRM SERVICE
  const handleConfirm = async () => {
    try {
      await dispatch(
        addServiceToPrestataire({
          nomService: service.title,
          tarificationType: pricingType,
        }),
      ).unwrap();

      console.log("✅ Succès, showChoice va passer à true");
      setShowChoice(true);
    } catch (err) {
      console.log("❌ Erreur catch handleConfirm:", err);
    }
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      {/* HEADER */}
      <LinearGradient
        colors={isDark ? ["#5B3AC7", "#4C1D95"] : ["#8a47fa", "#8B5CF6"]}
        style={[styles.header, { paddingTop: insets.top + 24 }]}
      >
        <TouchableOpacity
          style={[styles.backBtn, { top: insets.top + 24 }]}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={26} color="#fff" />
        </TouchableOpacity>

        <Text style={styles.title}>{service.title}</Text>
      </LinearGradient>

      {/* CONTENT */}
      <View style={styles.content}>
        {/* SOUS SERVICES */}
        <Text style={[styles.sectionTitle, { color: colors.purple }]}>
          {t("serviceSetup.subServicesTitle")}
        </Text>

        <View style={styles.tagsContainer}>
          {isLoading ? (
            <Text style={{ color: colors.textSecondary }}>
              {t("common.loading")}
            </Text>
          ) : sousServices?.length > 0 ? (
            sousServices.map((item) => (
              <View
                key={item.id}
                style={[
                  styles.tag,
                  {
                    backgroundColor: isDark ? colors.surfaceAlt : "#EDE9FE",
                  },
                ]}
              >
                <Text style={[styles.tagText, { color: colors.purple }]}>
                  {item.nom}
                </Text>
              </View>
            ))
          ) : (
            <Text style={{ color: colors.textSecondary }}>
              {t("services.noSubService")}
            </Text>
          )}
        </View>

        {/* PRICING */}
        <Text style={[styles.sectionTitle, { color: colors.purple }]}>
          {t("serviceSetup.pricingTitle")}
        </Text>

        <TouchableOpacity
          style={[
            styles.option,
            {
              backgroundColor: colors.surface,
              borderWidth: 1,
              borderColor:
                pricingType === "hour" ? colors.purple : colors.border,
            },
          ]}
          onPress={() => setPricingType("hour")}
        >
          <Text style={[styles.optionTitle, { color: colors.text }]}>
            {t("serviceSetup.hourlyRate")}
          </Text>
          <Text style={{ color: colors.purple }}>
            {pricingType === "hour" ? "✓" : ""}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.option,
            {
              backgroundColor: colors.surface,
              borderWidth: 1,
              borderColor:
                pricingType === "package" ? colors.purple : colors.border,
            },
          ]}
          onPress={() => setPricingType("package")}
        >
          <Text style={[styles.optionTitle, { color: colors.text }]}>
            {t("serviceSetup.packageRate")}
          </Text>
          <Text style={{ color: colors.purple }}>
            {pricingType === "package" ? "✓" : ""}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.option,
            {
              backgroundColor: colors.surface,
              borderWidth: 1,
              borderColor:
                pricingType === "visit" ? colors.purple : colors.border,
            },
          ]}
          onPress={() => setPricingType("visit")}
        >
          <Text style={[styles.optionTitle, { color: colors.text }]}>
            {t("serviceSetup.onQuote")}
          </Text>
          <Text style={{ color: colors.purple }}>
            {pricingType === "visit" ? "✓" : ""}
          </Text>
        </TouchableOpacity>

        {/* CONFIRM */}
        <TouchableOpacity
          style={[styles.confirmBtn, { backgroundColor: colors.purple }]}
          onPress={handleConfirm}
        >
          <Text style={styles.confirmText}>{t("serviceSetup.confirm")}</Text>
        </TouchableOpacity>

        {/* POPUP */}
        <AddAnotherServicePopUp
          visible={showChoice}
          onAddAnother={() => {
            setShowChoice(false);
            navigation.goBack();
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
  },

  tagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 30,
  },

  tag: {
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
    fontWeight: "600",
  },

  tagTextSelected: {
    color: "#fff",
  },

  option: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
  },

  optionTitle: {
    fontWeight: "600",
  },

  confirmBtn: {
    marginTop: 30,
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
