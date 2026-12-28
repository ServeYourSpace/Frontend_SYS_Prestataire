import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import useAppTheme from "../Features/theme/Useapptheme";
import { missionsCouvertes, useTauxCommission } from "../utils/commission";

/**
 * SoldeBadge
 * Petite carte qui affiche le solde du prestataire, style ServeYourSpace.
 *
 * Props:
 * - montant: number | null
 * - loading: bool
 * - onPress: () => void  (ex: navigation vers écran "Alimenter mon solde")
 */
export default function SoldeBadge({ montant, loading, onPress }) {
  const { t } = useTranslation();
  const { colors } = useAppTheme(); // 👈 le thème courant, se met à jour tout seul
  const devise = t("dashboardPrestataire.weekChart.currency");
  const displayValue = `${montant} ${devise}`;
  // Crédit commission (comme inDrive) : à 0 ou en négatif, plus de nouvelles demandes.
  const taux = useTauxCommission();
  const epuise = typeof montant === "number" && montant <= 0;
  const sousTexte = loading || typeof montant !== "number"
    ? null
    : epuise
      ? t("wallet.rechargeToReceive")
      : t("wallet.coversUpTo", { montant: missionsCouvertes(montant, taux), devise });

  return (
    <TouchableOpacity
      style={[
        styles.badge,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          shadowColor: colors.purple,
        },
      ]}
      activeOpacity={0.85}
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={[styles.iconCircle, { backgroundColor: colors.purple }]}>
        <Ionicons name="wallet" size={16} color="#fff" />
      </View>
      <View style={styles.textWrap}>
        <Text style={[styles.label, { color: colors.textSecondary }]}>
          {t("wallet.balance")}
        </Text>
        <Text style={[styles.value, { color: epuise ? colors.danger : colors.text }]}>
          {displayValue}
        </Text>
        {sousTexte && (
          <Text
            style={[styles.hint, { color: epuise ? colors.danger : colors.textSecondary }]}
          >
            {sousTexte}
          </Text>
        )}
      </View>
      {onPress && (
        <Ionicons
          name="add-circle"
          size={20}
          color={colors.purple}
          style={{ marginLeft: 6 }}
        />
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 15,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderWidth: 1,
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
    alignSelf: "flex-start",
    flexShrink: 1,
  },
  iconCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },
  textWrap: { flexShrink: 1 },
  label: {
    fontSize: 10,
    fontWeight: "600",
  },
  value: {
    fontSize: 14,
    fontWeight: "800",
  },
  hint: {
    fontSize: 9,
    fontWeight: "600",
  },
});
