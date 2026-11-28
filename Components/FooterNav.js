import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Easing,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, StackActions } from "@react-navigation/native";
import { useSelector, useDispatch } from "react-redux";
import { useTranslation } from "react-i18next";
import { addOneNotification } from "../Features/notifications/notificationSlice";
import { Client } from "@stomp/stompjs";
import { withWsAuth } from "../utils/wsAuth";
import { WS_URL } from "../utils/config";
import "text-encoding";
import NotificationToast from "./NotificationToast";
import { NavDirection } from "./navDirection";
import useAppTheme from "../Features/theme/Useapptheme";
import { TourTarget } from "./tour/GuidedTour";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

// On garde une clé de traduction (labelKey) plutôt qu'un libellé en dur,
// résolue avec t() au moment du rendu dans FooterTabButton.
const tabs = [
  {
    key: "home",
    labelKey: "footer.home",
    routeNames: ["Dashboard"],
    target: "Dashboard",
    iconActive: "home",
    iconInactive: "home-outline",
  },
  {
    key: "messages",
    labelKey: "footer.messages",
    routeNames: ["MessagesList"],
    target: "MessagesList",
    iconActive: "chatbubble-ellipses",
    iconInactive: "chatbubble-ellipses-outline",
  },
  {
    key: "notifications",
    labelKey: "footer.notifications",
    routeNames: ["Notifications"],
    target: "Notifications",
    iconActive: "notifications",
    iconInactive: "notifications-outline",
    showBadge: true,
  },
  {
    key: "profile",
    labelKey: "footer.profile",
    routeNames: ["profile"],
    target: "profile",
    iconActive: "person",
    iconInactive: "person-outline",
  },
];

const TAB_COUNT = tabs.length;
const TAB_WIDTH = SCREEN_WIDTH / TAB_COUNT;

// ── Un seul bouton d'onglet, avec ses propres animations locales ──────────
const FooterTabButton = ({ tab, active, unreadCount, onPress, colors }) => {
  const { t } = useTranslation();
  const scale = useRef(new Animated.Value(1)).current;
  const colorProgress = useRef(new Animated.Value(active ? 1 : 0)).current;
  const badgeScale = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(colorProgress, {
      toValue: active ? 1 : 0,
      duration: 220,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false, // interpolation de couleur, pas de driver natif possible
    }).start();
  }, [active]);

  useEffect(() => {
    if (tab.showBadge && unreadCount > 0) {
      Animated.spring(badgeScale, {
        toValue: 1,
        useNativeDriver: true,
        friction: 5,
        tension: 140,
      }).start();
    } else {
      badgeScale.setValue(0);
    }
  }, [unreadCount]);

  const handlePressIn = () => {
    Animated.spring(scale, {
      toValue: 0.86,
      useNativeDriver: true,
      speed: 30,
      bounciness: 8,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      speed: 22,
      bounciness: 10,
    }).start();
  };

  const iconOpacityActive = colorProgress; // 0 -> 1 quand actif
  const iconOpacityInactive = colorProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0],
  });
  // Animated.Text est un composant RN natif, donc contrairement à Ionicons
  // il gère très bien l'interpolation de couleur sans setNativeProps custom.
  const labelColor = colorProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [colors.textMuted, colors.purple],
  });

  return (
    // TourTarget : chaque onglet peut être mis en lumière par la visite guidée.
    <TourTarget id={`tab_${tab.key}`} style={styles.footerSlot}>
    <TouchableOpacity
      style={styles.footerBtn}
      activeOpacity={1}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      <Animated.View style={[styles.iconContainer, { transform: [{ scale }] }]}>
        {/* Icône "inactive" grise, disparaît en fondu */}
        <Animated.View
          style={[styles.iconLayer, { opacity: iconOpacityInactive }]}
        >
          <Ionicons
            name={tab.iconInactive}
            size={22}
            color={colors.textMuted}
          />
        </Animated.View>

        {/* Icône "active" mauve, apparaît en fondu par-dessus */}
        <Animated.View
          style={[styles.iconLayer, { opacity: iconOpacityActive }]}
        >
          <Ionicons name={tab.iconActive} size={22} color={colors.purple} />
        </Animated.View>

        {tab.showBadge && unreadCount > 0 && (
          <Animated.View
            style={[
              styles.badge,
              {
                borderColor: colors.surface,
                transform: [{ scale: badgeScale }],
              },
            ]}
          >
            <Text style={styles.badgeText}>
              {unreadCount > 9 ? "9+" : unreadCount}
            </Text>
          </Animated.View>
        )}
      </Animated.View>

      <Animated.Text
        style={[
          styles.footerText,
          { color: labelColor, fontWeight: active ? "700" : "500" },
        ]}
      >
        {t(tab.labelKey)}
      </Animated.Text>
    </TouchableOpacity>
    </TourTarget>
  );
};

