import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  RefreshControl,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { fetchConversations } from "../Features/messagerie/messagerieSlice";
import { FooterNav } from "../Components";
import useAppTheme from "../Features/theme/Useapptheme";

// Mappe la langue i18n active vers un tag de locale utilisable par toLocaleTimeString/toLocaleDateString
const LOCALE_MAP = { fr: "fr-FR", en: "en-US", ar: "ar-MA" };

export default function MessagesListScreen() {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const [refreshing, setRefreshing] = useState(false);
  const { t, i18n } = useTranslation();
  const { colors, isDark } = useAppTheme(); // 👈 le thème courant, se met à jour tout seul
  const dateLocale = LOCALE_MAP[i18n.language] || "fr-FR";

  const userId = useSelector((state) => state.user.userInfos?.idUtilisateur);
  // Adapte ces noms de clés à la shape réelle de ton slice messagerie.
  const { conversations, status } = useSelector((state) => state.messagerie);

  const loadConversations = useCallback(() => {
    if (!userId) return;
    dispatch(fetchConversations(userId));
  }, [dispatch, userId]);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  const onRefresh = async () => {
    setRefreshing(true);
    await dispatch(fetchConversations(userId));
    setRefreshing(false);
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return "";
    const date = new Date(timestamp);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();
    if (isToday) {
      return date.toLocaleTimeString(dateLocale, {
        hour: "2-digit",
        minute: "2-digit",
      });
    }
    return date.toLocaleDateString(dateLocale, {
      day: "2-digit",
      month: "2-digit",
    });
  };

  const renderItem = ({ item }) => {
    const hasUnread = item.unreadCount > 0;
    return (
      <TouchableOpacity
        style={styles.row}
        activeOpacity={0.7}
        onPress={() =>
          navigation.navigate("Messages", {
            conversationId: item.conversationId,
            prestataireNom: item.prestataireNom,
          })
        }
      >
        <View style={styles.avatarWrap}>
          <View style={[styles.avatar, { backgroundColor: colors.purple }]}>
            <Text style={styles.avatarText}>
              {item.prestataireNom?.charAt(0)?.toUpperCase() || "?"}
            </Text>
          </View>
          {item.online && (
            <View style={[styles.onlineDot, { borderColor: colors.surface }]} />
          )}
        </View>

        <View style={styles.rowContent}>
          <View style={styles.rowTop}>
            <Text
              style={[
                styles.name,
                { color: colors.textSecondary },
                hasUnread && { fontWeight: "700", color: colors.text },
              ]}
              numberOfLines={1}
            >
              {item.prestataireNom || t("messages.defaultProviderName")}
            </Text>
            <Text
              style={[
                styles.time,
                { color: colors.purpleLight },
                hasUnread && { color: colors.purple, fontWeight: "600" },
              ]}
            >
              {formatTime(item.lastMessageDate)}
            </Text>
          </View>

          <View style={styles.rowBottom}>
            <Text
              style={[
                styles.preview,
                { color: colors.textMuted },
                hasUnread && { color: colors.textSecondary, fontWeight: "500" },
              ]}
              numberOfLines={1}
            >
              {item.lastMessage || t("messages.noMessage")}
            </Text>
            {hasUnread && (
              <View style={[styles.badge, { backgroundColor: colors.purple }]}>
                <Text style={styles.badgeText}>
                  {item.unreadCount > 9 ? "9+" : item.unreadCount}
                </Text>
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const isLoading = status === "loading" && !refreshing;
  const isEmpty = !isLoading && (!conversations || conversations.length === 0);

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <StatusBar barStyle={colors.statusBar} backgroundColor={colors.surface} />

      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          {t("messages.title")}
        </Text>
      </View>

      {isLoading ? (
        <View style={styles.centerFill}>
          <ActivityIndicator size="large" color={colors.purple} />
        </View>
      ) : isEmpty ? (
        <View style={styles.centerFill}>
          <Ionicons
            name="chatbubble-ellipses-outline"
            size={48}
            color={colors.purpleLight}
          />
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            {t("messages.emptyText")}
          </Text>
        </View>
      ) : (
        <FlatList
          data={conversations}
          keyExtractor={(item) => item.conversationId?.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.purple}
            />
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  header: {
    paddingHorizontal: 18,
    paddingVertical: 14,
    paddingTop: 30, // espace supplémentaire au-dessus du titre
    borderBottomWidth: 1,
  },
  headerTitle: { fontSize: 28, fontWeight: "900" },

  listContent: { paddingVertical: 6 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  avatarWrap: { position: "relative" },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: { color: "#fff", fontWeight: "700", fontSize: 19 },
  onlineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#22C55E",
    position: "absolute",
    bottom: 0,
    right: 0,
    borderWidth: 2,
  },
  rowContent: { flex: 1, gap: 4 },
  rowTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  name: { fontSize: 15, fontWeight: "500", flexShrink: 1 },
  time: { fontSize: 12 },
  rowBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  preview: { fontSize: 13, flex: 1, marginRight: 8 },
  badge: {
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    paddingHorizontal: 5,
    justifyContent: "center",
    alignItems: "center",
  },
  badgeText: { color: "#fff", fontSize: 11, fontWeight: "700" },
  centerFill: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },
  emptyText: { fontSize: 14 },
});
