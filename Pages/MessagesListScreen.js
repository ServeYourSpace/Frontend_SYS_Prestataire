import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  RefreshControl,
  ActivityIndicator,
  Image,
  Modal,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { fetchConversations } from "../Features/messagerie/messagerieSlice";
import { FooterNav } from "../Components";
import useAppTheme from "../Features/theme/Useapptheme";
import { getUserImageUri } from "../utils/userImage";
import { chatText } from "../utils/backendText";
import ChatPrestataireSide from "./ChatPrestateurSide";

// Mappe la langue i18n active vers un tag de locale utilisable par toLocaleTimeString/toLocaleDateString
const LOCALE_MAP = { fr: "fr-FR", en: "en-US", ar: "ar-MA" };

export default function MessagesListScreen() {
  const dispatch = useDispatch();
  const [refreshing, setRefreshing] = useState(false);
  const { t, i18n } = useTranslation();
  const { colors, isDark } = useAppTheme(); // 👈 le thème courant, se met à jour tout seul
  const dateLocale = LOCALE_MAP[i18n.language] || "fr-FR";

  const userId = useSelector((state) => state.user.userInfos?.idUtilisateur);

  // Conversation ouverte dans le modal qui monte du bas (par-dessus la liste).
  // Pas de rechargement de la liste à la fermeture.
  const [openConv, setOpenConv] = useState(null);
  const [closeSignal, setCloseSignal] = useState(0);

  const openChat = (conv) => setOpenConv(conv);
  const closeChat = () => setOpenConv(null); // appelé après l'animation de descente
  const { conversations, status } = useSelector((state) => state.messagerie);

  const loadConversations = useCallback(() => {
    if (!userId) return;
    dispatch(fetchConversations(userId));
  }, [dispatch, userId]);

  // Recharge à chaque retour sur l'écran (nouveau message, mission terminée…)
  useFocusEffect(
    useCallback(() => {
      loadConversations();
    }, [loadConversations]),
  );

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
    const name = item.otherUserName || t("messages.defaultClientName");
    const avatarUri = getUserImageUri(item.otherUserImage);
    return (
      <TouchableOpacity
        style={styles.row}
        activeOpacity={0.7}
        onPress={() =>
          openChat({
            conversationId: item.conversationId,
            otherUserName: name,
            otherUserImage: avatarUri,
            closed: item.closed,
          })
        }
      >
        <View style={styles.avatarWrap}>
          {avatarUri ? (
            <Image source={{ uri: avatarUri }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, { backgroundColor: colors.purple }]}>
              <Text style={styles.avatarText}>
                {name.charAt(0).toUpperCase() || "?"}
              </Text>
            </View>
          )}
          {item.otherUserOnline && !item.closed && (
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
              {name}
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
              {item.lastMessageType === "IMAGE"
                ? `📷 ${item.lastMessage || t("messages.photo")}`
                : chatText(t, item.lastMessageCode, item.lastMessage) ||
                  t("messages.noMessage")}
            </Text>
            {item.closed && (
              <View
                style={[styles.finishedPill, { borderColor: colors.border }]}
              >
                <Ionicons
                  name="checkmark-done"
                  size={12}
                  color={colors.textMuted}
                />
                <Text style={[styles.finishedText, { color: colors.textMuted }]}>
                  {t("messages.finished")}
                </Text>
              </View>
            )}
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

  // Spinner seulement au premier chargement : ensuite la liste reste affichée
  const isLoading =
    status === "loading" && !refreshing && !(conversations?.length > 0);
  const isEmpty = !isLoading && (!conversations || conversations.length === 0);

  return (
    <SafeAreaView
      edges={["top"]}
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
      {/* Modal natif : passe aussi au-dessus de la barre du bas */}
      <Modal
        visible={!!openConv}
        transparent
        animationType="none"
        statusBarTranslucent
        onRequestClose={() => setCloseSignal((n) => n + 1)}
      >
        {openConv && (
          <ChatPrestataireSide
            visible
            onClose={closeChat}
            closeOnBackdrop={false}
            closeSignal={closeSignal}
            conversationId={openConv.conversationId}
            senderId={userId}
            otherUserName={openConv.otherUserName}
            otherUserAvatar={openConv.otherUserImage || null}
            otherUserInitial={openConv.otherUserName?.charAt(0)?.toUpperCase() || "C"}
            readOnly={!!openConv.closed}
          />
        )}
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  header: {
    paddingHorizontal: 18,
    paddingVertical: 14,
    paddingTop: 14, // la zone caméra est déjà gérée par SafeAreaView (edges top)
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
  finishedPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  finishedText: { fontSize: 11, fontWeight: "600" },
  centerFill: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },
  emptyText: { fontSize: 14 },
});
