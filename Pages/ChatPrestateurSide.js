import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Platform,
  Image,
  Animated,
  TouchableWithoutFeedback,
  PanResponder,
  Dimensions,
  ActivityIndicator,
  Modal,
  Pressable,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as ImagePicker from "expo-image-picker";
import Toast from "react-native-toast-message";
import useKeyboardOverlap from "../utils/useKeyboardOverlap";
import { Ionicons } from "@expo/vector-icons";
import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";
import { withWsAuth } from "../utils/wsAuth";
import { url } from "../utils/axios";
import { useDispatch } from "react-redux";
import { fetchMessages } from "../Features/messagerie/messagerieSlice";
import { useTranslation } from "react-i18next";
import useAppTheme from "../Features/theme/Useapptheme";
import ChatSafetyMenu from "../Components/moderation/ChatSafetyMenu";
import { chatText } from "../utils/backendText";
import ChatPhotoBubble from "../Components/chat/ChatPhotoBubble";
import PhotoSourceMenu from "../Components/chat/PhotoSourceMenu";
import {
  PHOTO_MAX_OCTETS,
  envoyerPhotoChat,
  lireTokenChat,
  ajouterSansDoublon,
} from "../utils/chatPhotos";

// Prendre une photo avec l'appareil (sinon galerie seulement)
const PHOTO_CAMERA = true;

const LOCALE_MAP = { fr: "fr-FR", en: "en-US", ar: "ar-MA" };

const { height: SCREEN_HEIGHT } = Dimensions.get("window");
const MODAL_HEIGHT = SCREEN_HEIGHT * 0.78;

/**
 * Props:
 *  visible             bool
 *  onClose             () => void
 *  conversationId      number
 *  senderId            number   (id du prestataire connecté)
 *  otherUserName       string   (nom du client)
 *  otherUserAvatar     string | null
 *  otherUserInitial    string
 *  pendingMessage      string | null  (message auto à envoyer)
 *  onPendingMessageSent () => void
 *  onNewMessage        () => void     ← appelé à chaque message du CLIENT reçu
 *  readOnly            bool   (mission terminée : on lit l'historique sans écrire)
 *  closeOnBackdrop     bool   (toucher le fond ferme le chat ; false = seulement X ou glisser vers le bas)
 *  closeSignal         number (à incrémenter pour fermer avec l'animation, ex. bouton retour Android)
 */
