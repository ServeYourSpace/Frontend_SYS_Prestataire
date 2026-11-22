// Components/ServiceHistorique.js
import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useTranslation } from "react-i18next";
import useAppTheme from "../Features/theme/Useapptheme";

const getIcon = (serviceNom = "") => {
  const nom = serviceNom.toLowerCase();
  if (nom.includes("plomb") || nom.includes("robinet") || nom.includes("wc"))
    return "🔧";
  if (nom.includes("electr")) return "⚡";
  if (nom.includes("peinture")) return "🎨";
  if (nom.includes("menuis") || nom.includes("bois")) return "🪚";
  if (nom.includes("nettoy")) return "🧹";
  if (nom.includes("jardinage")) return "🌿";
  return "🛠️";
};

const formatDate = (dateCreation) => {
  if (!dateCreation) return "";
  const d = new Date(dateCreation);
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const hours = String(d.getHours()).padStart(2, "0");
  const mins = String(d.getMinutes()).padStart(2, "0");
  return `${day}/${month} ${hours}:${mins}`;
};

const ServiceHistorique = ({ services = [], onSeeMore }) => {
  const { t } = useTranslation();
  const { colors } = useAppTheme(); // 👈 le thème courant, se met à jour tout seul
  const displayed = services.slice(0, 3);

  return (
    <View style={[styles.card, { backgroundColor: colors.surface }]}>
      <Text style={[styles.title, { color: colors.text }]}>
        {t("serviceHistorique.title")}
      </Text>

      {displayed.length === 0 ? (
        <Text style={[styles.empty, { color: colors.textMuted }]}>
          {t("serviceHistorique.empty")}
        </Text>
      ) : (
        displayed.map((item, index) => (
          <View key={item.id ?? index} style={styles.row}>
            <View
              style={[styles.iconBox, { backgroundColor: colors.surfaceAlt }]}
            >
              <Text style={styles.iconText}>{getIcon(item.serviceNom)}</Text>
            </View>

            <View style={styles.info}>
              <Text
                style={[styles.label, { color: colors.text }]}
                numberOfLines={1}
              >
                {item.serviceNom || t("serviceHistorique.defaultServiceName")}
              </Text>
              <Text
                style={[styles.client, { color: colors.textSecondary }]}
                numberOfLines={1}
              >
                {item.clientPrenom} {item.clientNom}
              </Text>
            </View>

            <View style={styles.right}>
              <Text style={[styles.date, { color: colors.textMuted }]}>
                {formatDate(item.dateCreation)}
              </Text>
              <Text style={[styles.prix, { color: colors.purple }]}>
                {item.prixPropose} DH
              </Text>
            </View>
          </View>
        ))
      )}

      {onSeeMore && (
        <TouchableOpacity onPress={onSeeMore} activeOpacity={0.7}>
          <Text style={[styles.seeMore, { color: colors.purple }]}>
            {t("serviceHistorique.seeMore")}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 10,
    paddingHorizontal: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
    gap: 8,
    minHeight: 170,
  },
  title: {
    fontSize: 13,
    fontWeight: "700",
  },
  empty: {
    fontSize: 11,
    textAlign: "center",
    paddingVertical: 8,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  iconBox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  iconText: {
    fontSize: 13,
  },
  info: {
    flex: 1,
    gap: 1,
  },
  label: {
    fontSize: 11,
    fontWeight: "600",
  },
  client: {
    fontSize: 10,
  },
  right: {
    alignItems: "flex-end",
    gap: 2,
  },
  date: {
    fontSize: 9,
  },
  prix: {
    fontSize: 11,
    fontWeight: "700",
  },
  seeMore: {
    fontSize: 11,
    fontWeight: "700",
    marginTop: 2,
  },
});

export default ServiceHistorique;
