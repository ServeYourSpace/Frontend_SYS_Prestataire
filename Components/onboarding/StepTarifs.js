import React from "react";
import { Image, LayoutAnimation, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { serviceImageSource } from "../../Features/onboarding/onboardingApi";
import { Chip, StepTitle } from "./ui";

export const tarifKey = (serviceId, sousServiceId) => `${serviceId}:${sousServiceId ?? "all"}`;
const TYPES = [
  { key: "FIXE", icon: "pricetag-outline" },
  { key: "HEURE", icon: "time-outline" },
  { key: "DEVIS", icon: "document-text-outline" },
];

// Une prestation : on la coche, puis on règle son prix et son type.
const Ligne = ({ label, conseil, tarif, onToggle, onChange, colors, t }) => {
  const actif = !!tarif;
  return (
    <View style={[styles.ligne, { borderColor: actif ? colors.purple : colors.border, backgroundColor: colors.surface }]}>
      <TouchableOpacity style={styles.ligneHead} onPress={onToggle} activeOpacity={0.8}>
        <View
          style={[
            styles.box,
            { borderColor: actif ? colors.purple : colors.textMuted, backgroundColor: actif ? colors.purple : "transparent" },
          ]}
        >
          {actif ? <Ionicons name="checkmark" size={14} color="#fff" /> : null}
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.ligneNom, { color: colors.text }]}>{label}</Text>
          {conseil ? (
            <Text style={[styles.conseil, { color: colors.textSecondary }]}>
              {t("onboarding.tarifs.conseil", { prix: conseil })}
            </Text>
          ) : null}
        </View>
      </TouchableOpacity>

      {actif ? (
        <View style={styles.reglage}>
          <View style={styles.types}>
            {TYPES.map((ty) => (
              <Chip
                key={ty.key}
                small
                icon={ty.icon}
                label={t(`onboarding.tarifs.type.${ty.key}`)}
                selected={tarif.typeTarif === ty.key}
                onPress={() => onChange({ ...tarif, typeTarif: ty.key })}
                colors={colors}
              />
            ))}
          </View>
          {tarif.typeTarif !== "DEVIS" ? (
            <View style={[styles.prixRow, { backgroundColor: colors.surfaceAlt }]}>
              <TextInput
                value={tarif.prix}
                onChangeText={(v) => onChange({ ...tarif, prix: v.replace(/[^0-9.,]/g, "").replace(",", ".") })}
                keyboardType="numeric"
                placeholder="0"
                placeholderTextColor={colors.textMuted}
                style={[styles.prixInput, { color: colors.text }]}
                maxLength={7}
              />
              <Text style={[styles.devise, { color: colors.purple }]}>
                {tarif.typeTarif === "HEURE" ? t("onboarding.tarifs.parHeure") : "MAD"}
              </Text>
            </View>
          ) : (
            <Text style={[styles.devisInfo, { color: colors.textSecondary }]}>{t("onboarding.tarifs.devisInfo")}</Text>
          )}
        </View>
      ) : null}
    </View>
  );
};

export default function StepTarifs({ services, tarifs, setTarifs, colors }) {
  const { t } = useTranslation();

  const toggle = (serviceId, sousServiceId, conseil) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    const k = tarifKey(serviceId, sousServiceId);
    setTarifs((prev) => {
      const next = { ...prev };
      if (next[k]) delete next[k];
      else next[k] = { serviceId, sousServiceId, prix: conseil ? String(conseil) : "", typeTarif: "FIXE" };
      return next;
    });
  };
  const change = (k) => (v) => setTarifs((prev) => ({ ...prev, [k]: v }));

  return (
    <View>
      <StepTitle
        icon="pricetag-outline"
        title={t("onboarding.tarifs.title")}
        subtitle={t("onboarding.tarifs.subtitle")}
        colors={colors}
      />
      {services.map((s) => {
        const sous = s.sousServices || [];
        return (
          <View key={s.id} style={{ marginBottom: 18 }}>
            <View style={styles.serviceHead}>
              <Image source={serviceImageSource(s)} style={styles.thumb} />
              <Text style={[styles.serviceNom, { color: colors.text }]}>{s.nom}</Text>
            </View>
            {sous.length > 0 ? (
              sous.map((ss) => {
                const k = tarifKey(s.id, ss.id);
                return (
                  <Ligne
                    key={k}
                    label={ss.nom}
                    conseil={ss.montant}
                    tarif={tarifs[k]}
                    onToggle={() => toggle(s.id, ss.id, ss.montant)}
                    onChange={change(k)}
                    colors={colors}
                    t={t}
                  />
                );
              })
            ) : (
              <Ligne
                label={t("onboarding.tarifs.toutLeService")}
                conseil={s.prixFixe}
                tarif={tarifs[tarifKey(s.id, null)]}
                onToggle={() => toggle(s.id, null, s.prixFixe)}
                onChange={change(tarifKey(s.id, null))}
                colors={colors}
                t={t}
              />
            )}
          </View>
        );
      })}
      <View style={[styles.tip, { backgroundColor: colors.surfaceAlt }]}>
        <Ionicons name="bulb-outline" size={18} color={colors.gold} />
        <Text style={[styles.tipText, { color: colors.textSecondary }]}>{t("onboarding.tarifs.astuce")}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  serviceHead: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
  thumb: { width: 36, height: 36, borderRadius: 10, marginRight: 10 },
  serviceNom: { fontSize: 18, fontWeight: "800" },
  ligne: { borderWidth: 1.5, borderRadius: 16, padding: 12, marginBottom: 8 },
  ligneHead: { flexDirection: "row", alignItems: "center" },
  box: { width: 22, height: 22, borderRadius: 7, borderWidth: 2, alignItems: "center", justifyContent: "center", marginRight: 12 },
  ligneNom: { fontSize: 15, fontWeight: "700" },
  conseil: { fontSize: 12, marginTop: 2 },
  reglage: { marginTop: 12 },
  types: { flexDirection: "row", flexWrap: "wrap" },
  prixRow: { flexDirection: "row", alignItems: "center", borderRadius: 12, paddingHorizontal: 14, marginTop: 4 },
  prixInput: { flex: 1, fontSize: 22, fontWeight: "800", paddingVertical: 10 },
  devise: { fontWeight: "800", fontSize: 14 },
  devisInfo: { fontSize: 13, marginTop: 4 },
  tip: { flexDirection: "row", padding: 12, borderRadius: 14, alignItems: "flex-start" },
  tipText: { flex: 1, marginLeft: 8, fontSize: 13, lineHeight: 18 },
});
