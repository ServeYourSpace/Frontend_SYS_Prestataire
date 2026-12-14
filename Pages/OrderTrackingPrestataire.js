import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  ScrollView,
  Animated,
  Alert,
  Platform,
  Modal,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useDispatch, useSelector } from "react-redux";
import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";
import { withWsAuth } from "../utils/wsAuth";
import customFetch, { url } from "../utils/axios";
import ChatPrestataireSide from "./ChatPrestateurSide";
import { updateConversationTracking } from "../Features/messagerie/messagerieSlice";
import { getUserFromStorage } from "../Features/user/userSlice";
import { useTranslation } from "react-i18next";
import Toast from "react-native-toast-message";
import useAppTheme from "../Features/theme/Useapptheme";
import { chatText } from "../utils/backendText";
import CancelMissionModal from "../Components/CancelMissionModal";

const PURPLE = "#7C3AED";
const PURPLE_LIGHT = "#EDE9FE";
const PURPLE_BG = "#F5F3FF";
const BORDER = "#DDD6FE";

const STATUSES = [
  {
    key: "received",
    label: "Demande reçue",
    sublabel: "Vous avez accepté la mission",
    icon: "checkmark-circle",
    color: PURPLE,
    chatMessage: null,
  },
  {
    key: "on_the_way",
    label: "En route",
    sublabel: "Vous êtes en chemin vers le client",
    icon: "bicycle",
    color: "#F97316",
    chatMessage: "Je suis en route, j'arrive bientôt !",
  },
  {
    key: "arrived",
    label: "Arrivé sur place",
    sublabel: "Vous êtes arrivé chez le client",
    icon: "location",
    color: "#22C55E",
    chatMessage: "Je suis arrivé sur place !",
  },
  {
    key: "end_of_mission",
    label: "Mission terminée",
    sublabel: "La prestation est terminée avec succès",
    icon: "trophy",
    color: "#22c901",
    chatMessage: "La prestation est terminée. Merci pour votre confiance !",
  },
];

// ─────────────────────────────────────────────────────────────
// ✅ Ces 2 enums backend gèrent des choses DIFFÉRENTES :
//
// TrackingStatus (endpoint /tracking, utilisé ici pour les étapes
// de la mission EN COURS, une fois la proposition acceptée) :
//   RECEIVED, ON_THE_WAY, ARRIVED, END_OF_MISSION
//
// PropositionStatus (cycle de vie de l'OFFRE elle-même, géré
// ailleurs — pas par ce endpoint) :
//   EN_ATTENTE, ACCEPTEE, EN_ROUTE, ARRIVEE_SUR_PLACE, REFUSEE,
//   NEGOTIATION, TERMINEE
// ─────────────────────────────────────────────────────────────
// Libellés traduits (i18n missionTracking.status.<key>.*). Le texte FR
// de chatMessage reste celui envoyé au client (traduit côté app via code).
function useStatuses(t) {
  return useMemo(
    () =>
      STATUSES.map((s) => ({
        ...s,
        label: t(`missionTracking.status.${s.key}.label`, { defaultValue: s.label }),
        sublabel: t(`missionTracking.status.${s.key}.sub`, { defaultValue: s.sublabel }),
        hint: s.chatMessage
          ? t(`missionTracking.status.${s.key}.auto`, { defaultValue: s.chatMessage })
          : null,
      })),
    [t],
  );
}

const STATUS_BACKEND_MAP = {
  received: "RECEIVED",
  on_the_way: "ON_THE_WAY",
  arrived: "ARRIVED",
  end_of_mission: "END_OF_MISSION",
};

// Statut PropositionStatus renvoyé/attendu quand la proposition
// repasse en attente (annulation client OU abandon prestataire).
// ⚠️ Ceci concerne la Proposition, PAS le TrackingStatus.
const STATUS_CANCELLED_BACKEND = "EN_ATTENTE";

