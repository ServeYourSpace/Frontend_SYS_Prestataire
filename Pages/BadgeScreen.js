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
  useWindowDimensions,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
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
  const insets = useSafeAreaInsets();
  const [badge, setBadge] = useState(null); // { code, url }
  const [profil, setProfil] = useState(null);
  const [error, setError] = useState(false);
  const [face, setFace] = useState("front");
  const { width } = useWindowDimensions();
  // Format carte de badge (54 x 86 mm) ; u = 1 % de la largeur de la carte
  const u = Math.min(width - 60, 300) / 100;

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
      <View style={[styles.topBar, { paddingTop: insets.top + 12 }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={10}>
          <Ionicons name="chevron-back" size={26} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.topTitle, { color: colors.text }]}>{t("badge.title")}</Text>
        <View style={{ width: 26 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* ── Recto / verso (tap sur la carte pour la retourner) ── */}
        <View style={[styles.switch, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}>
          {["front", "back"].map((f) => (
            <TouchableOpacity
              key={f}
              style={[styles.switchItem, face === f && styles.switchItemActive]}
              onPress={() => setFace(f)}
              activeOpacity={0.8}
            >
              <Text style={[styles.switchText, { color: face === f ? "#fff" : colors.text }]}>
                {t(f === "front" ? "badge.front" : "badge.backSide")}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          activeOpacity={0.95}
          onPress={() => setFace(face === "front" ? "back" : "front")}
          style={{ alignSelf: "center" }}
        >
          {face === "front" ? (
            <BadgeFront profil={profil} avatar={avatar} nom={nom} note={note} avisCount={avisCount} u={u} t={t} />
          ) : (
            <BadgeBack url={badge.url} code={badge.code} u={u} t={t} />
          )}
        </TouchableOpacity>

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

const SITE = "serve-your-space.vercel.app";
const CONTACT = "serveyourspace@gmail.com";

/** Recto : même maquette que la page à imprimer du site. */
function BadgeFront({ profil, avatar, nom, note, avisCount, u, t }) {
  const w = 100 * u;
  return (
    <View style={[styles.card, { width: w, height: (w * 86) / 54, borderRadius: 6 * u, backgroundColor: "#fff" }]}>
      <LinearGradient
        colors={["rgba(91,23,235,0)", "rgba(91,23,235,0.55)", BRAND, BRAND_DARK]}
        locations={[0.3, 0.48, 0.68, 1]}
        start={{ x: 0.8, y: 0 }}
        end={{ x: 0.2, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={{ flex: 1, paddingHorizontal: 8 * u, paddingTop: 6 * u, paddingBottom: 7 * u }}>
        <Image source={require("../assets/images/sys-icon-violet-hd.png")} style={{ height: 9 * u, width: 8 * u, alignSelf: "center", resizeMode: "contain" }} />
        <Text style={{ marginTop: 5 * u, fontSize: 7.4 * u, fontWeight: "800", color: "#1B1030" }}>ServeYourSpace</Text>
        <Text style={{ fontSize: 4.3 * u, fontStyle: "italic", color: "rgba(27,16,48,0.75)" }}>{t("badge.tagline")}</Text>
        <View style={{ alignItems: "center", marginTop: 7 * u }}>
          {avatar ? (
            <Image source={{ uri: avatar }} style={{ width: 40 * u, height: 40 * u, borderRadius: 20 * u, borderWidth: 1.4 * u, borderColor: "#fff" }} />
          ) : (
            <View style={{ width: 40 * u, height: 40 * u, borderRadius: 20 * u, borderWidth: 1.4 * u, borderColor: "#fff", backgroundColor: BRAND, alignItems: "center", justifyContent: "center" }}>
              <Text style={{ color: "#fff", fontSize: 18 * u, fontWeight: "800" }}>{(profil?.prenom ?? "?").charAt(0)}</Text>
            </View>
          )}
        </View>
        <View style={{ marginTop: "auto" }}>
          <Text style={{ color: "#fff", fontSize: 10 * u, fontWeight: "800" }} numberOfLines={1}>{nom}</Text>
          {!!profil?.metiers?.length && (
            <Text style={{ color: "rgba(255,255,255,0.9)", fontSize: 5 * u, marginTop: u }} numberOfLines={1}>
              {profil.metiers.slice(0, 2).join(" / ")}
            </Text>
          )}
          <View style={{ marginTop: 4 * u, gap: 2 * u }}>
            <Line icon="star" color={GOLD} u={u}>
              {avisCount > 0 ? `${note.toFixed(1)} · ${t("badge.reviews", { count: avisCount })}` : t("badge.newProvider")}
            </Line>
            {profil?.identiteVerifiee && <Line icon="shield-checkmark-outline" u={u}>{t("badge.verified")}</Line>}
            {!!profil?.ville && <Line icon="location-outline" u={u}>{profil.ville}</Line>}
          </View>
        </View>
      </View>
    </View>
  );
}

const Line = ({ icon, color = "#fff", u, children }) => (
  <View style={{ flexDirection: "row", alignItems: "center", gap: 2 * u }}>
    <Ionicons name={icon} size={4.6 * u} color={color} />
    <Text style={{ color: "#fff", fontSize: 4.3 * u, fontWeight: "700" }}>{children}</Text>
  </View>
);

/** Verso : logo, QR vers le profil public, code et contact. */
function BadgeBack({ url, code, u, t }) {
  const w = 100 * u;
  return (
    <LinearGradient
      colors={[BRAND_DARK, "#4512C4", "#7B4CF0"]}
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 1 }}
      style={[styles.card, { width: w, height: (w * 86) / 54, borderRadius: 6 * u, alignItems: "center", paddingTop: 10 * u, paddingBottom: 7 * u }]}
    >
      <Image source={require("../assets/images/sys-wordmark-white-hd.png")} style={{ height: 25 * u, width: 40 * u, resizeMode: "contain" }} />
      <Text style={{ color: "#fff", fontSize: 5 * u, fontWeight: "700", marginTop: 7 * u }}>{t("badge.seeProfile")}</Text>
      <View style={{ marginTop: 3 * u, padding: 4 * u, backgroundColor: "#fff", borderRadius: 5 * u }}>
        <QRCode value={url} size={52 * u} color={BRAND_DARK} backgroundColor="#fff" ecl="M" />
      </View>
      <Text style={{ color: "rgba(255,255,255,0.8)", fontSize: 4 * u, fontWeight: "800", letterSpacing: 1.2 * u, marginTop: 3 * u }}>{code}</Text>
      <View style={{ marginTop: "auto", alignItems: "center" }}>
        <Text style={{ color: "rgba(255,255,255,0.85)", fontSize: 3.8 * u }}>{SITE}</Text>
        <Text style={{ color: "rgba(255,255,255,0.85)", fontSize: 3.8 * u }}>{CONTACT}</Text>
      </View>
    </LinearGradient>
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
  switch: {
    flexDirection: "row",
    alignSelf: "center",
    borderRadius: 999,
    borderWidth: 1,
    padding: 4,
    marginBottom: 16,
  },
  switchItem: { paddingHorizontal: 18, paddingVertical: 8, borderRadius: 999 },
  switchItemActive: { backgroundColor: BRAND },
  switchText: { fontWeight: "700", fontSize: 13 },
  card: {
    overflow: "hidden",
    shadowColor: BRAND,
    shadowOpacity: 0.35,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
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