export default function ChatPrestataireSide({
  visible,
  onClose,
  conversationId,
  senderId,
  otherUserName = "Client",
  otherUserAvatar = null,
  otherUserInitial = "C",
  pendingMessage = null,
  onPendingMessageSent,
  onNewMessage, // ← nouveau
  readOnly = false,
  closeOnBackdrop = true,
  closeSignal = 0,
}) {
  const { t, i18n } = useTranslation();
  const { colors, isDark } = useAppTheme();
  const insets = useSafeAreaInsets();
  const styles = useMemo(() => makeStyles(colors, isDark), [colors, isDark]);
  const dateLocale = LOCALE_MAP[i18n.language] || "fr-FR";
  const [messages, setMessages] = useState([]);
  // Passe à true si la mission se termine pendant que le chat est ouvert
  const [closed, setClosed] = useState(readOnly);
  useEffect(() => setClosed(readOnly), [readOnly, conversationId]);
  // Bloqué par l'un des deux (menu « ⋯ ») : plus de saisie
  const [blocked, setBlocked] = useState(false);
  useEffect(() => setBlocked(false), [conversationId]);
  const [text, setText] = useState("");
  const [connected, setConnected] = useState(false);
  // Photos : token pour les afficher, envoi en cours, photo ouverte en grand
  const [token, setToken] = useState(null);
  const [envoiPhoto, setEnvoiPhoto] = useState(false);
  const [zoom, setZoom] = useState(null);
  const [menuPhoto, setMenuPhoto] = useState(false);
  useEffect(() => {
    if (visible) lireTokenChat().then(setToken);
  }, [visible]);

  const clientWS = useRef(null);
  const flatListRef = useRef(null);
  const dispatch = useDispatch();

  const slideAnim = useRef(new Animated.Value(MODAL_HEIGHT)).current;
  // Le clavier ne doit pas cacher la zone de saisie : la feuille remonte
  // au-dessus du clavier et rétrécit si besoin pour garder l'en-tête visible.
  const sheetRef = useRef(null);
  const kbOverlap = useKeyboardOverlap(sheetRef);
  // Le haut de la feuille ne passe jamais sous la caméra / barre d'état
  const sheetHeight = Math.min(
    MODAL_HEIGHT,
    SCREEN_HEIGHT - kbOverlap - Math.max(40, insets.top + 12),
  );
  const overlayAnim = useRef(new Animated.Value(0)).current;

  // ── Ouvrir / fermer ───────────────────────────────────────────────────────
  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(slideAnim, {
          toValue: 0,
          tension: 60,
          friction: 12,
          useNativeDriver: true,
        }),
        Animated.timing(overlayAnim, {
          toValue: 1,
          duration: 280,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: MODAL_HEIGHT,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(overlayAnim, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  // ── Fermeture animée : le chat descend, le fond s'efface, puis onClose ────
  const closing = useRef(false);
  const animatedClose = () => {
    if (closing.current) return;
    closing.current = true;
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: MODAL_HEIGHT,
        duration: 230,
        useNativeDriver: true,
      }),
      Animated.timing(overlayAnim, {
        toValue: 0,
        duration: 230,
        useNativeDriver: true,
      }),
    ]).start(() => {
      closing.current = false;
      onClose?.();
    });
  };

  // Ne réagit qu'à un changement après l'ouverture (pas à la valeur de départ)
  const lastCloseSignal = useRef(closeSignal);
  useEffect(() => {
    if (closeSignal !== lastCloseSignal.current) {
      lastCloseSignal.current = closeSignal;
      if (visible) animatedClose();
    }
  }, [closeSignal]);

  // ── Glisser vers le bas (poignée + en-tête) pour fermer ──────────────────
  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) =>
        g.dy > 6 && Math.abs(g.dy) > Math.abs(g.dx),
      onPanResponderMove: (_, g) => {
        if (g.dy > 0) {
          slideAnim.setValue(g.dy);
          overlayAnim.setValue(Math.max(0, 1 - g.dy / MODAL_HEIGHT));
        }
      },
      onPanResponderRelease: (_, g) => {
        if (g.dy > 120 || g.vy > 0.8) {
          closeRef.current();
        } else {
          Animated.parallel([
            Animated.spring(slideAnim, {
              toValue: 0,
              tension: 80,
              friction: 12,
              useNativeDriver: true,
            }),
            Animated.timing(overlayAnim, {
              toValue: 1,
              duration: 150,
              useNativeDriver: true,
            }),
          ]).start();
        }
      },
    }),
  ).current;
  // le PanResponder est créé une fois : il appelle toujours la dernière version
  const closeRef = useRef(animatedClose);
  closeRef.current = animatedClose;

  // ── Charger l'historique ──────────────────────────────────────────────────
  useEffect(() => {
    if (!visible || !conversationId) return;
    dispatch(fetchMessages(conversationId))
      .unwrap()
      .then((res) => setMessages(res))
      .catch((err) => console.log("Erreur messages:", err));
  }, [visible, conversationId]);

  // ── WebSocket ─────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!visible || !conversationId) return;


    clientWS.current = new Client(withWsAuth({
      // Nouvelle socket à chaque (re)connexion : une SockJS fermée ne se rouvre pas.
      webSocketFactory: () => new SockJS(`${url}/ws-notifications`),
      reconnectDelay: 5000,
      onConnect: () => {
        setConnected(true);
        clientWS.current.subscribe(
          `/topic/messages/${conversationId}`,
          (msg) => {
            const body = JSON.parse(msg.body);
            setMessages((prev) => ajouterSansDoublon(prev, body));

            // ── Notifier le parent si c'est un message du CLIENT ──────────
            if (body.senderId !== senderId) {
              onNewMessage?.();
            }
          },
        );
        // Fin de mission : le backend ferme la conversation
        clientWS.current.subscribe(
          `/topic/messages/${conversationId}/closed`,
          () => setClosed(true),
        );
        // Blocage : le backend refuse les messages, on coupe la saisie
        clientWS.current.subscribe(
          `/topic/messages/${conversationId}/blocked`,
          () => setBlocked(true),
        );
      },
      onDisconnect: () => setConnected(false),
    }));

    clientWS.current.activate();
    return () => clientWS.current?.deactivate();
  }, [visible, conversationId]);

  // ── Message auto (changement de statut) ──────────────────────────────────
  useEffect(() => {
    if (pendingMessage && clientWS.current?.connected) {
      publishMessage(pendingMessage);
      onPendingMessageSent?.();
    }
  }, [pendingMessage]);

  // ── Scroll vers le bas ────────────────────────────────────────────────────
  const scrollToBottom = () => {
    if (flatListRef.current && messages.length > 0) {
      flatListRef.current.scrollToEnd({ animated: true });
    }
  };

  // ── Formatage heure ───────────────────────────────────────────────────────
  // Heure seule pour aujourd'hui, date + heure pour l'historique plus ancien
  const formatTime = (timestamp) => {
    if (!timestamp) return "";
    const date = new Date(timestamp);
    const time = date.toLocaleTimeString(dateLocale, {
      hour: "2-digit",
      minute: "2-digit",
    });
    if (date.toDateString() === new Date().toDateString()) return time;
    return `${date.toLocaleDateString(dateLocale, { day: "2-digit", month: "2-digit" })} ${time}`;
  };

  // ── Envoi ─────────────────────────────────────────────────────────────────
  const publishMessage = (content) => {
    if (closed || blocked) return;
    if (!clientWS.current?.connected) return;
    if (!conversationId || !senderId) return;
    clientWS.current.publish({
      destination: "/app/chat.send",
      body: JSON.stringify({ conversationId, senderId, content }),
    });
  };

  const sendMessage = () => {
    if (!text.trim()) return;
    publishMessage(text.trim());
    setText("");
  };

  // ── Photos ────────────────────────────────────────────────────────────────
  const envoyerPhoto = async (asset) => {
    if (asset.fileSize && asset.fileSize > PHOTO_MAX_OCTETS) {
      Toast.show({ type: "error", text1: t("messages.photoTooBig") });
      return;
    }
    setEnvoiPhoto(true);
    try {
      // Le texte en cours de saisie part comme légende de la photo
      const msg = await envoyerPhotoChat(conversationId, asset, text.trim() || undefined);
      setText("");
      if (msg) setMessages((prev) => ajouterSansDoublon(prev, msg));
    } catch (e) {
      const status = e?.response?.status;
      const serveur = e?.response?.data?.message;
      let texte = serveur || (e?.response ? t("messages.photoError") : e?.message || t("messages.photoError"));
      if (status === 409) {
        setClosed(true); // mission terminée entre-temps
        texte = t("messages.readOnly");
      } else if (status === 403 && !serveur) {
        setBlocked(true);
        texte = t("messages.blocked");
      }
      Toast.show({ type: "error", text1: texte });
    } finally {
      setEnvoiPhoto(false);
    }
  };

  const ouvrirGalerie = async () => {
    const r = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.6,
    });
    if (!r.canceled && r.assets?.length) envoyerPhoto(r.assets[0]);
  };

  const ouvrirCamera = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Toast.show({ type: "error", text1: t("messages.photoCameraDenied") });
      return;
    }
    const r = await ImagePicker.launchCameraAsync({ mediaTypes: ["images"], quality: 0.6 });
    if (!r.canceled && r.assets?.length) envoyerPhoto(r.assets[0]);
  };

  const choisirPhoto = () => {
    if (envoiPhoto || closed || blocked || !conversationId) return;
    setMenuPhoto((v) => !v);
  };

  // ── Render bulle ──────────────────────────────────────────────────────────
  const renderMessage = ({ item, index }) => {
    const isMe = item.senderId === senderId;
    const prevItem = messages[index - 1];
    const showAvatar = !isMe && (!prevItem || prevItem.senderId === senderId);

    return (
      <View style={[styles.msgRow, isMe ? styles.msgRight : styles.msgLeft]}>
        {!isMe && (
          <View style={styles.avatarSlot}>
            {showAvatar ? (
              otherUserAvatar ? (
                <Image
                  source={{ uri: otherUserAvatar }}
                  style={styles.msgAvatar}
                />
              ) : (
                <View
                  style={[
                    styles.msgAvatarFallback,
                    { backgroundColor: "#22C55E" },
                  ]}
                >
                  <Text style={styles.msgAvatarText}>{otherUserInitial}</Text>
                </View>
              )
            ) : (
              <View style={styles.avatarSpacer} />
            )}
          </View>
        )}

        <View style={[styles.bubbleWrap, isMe && { alignItems: "flex-end" }]}>
          {showAvatar && !isMe && (
            <Text style={styles.senderName}>{otherUserName}</Text>
          )}
          <View
            style={[
              styles.bubble,
              isMe ? styles.myBubble : styles.otherBubble,
              item.photoId != null && styles.photoBubble,
            ]}
          >
            {item.photoId != null && (
              <ChatPhotoBubble
                conversationId={conversationId}
                photoId={item.photoId}
                token={token}
                onZoom={setZoom}
                colors={colors}
              />
            )}
            {(item.photoId == null || !!item.content) && (
              <Text
                style={[
                  styles.bubbleText,
                  isMe && { color: "#fff" },
                  item.photoId != null && styles.photoCaption,
                ]}
              >
                {chatText(t, item.code, item.content)}
              </Text>
            )}
          </View>
          <View
            style={[styles.timeRow, isMe && { justifyContent: "flex-end" }]}
          >
            <Text style={styles.bubbleTime}>{formatTime(item.createdAt || item.timestamp)}</Text>
            {isMe && (
              <Ionicons
                name="checkmark-done"
                size={13}
                color={colors.purple}
                style={{ marginLeft: 3 }}
              />
            )}
          </View>
        </View>
      </View>
    );
  };

  if (!visible) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <TouchableWithoutFeedback
        onPress={closeOnBackdrop ? animatedClose : undefined}
      >
        <Animated.View style={[styles.overlay, { opacity: overlayAnim }]} />
      </TouchableWithoutFeedback>

      <Animated.View
        ref={sheetRef}
        style={[
          styles.modal,
          { bottom: kbOverlap, height: sheetHeight },
          { transform: [{ translateY: slideAnim }] },
        ]}
      >
        {/* Poignée + en-tête : glisser vers le bas pour fermer */}
        <View {...panResponder.panHandlers}>
        <View style={styles.handle} />

        {/* Header */}
        <View style={styles.chatHeader}>
          <View style={styles.chatHeaderLeft}>
            {otherUserAvatar ? (
              <Image
                source={{ uri: otherUserAvatar }}
                style={styles.headerAvatar}
              />
            ) : (
              <View
                style={[
                  styles.headerAvatarFallback,
                  { backgroundColor: "#22C55E" },
                ]}
              >
                <Text style={styles.headerAvatarText}>{otherUserInitial}</Text>
              </View>
            )}
            <View>
              <Text style={styles.headerName}>{otherUserName}</Text>
              <View style={styles.headerStatusRow}>
                <View
                  style={[
                    styles.statusDot,
                    { backgroundColor: connected && !closed ? "#22C55E" : colors.textMuted },
                  ]}
                />
                <Text style={styles.headerStatusText}>
                  {closed
                    ? t("messages.finished")
                    : connected
                      ? t("messages.online")
                      : t("messages.connecting")}
                </Text>
              </View>
            </View>
          </View>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
          {!!conversationId && (
            <ChatSafetyMenu
              conversationId={conversationId}
              categorie="PROBLEME_CLIENT"
              otherUserName={otherUserName}
              onBlockedChange={setBlocked}
            />
          )}
          <TouchableOpacity
            onPress={animatedClose}
            style={styles.closeBtn}
            activeOpacity={0.7}
          >
            <Ionicons name="close" size={20} color={colors.purple} />
          </TouchableOpacity>
          </View>
        </View>
        </View>

        <View style={styles.divider} />

        <Image
          source={require("../assets/images/sg.png")}
          style={styles.bgLogo}
          resizeMode="contain"
        />

        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(_, i) => i.toString()}
          renderItem={renderMessage}
          contentContainerStyle={styles.chatList}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={scrollToBottom}
        />

        {closed || blocked ? (
          <View style={styles.closedBanner}>
            <Ionicons name={blocked ? "ban" : "lock-closed"} size={14} color={colors.purple} />
            <Text style={styles.closedText}>
              {blocked ? t("messages.blocked") : t("messages.readOnly")}
            </Text>
          </View>
        ) : (
        <View>
          <View style={styles.inputRow}>
            <TouchableOpacity
              style={styles.attachBtn}
              onPress={choisirPhoto}
              disabled={envoiPhoto}
              accessibilityLabel={t("messages.photoTitle")}
            >
              {envoiPhoto ? (
                <ActivityIndicator size="small" color={colors.purple} />
              ) : (
                <Ionicons name="camera-outline" size={21} color={colors.purpleLight} />
              )}
            </TouchableOpacity>
            <TextInput
              value={text}
              onChangeText={setText}
              placeholder={t("messages.placeholder")}
              placeholderTextColor={colors.textMuted}
              style={styles.input}
              onSubmitEditing={sendMessage}
              returnKeyType="send"
              multiline
            />
            <TouchableOpacity
              onPress={sendMessage}
              style={[styles.sendBtn, !text.trim() && styles.sendBtnOff]}
              activeOpacity={0.8}
              disabled={!text.trim()}
            >
              <Ionicons name="send" size={17} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>
        )}

        <PhotoSourceMenu
          visible={menuPhoto && !closed && !blocked}
          onClose={() => setMenuPhoto(false)}
          onCamera={PHOTO_CAMERA ? ouvrirCamera : null}
          onGallery={ouvrirGalerie}
          colors={colors}
          isDark={isDark}
          t={t}
        />
      </Animated.View>

      {/* Photo en grand : un appui la ferme */}
      <Modal visible={!!zoom} transparent animationType="fade" onRequestClose={() => setZoom(null)}>
        <Pressable style={styles.zoomBackdrop} onPress={() => setZoom(null)}>
          {zoom ? <Image source={zoom} style={styles.zoomImage} resizeMode="contain" /> : null}
          <View style={styles.zoomClose}>
            <Ionicons name="close" size={26} color="#fff" />
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const makeStyles = (colors, isDark) =>
  StyleSheet.create({
  closedBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: colors.surfaceAlt,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  closedText: { fontSize: 13, fontWeight: "600", color: colors.purple },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.6)",
  },
  modal: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: MODAL_HEIGHT,
    backgroundColor: colors.background,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: -6 },
    elevation: 24,
  },
  handle: {
    width: 44,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    alignSelf: "center",
    marginTop: 10,
    marginBottom: 4,
  },
  chatHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.surface,
  },
  chatHeaderLeft: { flexDirection: "row", alignItems: "center", gap: 11 },
  headerAvatar: { width: 44, height: 44, borderRadius: 22 },
  headerAvatarFallback: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  headerAvatarText: { color: "#fff", fontWeight: "800", fontSize: 17 },
  headerName: { fontSize: 15, fontWeight: "800", color: colors.text },
  headerStatusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 2,
  },
  statusDot: { width: 7, height: 7, borderRadius: 4 },
  headerStatusText: { fontSize: 11, color: colors.textSecondary },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.surfaceAlt,
    alignItems: "center",
    justifyContent: "center",
  },
  divider: { height: 1, backgroundColor: colors.surfaceAlt },
  bgLogo: {
    position: "absolute",
    width: "70%",
    height: "60%",
    opacity: 0.035,
    alignSelf: "center",
    top: "20%",
    zIndex: 0,
  },
  chatList: { padding: 14, paddingBottom: 6, flexGrow: 1 },
  msgRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    marginVertical: 2,
    gap: 6,
  },
  msgRight: { justifyContent: "flex-end" },
  msgLeft: { justifyContent: "flex-start" },
  avatarSlot: { width: 30 },
  msgAvatar: { width: 30, height: 30, borderRadius: 15 },
  msgAvatarFallback: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  msgAvatarText: { color: "#fff", fontSize: 11, fontWeight: "800" },
  avatarSpacer: { width: 30 },
  bubbleWrap: { maxWidth: "72%" },
  senderName: {
    fontSize: 11,
    color: colors.textSecondary,
    fontWeight: "600",
    marginBottom: 3,
    marginLeft: 4,
  },
  bubble: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 20 },
  myBubble: {
    backgroundColor: colors.purple,
    borderBottomRightRadius: 5,
    shadowColor: colors.purple,
    shadowOpacity: 0.22,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  otherBubble: {
    backgroundColor: colors.surface,
    borderBottomLeftRadius: 5,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2,
  },
  bubbleText: { fontSize: 14, color: colors.text, lineHeight: 20 },
  photoBubble: { padding: 4, overflow: "hidden" },
  photoCaption: { paddingHorizontal: 8, paddingTop: 6, paddingBottom: 4 },
  zoomBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.92)",
    alignItems: "center",
    justifyContent: "center",
  },
  zoomImage: { width: "100%", height: "80%" },
  zoomClose: { position: "absolute", top: 50, right: 20 },
  timeRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 2,
    marginTop: 3,
  },
  bubbleTime: { fontSize: 10, color: colors.textMuted },
  inputRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    padding: 12,
    paddingBottom: Platform.OS === "ios" ? 28 : 14,
    backgroundColor: colors.surface,
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: colors.surfaceAlt,
  },
  attachBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: "center",
    alignItems: "center",
  },
  input: {
    flex: 1,
    backgroundColor: colors.surfaceAlt,
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
    maxHeight: 100,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.purple,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: colors.purple,
    shadowOpacity: 0.35,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 5,
  },
  sendBtnOff: { opacity: 0.45 },
});
