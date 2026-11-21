import React, { useCallback, useEffect, useRef, useState } from "react";
import { Animated, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useTranslation } from "react-i18next";
import customFetch from "../utils/axios";
import useAppTheme from "../Features/theme/Useapptheme";

/**
 * Bannière « Mission en cours » de l'accueil. Le bouton retour de l'écran de
 * suivi n'annule plus la mission : on la retrouve ici pour y revenir.
 * Rechargée à chaque retour sur l'accueil (GET /mission-en-cours, 204 = aucune).
 */
export default function MissionEnCoursBanner({ trackingRoute }) {
  const { colors } = useAppTheme();
  const { t } = useTranslation();
  const navigation = useNavigation();
  const [mission, setMission] = useState(null);
  const pulse = useRef(new Animated.Value(1)).current;

  useFocusEffect(
    useCallback(() => {
      let alive = true;
      customFetch
        .get("/api/v1/propositions/mission-en-cours")
        .then((res) => alive && setMission(res.status === 200 ? res.data : null))
        .catch(() => alive && setMission(null));
      return () => {
        alive = false;
      };
    }, []),
  );

  useEffect(() => {
    if (!mission) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.35, duration: 800, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 800, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [mission]);

  if (!mission) return null;

  const other =
    mission.role === "PRESTATAIRE" ? mission.clientNom : mission.prestataireNom;

  const open = () =>
    navigation.navigate(trackingRoute, {
      propositionId: mission.propositionId,
      clientNom: mission.clientNom,
      prestataireNom: mission.prestataireNom,
      serviceNom: mission.serviceNom,
      montant: mission.montant,
      conversationId: mission.conversationId,
    });

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={open}
      style={[styles.wrap, { backgroundColor: colors.notifBg ?? colors.purple }]}
    >
      <View style={styles.iconBox}>
        <Animated.View style={[styles.dot, { transform: [{ scale: pulse }] }]} />
        <Ionicons name="navigate" size={20} color="#fff" />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.title}>{t("mission.bannerTitle")}</Text>
        <Text style={styles.sub} numberOfLines={1}>
          {[mission.serviceNom, other].filter(Boolean).join(" · ")}
        </Text>
      </View>
      <View style={styles.cta}>
        <Text style={styles.ctaText}>{t("mission.bannerAction")}</Text>
        <Ionicons name="chevron-forward" size={16} color="#fff" />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginHorizontal: 16,
    marginVertical: 10,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(167,139,250,0.35)",
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  dot: {
    position: "absolute",
    top: 5,
    right: 5,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#22C55E",
  },
  title: { color: "#fff", fontWeight: "800", fontSize: 15 },
  sub: { color: "rgba(255,255,255,0.8)", fontSize: 12, marginTop: 2 },
  cta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    backgroundColor: "rgba(255,255,255,0.18)",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  ctaText: { color: "#fff", fontWeight: "700", fontSize: 12 },
});
