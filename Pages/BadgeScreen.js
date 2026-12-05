import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Linking,
  ScrollView,
  Share,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useTranslation } from "react-i18next";
import QRCode from "react-native-qrcode-svg";
import customFetch, { url as API_BASE_URL } from "../utils/axios";
import useAppTheme from "../Features/theme/Useapptheme";

// Couleurs du badge : fixes (identité de marque), identiques en clair et en sombre
const BRAND = "#5B17EB";
const BRAND_DARK = "#32106B";
const GOLD = "#F5A623";

const photoUri = (photo) => {
  if (!photo) return null;
  return photo.startsWith("http") ? photo : `${API_BASE_URL}/assets/userProfile/${photo}`;
};

/**
 * « Mon badge » : carte professionnelle du prestataire avec un QR code.
 * Le QR ouvre son profil public (note, avis, métiers) sur le site, sans avoir l'app.
 * Les infos affichées sont exactement celles de la page publique.
 */
export default function BadgeScreen() {
  const navigation = useNavigation();
  const { t } = useTranslation();
  const { colors } = useAppTheme();
  const [badge, setBadge] = useState(null); // { code, url }
  const [profil, setProfil] = useState(null);
  const [error, setError] = useState(false);

  const charger = useCallback(async () => {
    setError(false);
    try {
      const { data } = await customFetch.get("/api/users/me/badge");
      setBadge(data);
      const r = await customFetch.get(`/api/public/prestataires/${data.code}`);
      setProfil(r.data);
    } catch (e) {
      setError(true);
    }
  }, []);

  useEffect(() => {
    charger();
  }, [charger]);

  const nom = useMemo(
    () => (profil ? `${profil.prenom ?? ""} ${profil.nomInitiale ?? ""}`.trim() : ""),
    [profil],
  );

  const partager = () => {
    if (!badge) return;
    Share.share({ message: t("badge.shareMessage", { url: badge.url }) });
  };

  const imprimer = () => {
    if (badge) Linking.openURL(`${badge.url}?print=1`);
  };

  if (!badge && !error) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.purple} />
      </View>
    );
  }

  if (error && !badge) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background, padding: 32 }]}>
        <Ionicons name="cloud-offline-outline" size={40} color={colors.textSecondary} />
        <Text style={[styles.errorText, { color: colors.text }]}>{t("badge.error")}</Text>
        <TouchableOpacity style={[styles.primaryBtn, { alignSelf: "stretch" }]} onPress={charger}>
          <Text style={styles.primaryText}>{t("common.retry")}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const avatar = photoUri(profil?.photo);
  const note = Number(profil?.note ?? 0);
  const avisCount = Number(profil?.avisCount ?? 0);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar barStyle={colors.statusBar} />
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={10}>
          <Ionicons name="chevron-back" size={26} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.topTitle, { color: colors.text }]}>{t("badge.title")}</Text>
        <View style={{ width: 26 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* ── La carte ── */}
        <LinearGradient
          colors={[BRAND_DARK, BRAND]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.card}
        >
          <View style={styles.cardHeader}>
            <Image source={require("../assets/images/SYS_white.png")} style={styles.logo} />
            <Text style={styles.cardKicker}>{t("badge.kicker")}</Text>
          </View>

          <View style={styles.identity}>
            {avatar ? (
              <Image source={{ uri: avatar }} style={styles.avatar} />
            ) : (
              <View style={[styles.avatar, styles.avatarFallback]}>
                <Text style={styles.avatarInitial}>{(profil?.prenom ?? "?").charAt(0)}</Text>
              </View>
            )}
            <View style={{ flex: 1 }}>
              <Text style={styles.name} numberOfLines={1}>{nom}</Text>
              {!!profil?.metiers?.length && (
                <Text style={styles.metier} numberOfLines={2}>
                  {profil.metiers.join(" · ")}
                </Text>
              )}
              <View style={styles.ratingRow}>
                <Ionicons name="star" size={14} color={GOLD} />
                <Text style={styles.ratingText}>
                  {avisCount > 0
                    ? `${note.toFixed(1)} · ${t("badge.reviews", { count: avisCount })}`
                    : t("badge.newProvider")}
                </Text>
              </View>
              {profil?.identiteVerifiee && (
                <View style={styles.verified}>
                  <Ionicons name="shield-checkmark" size={12} color="#fff" />
                  <Text style={styles.verifiedText}>{t("badge.verified")}</Text>
                </View>
              )}
            </View>
          </View>

          <View style={styles.qrBox}>
            <QRCode value={badge.url} size={190} color={BRAND_DARK} backgroundColor="#fff" ecl="M" />
          </View>
          <Text style={styles.scanText}>{t("badge.scan")}</Text>
          <Text style={styles.code}>{badge.code}</Text>
        </LinearGradient>

        <Text style={[styles.hint, { color: colors.textSecondary }]}>{t("badge.hint")}</Text>

        <TouchableOpacity style={styles.primaryBtn} onPress={partager} activeOpacity={0.85}>
          <Ionicons name="share-social" size={18} color="#fff" />
          <Text style={styles.primaryText}>{t("badge.share")}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.secondaryBtn, { borderColor: colors.border, backgroundColor: colors.surface }]}
          onPress={imprimer}
          activeOpacity={0.85}
        >
          <Ionicons name="print-outline" size={18} color={colors.purple} />
          <Text style={[styles.secondaryText, { color: colors.text }]}>{t("badge.print")}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.secondaryBtn, { borderColor: colors.border, backgroundColor: colors.surface }]}
          onPress={() => Linking.openURL(badge.url)}
          activeOpacity={0.85}
        >
          <Ionicons name="open-outline" size={18} color={colors.purple} />
          <Text style={[styles.secondaryText, { color: colors.text }]}>{t("badge.preview")}</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 14 },
  errorText: { fontSize: 15, fontWeight: "700", textAlign: "center" },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 54,
    paddingBottom: 10,
  },
  topTitle: { fontSize: 18, fontWeight: "800" },
  content: { padding: 20, paddingBottom: 40 },
  card: {
    borderRadius: 26,
    padding: 22,
    alignItems: "center",
    shadowColor: BRAND,
    shadowOpacity: 0.35,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
  cardHeader: {
    alignSelf: "stretch",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  logo: { width: 54, height: 34, resizeMode: "contain" },
  cardKicker: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.4,
    textTransform: "uppercase",
  },
  identity: { alignSelf: "stretch", flexDirection: "row", alignItems: "center", gap: 14, marginTop: 18 },
  avatar: { width: 74, height: 74, borderRadius: 37, borderWidth: 3, borderColor: "#fff" },
  avatarFallback: { backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center" },
  avatarInitial: { color: "#fff", fontSize: 30, fontWeight: "800" },
  name: { color: "#fff", fontSize: 21, fontWeight: "800" },
  metier: { color: "rgba(255,255,255,0.85)", fontSize: 13, marginTop: 2 },
  ratingRow: { flexDirection: "row", alignItems: "center", gap: 5, marginTop: 6 },
  ratingText: { color: "#fff", fontSize: 13, fontWeight: "700" },
  verified: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    alignSelf: "flex-start",
    marginTop: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: "rgba(22,163,74,0.9)",
  },
  verifiedText: { color: "#fff", fontSize: 11, fontWeight: "700" },
  qrBox: { marginTop: 22, padding: 14, backgroundColor: "#fff", borderRadius: 20 },
  scanText: { color: "#fff", fontSize: 13, fontWeight: "700", marginTop: 12 },
  code: { color: "rgba(255,255,255,0.7)", fontSize: 12, letterSpacing: 3, marginTop: 4, fontWeight: "700" },
  hint: { fontSize: 13, textAlign: "center", marginTop: 16, marginBottom: 6, lineHeight: 19 },
  primaryBtn: {
    marginTop: 12,
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: BRAND,
    paddingVertical: 15,
    borderRadius: 14,
  },
  primaryText: { color: "#fff", fontWeight: "800", fontSize: 15 },
  secondaryBtn: {
    marginTop: 10,
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  secondaryText: { fontWeight: "700", fontSize: 15 },
});
