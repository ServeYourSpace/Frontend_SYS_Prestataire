import React from "react";
import { Text, View, StyleSheet } from "react-native";
import { useTranslation } from "react-i18next";

const COULEURS = {
  OUVERT: { bg: "#E8F0FE", fg: "#1A56DB" },
  EN_COURS: { bg: "#EFE7FD", fg: "#5B17EB" },
  EN_ATTENTE_UTILISATEUR: { bg: "#FFF4E0", fg: "#B45309" },
  RESOLU: { bg: "#E6F6EC", fg: "#15803D" },
  REJETE: { bg: "#EEEEF1", fg: "#52525B" },
};

export default function StatutBadge({ statut }) {
  const { t } = useTranslation();
  const c = COULEURS[statut] || COULEURS.OUVERT;
  return (
    <View style={[styles.badge, { backgroundColor: c.bg }]}>
      <Text style={[styles.text, { color: c.fg }]}>
        {t(`support.statut.${statut}`, { defaultValue: statut })}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { borderRadius: 999, paddingHorizontal: 9, paddingVertical: 3 },
  text: { fontSize: 11.5, fontWeight: "700" },
});