// =============================================================================
// MODAL CONFIRMATION STATUT
// =============================================================================
function ConfirmModal({ visible, onClose, onConfirm, status, loading }) {
  const { t } = useTranslation();
  const { colors: c, isDark } = useAppTheme();
  const modalStyles = useMemo(() => makeModalStyles(c, isDark), [c, isDark]);
  const scaleAnim = useRef(new Animated.Value(0.85)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          damping: 15,
          stiffness: 200,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(scaleAnim, {
          toValue: 0.85,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  if (!status) return null;

  return (
    <Modal
      transparent
      visible={visible}
      animationType="none"
      onRequestClose={onClose}
    >
      <View style={modalStyles.overlay}>
        <Animated.View
          style={[
            modalStyles.card,
            { transform: [{ scale: scaleAnim }], opacity: opacityAnim },
          ]}
        >
          <View
            style={[
              modalStyles.iconWrap,
              { backgroundColor: status.color + "18" },
            ]}
          >
            <Ionicons name={status.icon} size={32} color={status.color} />
          </View>
          <Text style={modalStyles.title}>{t("missionTracking.confirmTitle")}</Text>
          <Text style={modalStyles.subtitle}>
            {t("missionTracking.confirmSubtitle")}{" "}
            <Text style={[modalStyles.statusLabel, { color: status.color }]}>
              "{status.label}"
            </Text>{" "}
            ?
          </Text>
          {status.chatMessage && (
            <View
              style={[
                modalStyles.messageBubble,
                { borderColor: status.color + "30" },
              ]}
            >
              <Ionicons
                name="chatbubble-ellipses"
                size={14}
                color={status.color}
              />
              <Text style={modalStyles.messageText}>
                {t("missionTracking.autoMessageInfo")}
              </Text>
              <Text
                style={[modalStyles.messageContent, { color: status.color }]}
              >
                "{status.hint}"
              </Text>
            </View>
          )}
          <View style={modalStyles.btnRow}>
            <TouchableOpacity
              style={modalStyles.cancelBtn}
              onPress={onClose}
              activeOpacity={0.7}
            >
              <Text style={modalStyles.cancelText}>{t("missionTracking.cancel")}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                modalStyles.confirmBtn,
                { backgroundColor: status.color, opacity: loading ? 0.7 : 1 },
              ]}
              onPress={onConfirm}
              activeOpacity={0.8}
              disabled={loading}
            >
              {loading ? (
                <Ionicons name="hourglass-outline" size={18} color="#fff" />
              ) : (
                <>
                  <Ionicons name="checkmark" size={18} color="#fff" />
                  <Text style={modalStyles.confirmText}>{t("missionTracking.confirm")}</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

// =============================================================================
// MODAL ANNULATION MISSION (client a annulé)
// =============================================================================
function CancelModal({ visible, onClose, onConfirm, motif }) {
  const { t } = useTranslation();
  const { colors: c, isDark } = useAppTheme();
  const modalStyles = useMemo(() => makeModalStyles(c, isDark), [c, isDark]);
  const scaleAnim = useRef(new Animated.Value(0.85)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          damping: 15,
          stiffness: 200,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(scaleAnim, {
          toValue: 0.85,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  return (
    <Modal
      transparent
      visible={visible}
      animationType="none"
      onRequestClose={onClose}
    >
      <View style={modalStyles.overlay}>
        <Animated.View
          style={[
            modalStyles.card,
            { transform: [{ scale: scaleAnim }], opacity: opacityAnim },
          ]}
        >
          <View
            style={[
              modalStyles.iconWrap,
              { backgroundColor: "rgba(239,68,68,0.12)" },
            ]}
          >
            <Ionicons name="close-circle" size={32} color="#EF4444" />
          </View>
          <Text style={modalStyles.title}>{t("missionTracking.cancelledTitle")}</Text>
          <Text style={modalStyles.subtitle}>
            {t("missionTracking.cancelledText")}
            {motif ? `\n\n${t("mission.reasonPrefix", { motif })}` : ""}
          </Text>
          <TouchableOpacity
            style={[
              modalStyles.confirmBtn,
              { backgroundColor: "#EF4444", alignSelf: "stretch", flex: 0 },
            ]}
            onPress={onConfirm}
            activeOpacity={0.8}
          >
            <Text style={modalStyles.confirmText}>
              {t("missionTracking.backToDashboard")}
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Modal>
  );
}

// =============================================================================
// MODAL QUITTER (backBtn pressé pendant une mission en cours)
// =============================================================================
function QuitModal({ visible, onClose, onAbandon }) {
  const { t } = useTranslation();
  const { colors: c, isDark } = useAppTheme();
  const modalStyles = useMemo(() => makeModalStyles(c, isDark), [c, isDark]);
  const scaleAnim = useRef(new Animated.Value(0.85)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          damping: 15,
          stiffness: 200,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(scaleAnim, {
          toValue: 0.85,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  return (
    <Modal
      transparent
      visible={visible}
      animationType="none"
      onRequestClose={onClose}
    >
      <View style={modalStyles.overlay}>
        <Animated.View
          style={[
            modalStyles.card,
            { transform: [{ scale: scaleAnim }], opacity: opacityAnim },
          ]}
        >
          {/* Icône */}
          <View
            style={[
              modalStyles.iconWrap,
              { backgroundColor: "rgba(239,68,68,0.10)" },
            ]}
          >
            <Ionicons name="warning" size={32} color="#EF4444" />
          </View>

          <Text style={modalStyles.title}>{t("missionTracking.quitTitle")}</Text>
          <Text style={modalStyles.subtitle}>
            {t("missionTracking.quitText1")}{" "}
            <Text style={{ fontWeight: "800", color: "#EF4444" }}>
              {t("missionTracking.quitCancelled")}
            </Text>{" "}
            {t("missionTracking.quitText2")}
            {"\n\n"}
            {t("missionTracking.irreversible")}
          </Text>

          {/* Bloc d'avertissement */}
          <View style={modalStyles.warningBox}>
            <Ionicons name="information-circle" size={16} color="#F97316" />
            <Text style={modalStyles.warningText}>
              {t("missionTracking.quitWarning")}
            </Text>
          </View>

          <View style={modalStyles.btnRow}>
            {/* Rester */}
            <TouchableOpacity
              style={modalStyles.stayBtn}
              onPress={onClose}
              activeOpacity={0.7}
            >
              <Ionicons name="arrow-back" size={16} color={c.purple} />
              <Text style={modalStyles.stayText}>{t("missionTracking.stay")}</Text>
            </TouchableOpacity>

            {/* Abandonner */}
            <TouchableOpacity
              style={[modalStyles.confirmBtn, { backgroundColor: "#EF4444" }]}
              onPress={onAbandon}
              activeOpacity={0.8}
            >
              <Ionicons name="exit-outline" size={16} color="#fff" />
              <Text style={modalStyles.confirmText}>{t("missionTracking.quit")}</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

// =============================================================================
// COMPOSANT PRINCIPAL
// =============================================================================
export default function OrderTrackingPrestataire({ route, navigation }) {
  const {
    propositionId,
    conversationId = 1,
    clientNom,
    clientAvatar = null,
    serviceNom,
    montant,
  } = route?.params || {};

  const { userInfos } = useSelector((s) => s.user);
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const { colors: c, isDark } = useAppTheme();
  const styles = useMemo(() => makeStyles(c, isDark), [c, isDark]);
  const statuses = useStatuses(t);
  const [unreadCount, setUnreadCount] = useState(0);
  const { loading: trackingLoading } = useSelector((s) => s.messagerie);

  const [currentStatus, setCurrentStatus] = useState("received");
  const [chatVisible, setChatVisible] = useState(false);
  const [pendingMessage, setPendingMessage] = useState(null);

  // ── Modals ─────────────────────────────────────────────────────────────────
  const [confirmModal, setConfirmModal] = useState({
    visible: false,
    statusKey: null,
  });
  const [cancelModal, setCancelModal] = useState(false);
  const [cancelMotif, setCancelMotif] = useState(null);
  const [cancelVisible, setCancelVisible] = useState(false);
  const [cancelLoading, setCancelLoading] = useState(false);

  const pulseAnim = useRef(new Animated.Value(1)).current;
  const cardSlide = useRef(new Animated.Value(24)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;
  const stepAnims = useRef(STATUSES.map(() => new Animated.Value(0))).current;
  const btnAnims = useRef(
    STATUSES.slice(1).map(() => new Animated.Value(0)),
  ).current;

  const currentIdx = statuses.findIndex((s) => s.key === currentStatus);
  const activeStatus = statuses[currentIdx];
  const nextStatuses = statuses.filter((_, i) => i > currentIdx);
  const clientInitial = clientNom?.[0]?.toUpperCase() || "C";
  const pendingStatus = statuses.find((s) => s.key === confirmModal.statusKey);
  const isMissionDone = currentStatus === "end_of_mission";

  const goDashboard = () =>
    navigation.reset({
      index: 0,
      routes: [{ name: "Dashboard" }],
    });

  // ── Bouton retour : on quitte l'écran, la mission continue ──────────────────
  // (bannière « Mission en cours » sur le tableau de bord pour revenir)
  const handleBack = goDashboard;

  // ── Pile propre : [Dashboard, Suivi] ───────────────────────────────────────
  // La page de négociation est retirée : le retour Android (bouton ou geste)
  // mène au tableau de bord, jamais à la négociation d'une mission finie.
  // On garde la route courante (même clé) pour ne pas recréer l'écran.
  useEffect(() => {
    const state = navigation.getState();
    const routes = state?.routes || [];
    const current = routes[state?.index ?? routes.length - 1];
    const clean = routes.length === 2 && routes[0].name === "Dashboard";
    if (!current || clean) return;
    navigation.reset({
      index: 1,
      routes: [{ name: "Dashboard" }, current],
    });
  }, [navigation]);

  // ── Annulation explicite, avec confirmation et motif ───────────────────────
  const confirmCancel = async (motif) => {
    setCancelLoading(true);
    try {
      await customFetch.post(
        `/api/v1/propositions/${propositionId}/annuler-mission`,
        { motif },
      );
      setCancelVisible(false);
      goDashboard();
    } catch (e) {
      console.log("Erreur annulation mission:", e.response?.data || e.message);
      Alert.alert(t("missionTracking.errorTitle"), t("mission.cancelError"));
    } finally {
      setCancelLoading(false);
    }
  };

  // ── Retour depuis le tableau de bord : on reprend à la bonne étape ─────────
  useEffect(() => {
    if (!propositionId) return;
    customFetch
      .get("/api/v1/propositions/mission-en-cours")
      .then(({ status, data }) => {
        if (status !== 200 || String(data?.propositionId) !== String(propositionId)) return;
        const etape = Object.keys(STATUS_BACKEND_MAP).find(
          (k) => STATUS_BACKEND_MAP[k] === data.etape,
        );
        if (etape) setCurrentStatus(etape);
      })
      .catch(() => {});
  }, [propositionId]);

  // ── Entrée animée ──────────────────────────────────────────────────────────
  useEffect(() => {
    Animated.parallel([
      Animated.timing(cardSlide, {
        toValue: 0,
        duration: 380,
        useNativeDriver: true,
      }),
      Animated.timing(cardOpacity, {
        toValue: 1,
        duration: 380,
        useNativeDriver: true,
      }),
    ]).start();
    STATUSES.slice(1).forEach((_, i) => {
      Animated.timing(btnAnims[i], {
        toValue: 1,
        duration: 340,
        delay: 180 + i * 90,
        useNativeDriver: true,
      }).start();
    });
  }, []);

  // ── Pulse ──────────────────────────────────────────────────────────────────
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.15,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 900,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [currentStatus]);

  // ── Anime steps ────────────────────────────────────────────────────────────
  useEffect(() => {
    STATUSES.forEach((_, i) => {
      Animated.timing(stepAnims[i], {
        toValue: i <= currentIdx ? 1 : 0,
        duration: 400,
        delay: i * 120,
        useNativeDriver: false,
      }).start();
    });
  }, [currentStatus]);

  // ── WebSocket ──────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!propositionId) return;
    const prestataireId = userInfos?.idUtilisateur;
    const wsClient = new Client(withWsAuth({
      webSocketFactory: () => new SockJS(`${url}/ws-notifications`),
      reconnectDelay: 5000,
      onConnect: () => {
        wsClient.subscribe(`/topic/proposition/${propositionId}`, (message) => {
          const data = JSON.parse(message.body);
          // Le client a annulé la mission (ANNULEE), ou ancienne annulation (EN_ATTENTE)
          if (data.statut === "ANNULEE" && data.annulePar === "CLIENT") {
            setChatVisible(false);
            setCancelMotif(data.motif || null);
            setCancelModal(true);
          } else if (data.statut === STATUS_CANCELLED_BACKEND) {
            setCancelModal(true);
          }
        });
        if (prestataireId) {
          wsClient.subscribe(
            `/topic/notifications/${prestataireId}`,
            (message) => {
              const data = JSON.parse(message.body);
              console.log("🔔 [Prestataire] notif reçue:", data);
            },
          );
        }
      },
      onDisconnect: () => console.log("🔌 [Prestataire] WS déconnecté"),
    }));
    wsClient.activate();
    return () => wsClient.deactivate();
  }, [propositionId, userInfos?.idUtilisateur]);

  // ── Messages reçus pendant que le chat est fermé ─────────────────────────
  // ChatPrestataireSide n'écoute la conversation que lorsqu'il est ouvert :
  // on compte ici les messages du client (badge) et on affiche un bandeau.
  useEffect(() => {
    if (chatVisible || !conversationId) return;
    const myId = userInfos?.idUtilisateur;
    const ws = new Client(withWsAuth({
      webSocketFactory: () => new SockJS(`${url}/ws-notifications`),
      reconnectDelay: 5000,
      onConnect: () => {
        ws.subscribe(`/topic/messages/${conversationId}`, (msg) => {
          let body;
          try {
            body = JSON.parse(msg.body);
          } catch {
            return;
          }
          if (!body || body.senderId === myId || body.senderType === "SYSTEM") return;
          setUnreadCount((n) => n + 1);
          Toast.show({
            type: "violet",
            position: "top",
            text1: clientNom || t("missionTracking.client"),
            text2: chatText(t, body.code, body.content),
            visibilityTime: 4000,
          });
        });
      },
    }));
    ws.activate();
    return () => ws.deactivate();
  }, [chatVisible, conversationId, userInfos?.idUtilisateur]);

  const openChat = () => {
    setUnreadCount(0);
    setChatVisible(true);
  };

  // ── Ouvrir modal confirmation statut ──────────────────────────────────────
  const handleStatusChange = (statusKey) => {
    const newIdx = STATUSES.findIndex((s) => s.key === statusKey);
    if (newIdx <= currentIdx || trackingLoading) return;
    setConfirmModal({ visible: true, statusKey });
  };

  // ── Confirmer changement statut ────────────────────────────────────────────
  const handleConfirm = async () => {
    const statusKey = confirmModal.statusKey;
    const status = statuses.find((s) => s.key === statusKey);
    const previousStatus = currentStatus;

    setCurrentStatus(statusKey);
    setConfirmModal({ visible: false, statusKey: null });

    const result = await dispatch(
      updateConversationTracking({
        conversationId,
        status: STATUS_BACKEND_MAP[statusKey],
        senderId: userInfos?.idUtilisateur,
        senderType: "PRESTATAIRE",
      }),
    );

    if (updateConversationTracking.rejected.match(result)) {
      setCurrentStatus(previousStatus);

      // ✅ result.payload peut être une string OU un objet d'erreur backend
      // (ex: { timestamp, status, error, message, path }) → on extrait
      // toujours une string pour éviter le crash natif d'Alert.alert
      const raw = result.payload;
      const errorMessage =
        typeof raw === "string"
          ? raw
          : raw?.message ||
            raw?.error ||
            t("missionTracking.updateError");

      console.log("Erreur updateConversationTracking:", raw);
      Alert.alert(t("missionTracking.errorTitle"), errorMessage);
      return;
    }

    // Fin de mission : le backend ferme la conversation et envoie lui-même le
    // message de fin, on n'ouvre donc pas le chat (il serait en lecture seule).
    if (status?.chatMessage && statusKey !== "end_of_mission") {
      setPendingMessage(status.chatMessage);
      setChatVisible(true);
    }
  };

  // ── UI ─────────────────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle={c.statusBar} backgroundColor={c.surface} />

      {/* ── Modals ── */}
      <ConfirmModal
        visible={confirmModal.visible}
        onClose={() => setConfirmModal({ visible: false, statusKey: null })}
        onConfirm={handleConfirm}
        status={pendingStatus}
        loading={trackingLoading}
      />
      <CancelModal
        visible={cancelModal}
        motif={cancelMotif}
        onClose={() => setCancelModal(false)}
        onConfirm={() => {
          setCancelModal(false);
          navigation.reset({
            index: 0,
            routes: [{ name: "Dashboard" }],
          });
        }}
      />
      <CancelMissionModal
        visible={cancelVisible}
        role="PRESTATAIRE"
        late={currentStatus === "on_the_way" || currentStatus === "arrived"}
        loading={cancelLoading}
        onClose={() => setCancelVisible(false)}
        onConfirm={confirmCancel}
      />

      {/* ── Header ── */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={handleBack}
          activeOpacity={0.7}
        >
          {isMissionDone ? (
            <Ionicons name="home-outline" size={20} color={c.purple} />
          ) : (
            <Ionicons name="arrow-back" size={20} color={c.purple} />
          )}
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>{t("missionTracking.headerTitle")}</Text>
          <Text style={styles.headerSub}>#{propositionId}</Text>
        </View>

        <View
          style={[
            styles.liveBadge,
            { backgroundColor: activeStatus.color + "18" },
          ]}
        >
          <Animated.View
            style={[
              styles.liveDot,
              {
                backgroundColor: activeStatus.color,
                transform: [{ scale: pulseAnim }],
              },
            ]}
          />
          <Text style={[styles.liveText, { color: activeStatus.color }]}>
            {activeStatus.label}
          </Text>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.body}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Carte service ── */}
        <Animated.View
          style={[
            styles.card,
            { opacity: cardOpacity, transform: [{ translateY: cardSlide }] },
          ]}
        >
          <View style={styles.serviceIconWrap}>
            <Ionicons name="construct" size={22} color={c.purple} />
          </View>
          <View style={styles.cardInfo}>
            <Text style={styles.cardLabel}>{t("missionTracking.serviceLabel")}</Text>
            <Text style={styles.cardValue}>{serviceNom || t("missionTracking.service")}</Text>
          </View>
          <View style={styles.priceBadge}>
            <Text style={styles.priceText}>{montant} MAD</Text>
          </View>
        </Animated.View>

        {/* ── Carte client ── */}
        <View style={styles.card}>
          <View style={styles.clientAvatar}>
            <Text style={styles.clientAvatarText}>{clientInitial}</Text>
          </View>
          <View style={styles.cardInfo}>
            <Text style={styles.cardLabel}>{t("missionTracking.clientLabel")}</Text>
            <Text style={styles.cardValue}>{clientNom || "—"}</Text>
          </View>
          <TouchableOpacity
            style={styles.chatIconBtn}
            onPress={openChat}
            activeOpacity={0.8}
          >
            <Ionicons name="chatbubble-ellipses" size={18} color={c.purple} />
            {unreadCount > 0 && (
              <View style={styles.unreadBadge}>
                <Text style={styles.unreadBadgeText}>
                  {unreadCount > 99 ? "99+" : unreadCount}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* ── Hero ── */}
        <View
          style={[styles.heroCard, { borderColor: activeStatus.color + "35" }]}
        >
          <Animated.View
            style={[styles.heroIcon, { backgroundColor: activeStatus.color }]}
          >
            <Ionicons name={activeStatus.icon} size={28} color="#fff" />
          </Animated.View>
          <View style={{ flex: 1 }}>
            <Text style={styles.heroLabel}>{t("missionTracking.currentStatus")}</Text>
            <Text style={[styles.heroValue, { color: activeStatus.color }]}>
              {activeStatus.label}
            </Text>
            <Text style={styles.heroSub}>{activeStatus.sublabel}</Text>
          </View>
        </View>

        {/* ── Timeline ── */}
        <View style={styles.timelineCard}>
          <Text style={styles.sectionTitle}>{t("missionTracking.progress")}</Text>
          {statuses.map((status, idx) => {
            const isActive = idx === currentIdx;
            const isDone = idx < currentIdx;
            const isPending = idx > currentIdx;
            return (
              <View key={status.key} style={styles.stepRow}>
                <View style={styles.stepLeft}>
                  {isActive ? (
                    <Animated.View
                      style={[
                        styles.stepCircle,
                        {
                          backgroundColor: status.color,
                          transform: [{ scale: pulseAnim }],
                        },
                        styles.stepShadow,
                      ]}
                    >
                      <Ionicons name={status.icon} size={16} color="#fff" />
                    </Animated.View>
                  ) : isDone ? (
                    <Animated.View
                      style={[
                        styles.stepCircle,
                        { backgroundColor: "#22C55E" },
                        {
                          opacity: stepAnims[idx],
                          transform: [
                            {
                              scale: stepAnims[idx].interpolate({
                                inputRange: [0, 1],
                                outputRange: [0.7, 1],
                              }),
                            },
                          ],
                        },
                      ]}
                    >
                      <Ionicons name="checkmark" size={15} color="#fff" />
                    </Animated.View>
                  ) : (
                    <View style={[styles.stepCircle, styles.stepCirclePending]}>
                      <Ionicons name={status.icon} size={14} color={c.textMuted} />
                    </View>
                  )}
                  {idx < STATUSES.length - 1 && (
                    <Animated.View
                      style={[
                        styles.connector,
                        {
                          backgroundColor: isDone
                            ? "#22C55E"
                            : isActive
                              ? c.purple
                              : c.border,
                        },
                      ]}
                    />
                  )}
                </View>
                <View style={styles.stepContent}>
                  <Text
                    style={[
                      styles.stepTitle,
                      isActive && { color: status.color, fontWeight: "800" },
                      isDone && { color: "#22C55E", fontWeight: "700" },
                      isPending && { color: c.textMuted },
                    ]}
                  >
                    {status.label}
                  </Text>
                  {(isActive || isDone) && (
                    <Text style={styles.stepSub}>{status.sublabel}</Text>
                  )}
                  {isActive && (
                    <View
                      style={[
                        styles.activeChip,
                        { backgroundColor: status.color + "18" },
                      ]}
                    >
                      <Text
                        style={[styles.activeChipText, { color: status.color }]}
                      >
                        {isMissionDone ? t("missionTracking.stepDone") : t("missionTracking.inProgress")}
                      </Text>
                    </View>
                  )}
                </View>
              </View>
            );
          })}
        </View>

        {/* ── Boutons statut ── */}
        {nextStatuses.length > 0 && (
          <View style={styles.actionsCard}>
            <Text style={styles.sectionTitle}>{t("missionTracking.updateStatus")}</Text>
            <Text style={styles.actionsSubtitle}>
              {t("missionTracking.realtimeInfo")}
            </Text>
            {nextStatuses.map((status, i) => {
              const animIdx = currentIdx + i;
              const anim = btnAnims[animIdx] ?? new Animated.Value(1);
              const labels = {
                on_the_way: t("missionTracking.btnOnTheWay"),
                arrived: t("missionTracking.btnArrived"),
                end_of_mission: t("missionTracking.btnEnd"),
              };
              return (
                <Animated.View
                  key={status.key}
                  style={{
                    opacity: anim,
                    transform: [
                      {
                        translateY: anim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [18, 0],
                        }),
                      },
                    ],
                  }}
                >
                  <TouchableOpacity
                    style={[
                      styles.actionBtn,
                      {
                        borderColor: status.color + "40",
                        backgroundColor: status.color + "0D",
                        opacity: trackingLoading ? 0.6 : 1,
                      },
                    ]}
                    onPress={() => handleStatusChange(status.key)}
                    activeOpacity={0.8}
                    disabled={trackingLoading}
                  >
                    <View
                      style={[
                        styles.actionBtnIcon,
                        { backgroundColor: status.color },
                      ]}
                    >
                      <Ionicons name={status.icon} size={20} color="#fff" />
                    </View>
                    <View style={styles.actionBtnText}>
                      <Text
                        style={[styles.actionBtnLabel, { color: status.color }]}
                      >
                        {labels[status.key] || status.label}
                      </Text>
                      {status.chatMessage && (
                        <Text style={styles.actionBtnHint}>
                          {t("missionTracking.autoMessage")} "{status.hint}"
                        </Text>
                      )}
                    </View>
                    <Ionicons
                      name={
                        trackingLoading
                          ? "hourglass-outline"
                          : "chevron-forward"
                      }
                      size={18}
                      color={status.color}
                    />
                  </TouchableOpacity>
                </Animated.View>
              );
            })}
          </View>
        )}

        {/* ── Bannière arrivé ── */}
        {currentStatus === "arrived" && (
          <View style={styles.arrivedBanner}>
            <Ionicons name="location" size={28} color="#22C55E" />
            <View style={{ flex: 1 }}>
              <Text style={[styles.bannerTitle, { color: "#22C55E" }]}>
                {t("missionTracking.arrivedTitle")}
              </Text>
              <Text style={styles.bannerSub}>
                {t("missionTracking.arrivedText")}
              </Text>
            </View>
          </View>
        )}

        {/* ── Bannière mission terminée ── */}
        {isMissionDone && (
          <View style={styles.doneBanner}>
            <Ionicons name="trophy" size={32} color="#22c901" />
            <View style={{ flex: 1 }}>
              <Text style={[styles.bannerTitle, { color: "#22c901" }]}>
                {t("missionTracking.doneTitle")}
              </Text>
              <Text style={[styles.bannerSub, { color: isDark ? "#86EFAC" : "#246d15" }]}>
                {t("missionTracking.doneText")}
              </Text>
            </View>
          </View>
        )}

        {/* ── Bouton retour dashboard si mission terminée ── */}
        {isMissionDone && (
          <TouchableOpacity
            style={styles.dashboardBtn}
            onPress={() =>
              navigation.reset({
                index: 0,
                routes: [{ name: "Dashboard" }],
              })
            }
            activeOpacity={0.85}
          >
            <Ionicons
              name="home"
              size={20}
              color="#fff"
              style={{ marginRight: 8 }}
            />
            <Text style={styles.dashboardBtnText}>
              {t("missionTracking.backToDashboard")}
            </Text>
          </TouchableOpacity>
        )}

        {/* ── Bouton chat ── */}
        <TouchableOpacity
          style={styles.chatBtn}
          onPress={openChat}
          activeOpacity={0.85}
        >
          <Ionicons
            name="chatbubbles"
            size={20}
            color="#fff"
            style={{ marginRight: 8 }}
          />
          <Text style={styles.chatBtnText}>
            {isMissionDone
              ? t("missionTracking.viewConversation")
              : t("missionTracking.contactClient")}
          </Text>
          {unreadCount > 0 && (
            <View style={styles.unreadBadgeOnBtn}>
              <Text style={styles.unreadBadgeText}>
                {unreadCount > 99 ? "99+" : unreadCount}
              </Text>
            </View>
          )}
        </TouchableOpacity>

        {/* ── Annuler la mission ── */}
        {!isMissionDone && (
          <TouchableOpacity
            style={styles.cancelMissionBtn}
            onPress={() => setCancelVisible(true)}
            activeOpacity={0.8}
          >
            <Ionicons name="close-circle-outline" size={18} color="#EF4444" />
            <Text style={styles.cancelMissionText}>{t("mission.cancelBtn")}</Text>
          </TouchableOpacity>
        )}
      </ScrollView>

      {/* ── Chat modal ── */}
      <ChatPrestataireSide
        visible={chatVisible}
        onClose={() => setChatVisible(false)}
        conversationId={conversationId}
        senderId={userInfos?.idUtilisateur ?? 2}
        otherUserName={clientNom}
        otherUserAvatar={clientAvatar}
        otherUserInitial={clientInitial}
        pendingMessage={pendingMessage}
        readOnly={isMissionDone}
        onPendingMessageSent={() => {
          setPendingMessage(null);
          setChatVisible(false);
        }}
      />
    </SafeAreaView>
  );
}

// =============================================================================
// STYLES MODAL
// =============================================================================
const makeModalStyles = (c, isDark) =>
  StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  card: {
    backgroundColor: c.surface,
    borderRadius: 24,
    padding: 28,
    width: "100%",
    alignItems: "center",
    gap: 12,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 12,
  },
  iconWrap: {
    width: 70,
    height: 70,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  title: {
    fontSize: 18,
    fontWeight: "800",
    color: c.text,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    color: c.textSecondary,
    textAlign: "center",
    lineHeight: 22,
  },
  statusLabel: { fontWeight: "700" },
  messageBubble: {
    width: "100%",
    backgroundColor: c.surfaceAlt,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    gap: 6,
    marginTop: 4,
  },
  messageText: { fontSize: 11, color: c.textSecondary, fontWeight: "600" },
  messageContent: { fontSize: 13, fontWeight: "700", fontStyle: "italic" },
  warningBox: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "rgba(249,115,22,0.08)",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "rgba(249,115,22,0.2)",
  },
  warningText: { flex: 1, fontSize: 12, color: isDark ? "#FDBA74" : "#92400E", lineHeight: 17 },
  btnRow: { flexDirection: "row", gap: 12, width: "100%", marginTop: 8 },
  cancelBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: c.surfaceAlt,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: c.border,
  },
  cancelText: { fontSize: 14, fontWeight: "700", color: c.textSecondary },
  stayBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: c.surfaceAlt,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: c.border,
    flexDirection: "row",
    gap: 6,
  },
  stayText: { fontSize: 14, fontWeight: "700", color: c.purple },
  confirmBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 6,
  },
  confirmText: { fontSize: 14, fontWeight: "700", color: "#fff" },
});

// =============================================================================
// STYLES PRINCIPAL
// =============================================================================
const PURPLE_BG_LOCAL = "#F5F3FF";

const makeStyles = (c, isDark) =>
  StyleSheet.create({
  safe: { flex: 1, backgroundColor: c.background },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingTop:
      Platform.OS === "android" ? (StatusBar.currentHeight ?? 0) + 12 : 12,
    backgroundColor: c.surface,
    borderBottomWidth: 1,
    borderBottomColor: c.border,
    gap: 12,
    shadowColor: PURPLE,
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: c.surfaceAlt,
    borderWidth: 1,
    borderColor: c.border,
    alignItems: "center",
    justifyContent: "center",
  },
  headerCenter: { flex: 1 },
  headerTitle: { fontSize: 16, fontWeight: "700", color: c.text },
  headerSub: { fontSize: 11, color: "#A78BFA", marginTop: 1 },
  liveBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  liveDot: { width: 7, height: 7, borderRadius: 4 },
  liveText: { fontSize: 10, fontWeight: "700" },

  cancelMissionBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(239,68,68,0.35)",
    backgroundColor: "rgba(239,68,68,0.06)",
  },
  cancelMissionText: { color: "#EF4444", fontWeight: "700", fontSize: 14 },

  // ── Bandeau avertissement ──
  warningBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "rgba(249,115,22,0.07)",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(249,115,22,0.15)",
  },
  warningBannerText: {
    flex: 1,
    fontSize: 11,
    color: isDark ? "#FDBA74" : "#92400E",
    fontWeight: "600",
  },
  warningBannerLink: {
    fontSize: 11,
    color: "#EF4444",
    fontWeight: "800",
    textDecorationLine: "underline",
  },

  scroll: { flex: 1 },
  body: { padding: 16, paddingBottom: 48, gap: 12 },
  card: {
    backgroundColor: c.surface,
    borderRadius: 18,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderColor: c.border,
    shadowColor: PURPLE,
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  serviceIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: c.surfaceAlt,
    alignItems: "center",
    justifyContent: "center",
  },
  cardInfo: { flex: 1 },
  cardLabel: {
    fontSize: 10,
    color: "#A78BFA",
    letterSpacing: 0.8,
    fontWeight: "700",
  },
  cardValue: {
    fontSize: 15,
    fontWeight: "700",
    color: c.text,
    marginTop: 2,
  },
  priceBadge: {
    backgroundColor: c.surfaceAlt,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: c.border,
  },
  priceText: { fontSize: 13, color: c.purple, fontWeight: "700" },
  clientAvatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: "#22C55E",
    alignItems: "center",
    justifyContent: "center",
  },
  clientAvatarText: { color: "#fff", fontWeight: "800", fontSize: 18 },
  unreadBadge: {
    position: "absolute",
    top: -6,
    right: -6,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#EF4444",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 5,
    borderWidth: 2,
    borderColor: c.surface,
  },
  unreadBadgeOnBtn: {
    marginLeft: 10,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#EF4444",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 5,
  },
  unreadBadgeText: { color: "#fff", fontSize: 11, fontWeight: "800", lineHeight: 14 },
  chatIconBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: c.surfaceAlt,
    borderWidth: 1,
    borderColor: c.border,
    alignItems: "center",
    justifyContent: "center",
  },
  heroCard: {
    backgroundColor: c.surface,
    borderRadius: 18,
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    borderWidth: 1.5,
    shadowColor: PURPLE,
    shadowOpacity: 0.07,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  heroIcon: {
    width: 58,
    height: 58,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 6,
  },
  heroLabel: { fontSize: 11, color: "#A78BFA", fontWeight: "600" },
  heroValue: { fontSize: 19, fontWeight: "800", marginTop: 2 },
  heroSub: { fontSize: 12, color: "#A78BFA", marginTop: 3 },
  timelineCard: {
    backgroundColor: c.surface,
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: c.border,
    shadowColor: PURPLE,
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: c.text,
    marginBottom: 18,
  },
  stepRow: { flexDirection: "row", gap: 14, minHeight: 66 },
  stepLeft: { alignItems: "center", width: 34 },
  stepCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  stepCirclePending: {
    backgroundColor: c.surfaceAlt,
    borderWidth: 1,
    borderColor: c.border,
  },
  stepShadow: {
    shadowOpacity: 0.32,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 6,
  },
  connector: {
    width: 2,
    flex: 1,
    marginTop: 4,
    borderRadius: 1,
    minHeight: 24,
  },
  stepContent: { flex: 1, paddingBottom: 14, paddingTop: 4 },
  stepTitle: { fontSize: 14, fontWeight: "600", color: c.text },
  stepSub: { fontSize: 12, color: "#A78BFA", marginTop: 3 },
  activeChip: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 20,
    marginTop: 6,
  },
  activeChipText: { fontSize: 11, fontWeight: "700" },
  actionsCard: {
    backgroundColor: c.surface,
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: c.border,
    shadowColor: PURPLE,
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
    gap: 12,
  },
  actionsSubtitle: { fontSize: 11, color: "#A78BFA", marginTop: -10 },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
  },
  actionBtnIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  actionBtnText: { flex: 1 },
  actionBtnLabel: { fontSize: 15, fontWeight: "700" },
  actionBtnHint: {
    fontSize: 10,
    color: "#A78BFA",
    marginTop: 3,
    fontStyle: "italic",
  },

  // ── Bannières ──
  arrivedBanner: {
    backgroundColor: "rgba(34,197,94,0.08)",
    borderRadius: 16,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderColor: "rgba(34,197,94,0.2)",
  },
  doneBanner: {
    backgroundColor: "rgba(105,249,22,0.08)",
    borderRadius: 16,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderColor: "#22c90148",
  },
  bannerTitle: { fontSize: 15, fontWeight: "800" },
  bannerSub: { fontSize: 12, color: c.textSecondary, marginTop: 2 },

  // ── Bouton dashboard ──
  dashboardBtn: {
    backgroundColor: "#22c901",
    borderRadius: 16,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#22c901",
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 8,
  },
  dashboardBtnText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 0.3,
  },

  // ── Bouton chat ──
  chatBtn: {
    backgroundColor: PURPLE,
    borderRadius: 16,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: PURPLE,
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 8,
  },
  chatBtnText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
});