// FooterNav est désormais rendu HORS de la Stack (dans App.js), donc il n'a
// plus accès à useRoute(). La route active lui est passée en prop, calculée
// par App.js via onStateChange du NavigationContainer.
const FooterNav = ({ currentRouteName }) => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const { colors } = useAppTheme(); // 👈 le thème courant, se met à jour tout seul
  const { userInfos } = useSelector((state) => state.user);
  const { unreadCount } = useSelector((state) => state.notifications);
  const token = useSelector((state) => state.user.user?.accessToken);
  const [toast, setToast] = useState(null);

  const stompClient = useRef(null);

  // ── Indicateur animé qui glisse sous l'onglet actif ──────────────────
  const indicatorX = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!userInfos?.idUtilisateur || !token) return;

    const client = new Client(withWsAuth({
      brokerURL: `${WS_URL}/ws-notifications/websocket`,
      forceBinaryWSFrames: true,
      appendMissingNULLonIncoming: true,
      connectHeaders: { Authorization: `Bearer ${token}` },
      onConnect: () => {
        client.subscribe(
          `/topic/notifications/${userInfos.idUtilisateur}`,
          (message) => {
            const newNotif = JSON.parse(message.body);
            dispatch(addOneNotification(newNotif));
            setToast(newNotif);
          },
        );
      },
    }));

    client.activate();
    stompClient.current = client;
    return () => stompClient.current?.deactivate();
  }, [userInfos?.idUtilisateur, token]);

  const isActive = (...screenNames) => screenNames.includes(currentRouteName);

  const activeIndex = tabs.findIndex((tab) => isActive(...tab.routeNames));

  // On retient le dernier index d'onglet connu, au cas où l'écran courant
  // n'est pas un onglet (ex: on est sur "Maps" et on revient sur un onglet).
  const lastTabIndexRef = useRef(activeIndex !== -1 ? activeIndex : 0);
  useEffect(() => {
    if (activeIndex !== -1) lastTabIndexRef.current = activeIndex;
  }, [activeIndex]);

  useEffect(() => {
    if (activeIndex === -1) return;
    Animated.spring(indicatorX, {
      toValue: activeIndex * TAB_WIDTH,
      useNativeDriver: true,
      speed: 16,
      bounciness: 6,
    }).start();
  }, [activeIndex]);

  const handleTabPress = (tab) => {
    const targetIndex = tabs.findIndex((t) => t.key === tab.key);
    const fromIndex = lastTabIndexRef.current;

    if (targetIndex === fromIndex) return;

    // Direction basée sur l'ordre VISUEL des onglets (Accueil=0 ... Profil=3),
    // pas sur l'historique push/pop de la Stack.
    NavDirection.current = targetIndex > fromIndex ? 1 : -1;

    // replace() au lieu de navigate() : évite le pop multi-niveaux
    // qui provoquait le clignotement (flash) de transition.
    navigation.dispatch(StackActions.replace(tab.target));
  };

  return (
    <View style={[styles.footerContainer, { backgroundColor: colors.surface }]}>
      {toast && (
        <NotificationToast notification={toast} onHide={() => setToast(null)} />
      )}

      <View
        style={[
          styles.footer,
          { backgroundColor: colors.surface, borderTopColor: colors.border },
        ]}
      >
        {/* ── Indicateur qui glisse en fond, sous l'onglet actif ─────── */}
        {activeIndex !== -1 && (
          <Animated.View
            style={[
              styles.indicator,
              {
                width: TAB_WIDTH,
                transform: [{ translateX: indicatorX }],
              },
            ]}
          >
            <View
              style={[styles.indicatorDot, { backgroundColor: colors.purple }]}
            />
          </Animated.View>
        )}

        {tabs.map((tab) => {
          const active = isActive(...tab.routeNames);
          return (
            <FooterTabButton
              key={tab.key}
              tab={tab}
              active={active}
              unreadCount={unreadCount}
              onPress={() => handleTabPress(tab)}
              colors={colors}
            />
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  footerContainer: {
    overflow: "visible",
    zIndex: 99,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingVertical: 10,
    borderTopWidth: 1,
    height: 65,
    position: "relative",
  },
  indicator: {
    position: "absolute",
    top: 0,
    left: 0,
    height: 3,
    alignItems: "center",
  },
  indicatorDot: {
    width: 28,
    height: 3,
    borderRadius: 2,
  },
  footerSlot: { flex: 1, alignSelf: "stretch", justifyContent: "center" },
  footerBtn: { alignItems: "center" },
  iconContainer: {
    position: "relative",
    width: 28,
    height: 28,
    justifyContent: "center",
    alignItems: "center",
  },
  iconLayer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
  },
  footerText: { fontSize: 12, marginTop: 2 },
  badge: {
    position: "absolute",
    top: -4,
    right: -4,
    backgroundColor: "#FF3B30",
    borderRadius: 9,
    width: 18,
    height: 18,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1.5,
  },
  badgeText: { color: "#fff", fontSize: 10, fontWeight: "bold" },
});

export default FooterNav;
