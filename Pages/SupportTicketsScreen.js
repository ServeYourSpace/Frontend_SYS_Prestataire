import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useTranslation } from "react-i18next";
import useAppTheme from "../Features/theme/Useapptheme";
import { FormHeader, formStyles } from "../Components/ProfileFormKit";
import StatutBadge from "../Components/support/StatutBadge";
import { listerTickets, messageErreur } from "../utils/support";

// Support ServeYourSpace : la liste de mes demandes et leur statut.
const SupportTicketsScreen = () => {
  const { t, i18n } = useTranslation();
  const navigation = useNavigation();
  const { colors } = useAppTheme();
  const [tickets, setTickets] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [erreur, setErreur] = useState("");

  const charger = useCallback(async () => {
    try {
      setTickets(await listerTickets());
      setErreur("");
    } catch (e) {
      setErreur(messageErreur(e, t("support.errorLoad")));
      setTickets((x) => x || []);
    }
  }, [t]);

  useFocusEffect(
    useCallback(() => {
      charger();
    }, [charger]),
  );

  const rafraichir = async () => {
    setRefreshing(true);
    await charger();
    setRefreshing(false);
  };

  const date = (d) =>
    d
      ? new Date(d).toLocaleDateString(i18n.language, {
          day: "numeric",
          month: "short",
        })
      : "";

  const renderItem = ({ item }) => (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={() => navigation.navigate("SupportTicket", { ticketId: item.id })}
      style={[
        styles.item,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
    >
      <View style={styles.itemTop}>
        <Text style={[styles.meta, { color: colors.textSecondary }]}>
          #{item.id} · {t(`support.categories.${item.categorie}`)} · {date(item.dateMaj)}
        </Text>
        <StatutBadge statut={item.statut} />
      </View>
      <View style={styles.itemRow}>
        {item.nonLuUtilisateur && <View style={styles.dot} />}
        <Text
          style={[
            styles.sujet,
            { color: colors.text },
            item.nonLuUtilisateur && { fontWeight: "800" },
          ]}
          numberOfLines={2}
        >
          {item.sujet}
        </Text>
      </View>
      {item.nonLuUtilisateur && (
        <Text style={[styles.nouveau, { color: colors.purple }]}>
          {t("support.newReply")}
        </Text>
      )}
    </TouchableOpacity>
  );

  return (
    <View style={[formStyles.screen, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={colors.statusBar} />
      <FormHeader
        title={t("support.title")}
        onBack={() => navigation.goBack()}
        colors={colors}
      />

      {tickets === null ? (
        <ActivityIndicator color={colors.purple} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={tickets}
          keyExtractor={(x) => String(x.id)}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={rafraichir}
              tintColor={colors.purple}
              colors={[colors.purple]}
            />
          }
          ListHeaderComponent={
            <>
              <Text style={[formStyles.hint, { color: colors.textSecondary }]}>
                {t("support.subtitle")}
              </Text>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => navigation.navigate("SupportNewTicket")}
                style={[styles.nouveauBtn, { backgroundColor: colors.purple }]}
              >
                <Ionicons name="add-circle-outline" size={19} color="#fff" />
                <Text style={styles.nouveauBtnText}>{t("support.newTicket")}</Text>
              </TouchableOpacity>
              {erreur ? <Text style={styles.erreur}>{erreur}</Text> : null}
            </>
          }
          ListEmptyComponent={
            !erreur ? (
              <View style={styles.vide}>
                <Ionicons name="chatbubbles-outline" size={42} color={colors.textMuted} />
                <Text style={[styles.videTitre, { color: colors.text }]}>
                  {t("support.empty")}
                </Text>
                <Text style={[styles.videTexte, { color: colors.textSecondary }]}>
                  {t("support.emptySub")}
                </Text>
              </View>
            ) : null
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  list: { padding: 16, paddingBottom: 40 },
  item: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    marginBottom: 10,
  },
  itemTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginBottom: 6,
  },
  meta: { fontSize: 12, flexShrink: 1 },
  itemRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: "#E5484D" },
  sujet: { fontSize: 15, fontWeight: "600", flex: 1 },
  nouveau: { fontSize: 12.5, fontWeight: "700", marginTop: 6 },
  nouveauBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 14,
    paddingVertical: 13,
    marginBottom: 16,
  },
  nouveauBtnText: { color: "#fff", fontWeight: "800", fontSize: 15 },
  erreur: { color: "#D32F2F", marginBottom: 12 },
  vide: { alignItems: "center", paddingTop: 30, paddingHorizontal: 20 },
  videTitre: { fontSize: 16, fontWeight: "800", marginTop: 10 },
  videTexte: { fontSize: 13.5, textAlign: "center", marginTop: 6, lineHeight: 19 },
});

export default SupportTicketsScreen;
