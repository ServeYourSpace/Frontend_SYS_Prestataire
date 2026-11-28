import React from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { getUserImageUri } from "../../utils/userImage";
import { CRENEAUX, JOURS } from "../../Features/onboarding/onboardingApi";
import { StepTitle } from "./ui";

// Ta fiche telle que le client la verra.
export default function StepApercu({ prenom, nom, photo, services, tarifsListe, ville, rayon, dispo, urgences, bio, experience, colors }) {
  const { t } = useTranslation();
  const joursActifs = JOURS.filter((j) => (dispo[j] || []).length > 0);
  const nomSousService = (serviceId, ssId) => {
    const s = services.find((x) => x.id === serviceId);
    if (!s) return "";
    if (ssId == null) return s.nom;
    return s.sousServices?.find((x) => x.id === ssId)?.nom || s.nom;
  };
  const prixTxt = (tr) =>
    tr.typeTarif === "DEVIS"
      ? t("onboarding.tarifs.type.DEVIS")
      : tr.typeTarif === "HEURE"
        ? `${tr.prix} ${t("onboarding.tarifs.parHeure")}`
        : `${tr.prix} MAD`;

  return (
    <View>
      <StepTitle icon="eye-outline" title={t("onboarding.apercu.title")} subtitle={t("onboarding.apercu.subtitle")} colors={colors} />

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={[styles.banner, { backgroundColor: colors.purple }]} />
        <View style={styles.head}>
          <View style={[styles.avatar, { borderColor: colors.surface, backgroundColor: colors.surfaceAlt }]}>
            {photo ? (
              <Image source={{ uri: getUserImageUri(photo) }} style={styles.avatarImg} />
            ) : (
              <Text style={[styles.initiales, { color: colors.purple }]}>
                {(prenom || "?").charAt(0)}
                {(nom || "").charAt(0)}
              </Text>
            )}
          </View>
          <Text style={[styles.nom, { color: colors.text }]}>
            {prenom} {nom ? `${nom.charAt(0)}.` : ""}
          </Text>
          <View style={styles.badges}>
            <View style={[styles.badge, { backgroundColor: colors.surfaceAlt }]}>
              <Ionicons name="sparkles" size={12} color={colors.purple} />
              <Text style={[styles.badgeTxt, { color: colors.purple }]}>{t("onboarding.apercu.nouveau")}</Text>
            </View>
            {experience > 0 ? (
              <View style={[styles.badge, { backgroundColor: colors.surfaceAlt }]}>
                <Ionicons name="ribbon-outline" size={12} color={colors.purple} />
                <Text style={[styles.badgeTxt, { color: colors.purple }]}>{t("onboarding.profil.ans", { count: experience })}</Text>
              </View>
            ) : null}
            {urgences ? (
              <View style={[styles.badge, { backgroundColor: colors.danger + "22" }]}>
                <Ionicons name="flash" size={12} color={colors.danger} />
                <Text style={[styles.badgeTxt, { color: colors.danger }]}>{t("onboarding.apercu.urgences")}</Text>
              </View>
            ) : null}
          </View>
        </View>

        <View style={styles.chips}>
          {services.map((s) => (
            <View key={s.id} style={[styles.chip, { borderColor: colors.purple }]}>
              <Text style={{ color: colors.purple, fontWeight: "700", fontSize: 12 }}>{s.nom}</Text>
            </View>
          ))}
        </View>

        {bio ? <Text style={[styles.bio, { color: colors.text }]}>« {bio} »</Text> : null}

        {ville ? (
          <View style={styles.info}>
            <Ionicons name="location-outline" size={16} color={colors.textSecondary} />
            <Text style={[styles.infoTxt, { color: colors.textSecondary }]}>
              {rayon ? t("onboarding.zone.rayonTxt", { km: rayon, ville }) : ville}
            </Text>
          </View>
        ) : null}
        {joursActifs.length > 0 ? (
          <View style={styles.info}>
            <Ionicons name="calendar-outline" size={16} color={colors.textSecondary} />
            <Text style={[styles.infoTxt, { color: colors.textSecondary }]}>
              {joursActifs.map((j) => t(`onboarding.jours.${j}`)).join(" · ")}
            </Text>
          </View>
        ) : null}

        {tarifsListe.length > 0 ? (
          <View style={[styles.tarifs, { borderTopColor: colors.border }]}>
            {tarifsListe.slice(0, 5).map((tr) => (
              <View key={`${tr.serviceId}:${tr.sousServiceId}`} style={styles.tarifRow}>
                <Text style={[styles.tarifNom, { color: colors.text }]} numberOfLines={1}>
                  {nomSousService(tr.serviceId, tr.sousServiceId)}
                </Text>
                <Text style={[styles.tarifPrix, { color: colors.purple }]}>{prixTxt(tr)}</Text>
              </View>
            ))}
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: 22, overflow: "hidden", paddingBottom: 16 },
  banner: { height: 70 },
  head: { alignItems: "center", marginTop: -46 },
  avatar: { width: 92, height: 92, borderRadius: 46, borderWidth: 4, alignItems: "center", justifyContent: "center", overflow: "hidden" },
  avatarImg: { width: "100%", height: "100%" },
  initiales: { fontSize: 30, fontWeight: "800" },
  nom: { fontSize: 20, fontWeight: "800", marginTop: 8 },
  badges: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", marginTop: 8 },
  badge: { flexDirection: "row", alignItems: "center", paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10, margin: 3 },
  badgeTxt: { fontSize: 11, fontWeight: "700", marginLeft: 4 },
  chips: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", marginTop: 12, paddingHorizontal: 12 },
  chip: { borderWidth: 1.5, borderRadius: 14, paddingHorizontal: 10, paddingVertical: 4, margin: 3 },
  bio: { fontStyle: "italic", fontSize: 14, lineHeight: 20, paddingHorizontal: 18, marginTop: 12, textAlign: "center" },
  info: { flexDirection: "row", alignItems: "center", paddingHorizontal: 18, marginTop: 10 },
  infoTxt: { marginLeft: 6, fontSize: 13, flex: 1 },
  tarifs: { borderTopWidth: 1, marginTop: 14, paddingTop: 10, paddingHorizontal: 18 },
  tarifRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 5 },
  tarifNom: { flex: 1, fontSize: 14, marginRight: 8 },
  tarifPrix: { fontWeight: "800", fontSize: 14 },
});
