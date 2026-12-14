import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSelector, useDispatch } from "react-redux";
import { useTranslation } from "react-i18next";
import { notifTitle, notifText } from "../utils/backendText";
import {
  fetchNotifications,
  markAsRead,
} from "../Features/notifications/notificationSlice";
import { Ionicons } from "@expo/vector-icons";
import { checkSolde } from "../Features/user/userSlice";
import CustomAlertModal from "../Components/CustomAlertModal"; // 👈 adapte le chemin si besoin
import useAppTheme from "../Features/theme/Useapptheme";

export default function NotificationScreen({ navigation }) {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const { colors, isDark } = useAppTheme(); // 👈 le thème courant, se met à jour tout seul
  const { userInfos } = useSelector((s) => s.user);
  const { list, unreadCount, loading } = useSelector((s) => s.notifications);

  const FILTERS = [
    { key: "all", label: t("notifications.filterAll") },
    { key: "unread", label: t("notifications.filterUnread") },
    { key: "read", label: t("notifications.filterRead") },
  ];

  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState("all");

  // 👇 état du modal d'alerte custom
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");

  const load = async () => {
    if (userInfos?.idUtilisateur)
      await dispatch(fetchNotifications(userInfos.idUtilisateur));
  };

  useEffect(() => {
    load();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const handlePress = async (item) => {
    if (!item.lue) {
      dispatch(markAsRead(item.id));
    }

    // Réponse du support : ouvre la conversation du ticket
    if (item.categorie === "SUPPORT" && item.params?.ticketId) {
      navigation.navigate("SupportTicket", { ticketId: item.params.ticketId });
      return;
    }

    const prix = item.proposition?.prixPropose;
    if (!item.proposition?.id || prix == null) {
      setAlertMessage(
        "Cette notification est ancienne : le prix de la proposition est introuvable.",
      );
      setAlertVisible(true);
      return;
    }

    const result = await dispatch(
      checkSolde({ idPrestateur: userInfos.idUtilisateur, prixMission: prix }),
    );

    if (checkSolde.fulfilled.match(result)) {
      navigation.navigate("NegotiationPage", {
        propositionId: item.proposition.id,
        notifId: item.id,
      });
    } else {
      const p = result.payload;
      setAlertMessage(
        (typeof p === "string" ? p : p?.message) ||
          t("notifications.insufficientBalanceFallback"),
      );
      setAlertVisible(true);
    }
  };

  const filtered = list.filter((n) => {
    if (n.expediteur?.idUtilisateur === userInfos?.idUtilisateur) return false;
    if (filter === "unread") return !n.lue;
    if (filter === "read") return n.lue;
    return true;
  });

  // ── Item ──────────────────────────────────────────────────────────────────
  const renderItem = ({ item }) => {
    const isUnread = !item.lue;
    const time = new Date(item.dateEnvoi).toLocaleTimeString("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
    });
    const date = new Date(item.dateEnvoi).toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "short",
    });

    return (
      <TouchableOpacity
        activeOpacity={0.82}
        style={[
          styles.card,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            shadowColor: colors.purple,
          },
          isUnread && {
            backgroundColor: colors.surfaceAlt,
            borderColor: colors.purpleLight,
          },
        ]}
        onPress={() => handlePress(item)}
      >
        {isUnread && (
          <View
            style={[styles.unreadAccent, { backgroundColor: colors.notifBg }]}
          />
        )}

        <View style={styles.cardInner}>
          <View
            style={[
              styles.iconBox,
              isUnread
                ? { backgroundColor: colors.notifBg, shadowColor: colors.purple }
                : {
                    backgroundColor: colors.surfaceAlt,
                    borderWidth: 1,
                    borderColor: colors.border,
                  },
            ]}
          >
            <Ionicons
              name={isUnread ? "flash" : "notifications-outline"}
              size={20}
              color={isUnread ? "#fff" : colors.textMuted}
            />
          </View>

          <View style={styles.cardContent}>
            <View style={styles.cardTopRow}>
              <Text
                style={[
                  styles.cardTitle,
                  { color: colors.textSecondary },
                  isUnread && { fontWeight: "800", color: colors.text },
                ]}
                numberOfLines={1}
              >
                {notifTitle(t, item)}
              </Text>
              <View
                style={[
                  styles.timeBadge,
                  { backgroundColor: colors.surfaceAlt },
                ]}
              >
                <Text
                  style={[styles.timeText, { color: colors.textSecondary }]}
                >
                  {time}
                </Text>
              </View>
            </View>
            <Text
              style={[styles.cardBody, { color: colors.textSecondary }]}
              numberOfLines={2}
            >
              {notifText(t, item)}
            </Text>

            <View style={styles.cardFooterRow}>
              <Text style={[styles.dateText, { color: colors.textMuted }]}>
                {date}
              </Text>
              <View style={styles.savoirRow}>
                <Text style={[styles.savoirText, { color: colors.purple }]}>
                  {t("notifications.seeDetails")}
                </Text>
                <Ionicons
                  name="chevron-forward"
                  size={13}
                  color={colors.purple}
                />
              </View>
            </View>
          </View>

          {isUnread && (
            <View
              style={[styles.unreadDot, { backgroundColor: colors.notifBg }]}
            />
          )}
        </View>
      </TouchableOpacity>
    );
  };

  // ── Empty state ───────────────────────────────────────────────────────────
  const EmptyState = () => (
    <View style={styles.empty}>
      <View style={[styles.emptyIcon, { backgroundColor: colors.surfaceAlt }]}>
        <Ionicons
          name="notifications-off-outline"
          size={40}
          color={colors.textMuted}
        />
      </View>
      <Text style={[styles.emptyTitle, { color: colors.text }]}>
        {t("notifications.noNotifTitle")}
      </Text>
      <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
        {t("notifications.noNotifText")}
      </Text>
    </View>
  );

  return (
    <SafeAreaView edges={["top"]} style={[styles.safe, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={colors.statusBar} backgroundColor={colors.surface} />

      {/* ── Header ── */}
      <View
        style={[
          styles.header,
          { backgroundColor: colors.surface, borderBottomColor: colors.border },
        ]}
      >
        <View>
          <Text style={[styles.headerTitle, { color: colors.text }]}>
            {t("notifications.title")}
          </Text>
          {unreadCount > 0 && (
            <Text style={[styles.headerSub, { color: colors.textSecondary }]}>
              {t("notifications.unreadCount", { count: unreadCount })}
            </Text>
          )}
        </View>
        {unreadCount > 0 && (
          <View
            style={[
              styles.unreadBadge,
              { backgroundColor: colors.notifBg, shadowColor: colors.purple },
            ]}
          >
            <Text style={styles.unreadBadgeText}>{unreadCount}</Text>
          </View>
        )}
      </View>

      {/* ── Filtres ── */}
      <View
        style={[
          styles.filterRow,
          { backgroundColor: colors.surface, borderBottomColor: colors.border },
        ]}
      >
        {FILTERS.map((f) => (
          <TouchableOpacity
            key={f.key}
            style={[
              styles.filterChip,
              {
                backgroundColor: colors.surfaceAlt,
                borderColor: colors.border,
              },
              filter === f.key && {
                backgroundColor: colors.notifBg,
                borderColor: colors.purple,
              },
            ]}
            onPress={() => setFilter(f.key)}
            activeOpacity={0.75}
          >
            <Text
              style={[
                styles.filterText,
                { color: colors.textSecondary },
                filter === f.key && { color: "#fff" },
              ]}
            >
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* ── Liste ── */}
      {loading && !refreshing ? (
        <View style={styles.loadWrap}>
          <ActivityIndicator size="large" color={colors.purple} />
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.listPadding}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={<EmptyState />}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[colors.purple]}
              tintColor={colors.purple}
            />
          }
        />
      )}

      {/* 👇 Modal d'alerte custom mauve/blanc */}
      <CustomAlertModal
        visible={alertVisible}
        type="warning"
        title={t("notifications.insufficientBalanceTitle")}
        message={alertMessage}
        confirmText={t("common.understood")}
        onConfirm={() => setAlertVisible(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  headerTitle: { fontSize: 28, fontWeight: "900" },
  headerSub: { fontSize: 12, marginTop: 2 },
  unreadBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    shadowOpacity: 0.4,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 6,
  },
  unreadBadgeText: { color: "#fff", fontSize: 13, fontWeight: "800" },

  filterRow: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterText: { fontSize: 12, fontWeight: "600" },

  listPadding: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 100 },

  card: {
    borderRadius: 18,
    marginBottom: 10,
    overflow: "hidden",
    borderWidth: 1,
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  unreadAccent: { height: 3, width: "100%" },
  cardInner: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 14,
    gap: 12,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  cardContent: { flex: 1, gap: 5 },
  cardTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: "600",
    flex: 1,
    marginRight: 8,
  },
  timeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    flexShrink: 0,
  },
  timeText: { fontSize: 10, fontWeight: "600" },
  cardBody: { fontSize: 13, lineHeight: 19 },
  cardFooterRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 4,
  },
  dateText: { fontSize: 11 },
  savoirRow: { flexDirection: "row", alignItems: "center", gap: 2 },
  savoirText: { fontSize: 12, fontWeight: "700" },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 4,
    flexShrink: 0,
  },

  loadWrap: { flex: 1, alignItems: "center", justifyContent: "center" },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 80,
    gap: 10,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  emptyTitle: { fontSize: 17, fontWeight: "800" },
  emptySub: {
    fontSize: 13,
    textAlign: "center",
    paddingHorizontal: 40,
  },
});
