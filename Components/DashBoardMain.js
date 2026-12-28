import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  View,
  Image,
  TouchableOpacity,
  Text,
  StyleSheet,
  BackHandler,
  Modal,
  StatusBar,
  Alert,
  Linking,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useSelector, useDispatch } from "react-redux";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { Client } from "@stomp/stompjs";
import { withWsAuth } from "../utils/wsAuth";
import { WS_URL } from "../utils/config";
import { useTranslation } from "react-i18next";
import "text-encoding";

import {
  fetchUser,
  logoutUser,
  saveObjectifJour,
  fetchSolde,
  setSolde,
} from "../Features/user/userSlice";
import { fetchDashboardStats } from "../Features/statistique/statistiqueSlice";
import { url } from "../utils/axios";

import {
  DashboardBodyPrestataireMain,
  LogoutModal,
  SideBar,
  LoadingScreen,
} from "../Components";
import DailyGoalModal from "../Components/DailyGoalModal";
import CongratulationsModal from "../Components/CongratulationsModal";
import SoldeBadge from "../Components/SoldeBadge";
import { SUPPORT_EMAIL } from "../utils/legal";
import useAppTheme from "../Features/theme/Useapptheme";
import ProfileCompletionCard from "./ProfileCompletionCard";
import { getUserImageUri } from "../utils/userImage";
import MissionEnCoursBanner from "./MissionEnCoursBanner";
import {
  TourTarget,
  useTour,
  tourDejaVu,
  marquerTourVu,
  cleTourPrestataire,
} from "./tour/GuidedTour";

const MIN_LOADING_DELAY = 1800;

const DashBoardMain = ({ onSeeMore }) => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const { colors, isDark } = useAppTheme(); // 👈 le thème courant, se met à jour tout seul

  const {
    userInfos,
    solde,
    loading: soldeLoading,
  } = useSelector((state) => state.user);
  const token = useSelector((state) => state.user.user?.accessToken);
  const { stats, loading } = useSelector((state) => state.statistique);

  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [sidebarVisible, setSidebarVisible] = useState(false);
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [showCongrats, setShowCongrats] = useState(false);
  const [congratsShown, setCongratsShown] = useState(false);

  const stompClient = useRef(null);

  const [minDelayDone, setMinDelayDone] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setMinDelayDone(true), MIN_LOADING_DELAY);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    dispatch(fetchUser());
    dispatch(fetchDashboardStats());
  }, [dispatch]);

  useEffect(() => {
    if (userInfos?.idUtilisateur) {
      dispatch(fetchSolde(userInfos.idUtilisateur));
    }
  }, [userInfos?.idUtilisateur, dispatch]);

  useFocusEffect(
    useCallback(() => {
      if (userInfos?.idUtilisateur) {
        dispatch(fetchSolde(userInfos.idUtilisateur));
      }
    }, [userInfos?.idUtilisateur, dispatch]),
  );

  useEffect(() => {
    if (!userInfos?.idUtilisateur || !token) return;

    const client = new Client(withWsAuth({
      brokerURL: `${WS_URL}/ws-notifications/websocket`,
      forceBinaryWSFrames: true,
      appendMissingNULLonIncoming: true,
      connectHeaders: { Authorization: `Bearer ${token}` },
      onConnect: () => {
        client.subscribe(
          `/topic/solde/${userInfos.idUtilisateur}`,
          (message) => {
            const nouveauSolde = JSON.parse(message.body);
            dispatch(setSolde(nouveauSolde));
          },
        );

        client.subscribe(
          `/topic/objectifJour/${userInfos.idUtilisateur}`,
          () => {
            dispatch(fetchDashboardStats());
          },
        );
      },
      onStompError: (frame) => {
        console.error("Erreur STOMP (solde):", frame);
      },
    }));

    client.activate();
    stompClient.current = client;

    return () => {
      stompClient.current?.deactivate();
    };
  }, [userInfos?.idUtilisateur, token, dispatch]);

  useEffect(() => {
    if (!stats) return;

    const objectif = userInfos?.objectifJour ?? 0;
    const current = stats.dailyCurrent ?? 0;
    const objectifAtteint = objectif > 0 && current >= objectif;

    if (objectifAtteint && !congratsShown) {
      setShowCongrats(true);
      setCongratsShown(true);
    }
  }, [stats, userInfos?.objectifJour]);

  const handleGoalConfirm = async (montant) => {
    setShowGoalModal(false);
    const result = await dispatch(saveObjectifJour(montant));
    if (result.meta.requestStatus === "fulfilled") {
      await Promise.all([
        dispatch(fetchUser()),
        dispatch(fetchDashboardStats()),
      ]);
    } else {
      console.error("Erreur sauvegarde objectif:", result.payload);
    }
  };

  const handleLogout = () => {
    setShowLogoutModal(false);
    dispatch(logoutUser());
    navigation.replace("Login");
  };

  const toggleSidebar = () => setSidebarVisible(!sidebarVisible);

  // 🎉 Visite guidée de la 1re arrivée sur le dashboard (après l'onboarding)
  const { startTour } = useTour();
  const userId = userInfos?.idUtilisateur;
  const prenom = userInfos?.prenom || "";
  useFocusEffect(
    useCallback(() => {
      if (!userId) return;
      let annule = false;
      const timer = setTimeout(async () => {
        const cle = cleTourPrestataire(userId);
        if (annule || (await tourDejaVu(cle, userInfos?.visiteGuideeVue))) return;
        marquerTourVu(cle);
        startTour({
          welcome: {
            title: t("tour.prestataire.welcomeTitle", { prenom }).replace(/\s{2,}/g, " "),
            text: t("tour.prestataire.welcomeText"),
            logo: isDark ? require("../assets/images/SYS_Logo_white.png") : require("../assets/images/SyS_Logo.png"),
          },
          steps: [
            { target: "solde", icon: "wallet-outline", title: t("tour.prestataire.soldeTitle"), text: t("tour.prestataire.soldeText") },
            { target: "objectif", icon: "trending-up-outline", title: t("tour.prestataire.objectifTitle"), text: t("tour.prestataire.objectifText") },
            { target: "missions", icon: "briefcase-outline", title: t("tour.prestataire.missionsTitle"), text: t("tour.prestataire.missionsText") },
            { target: "completion", icon: "person-add-outline", title: t("tour.prestataire.completionTitle"), text: t("tour.prestataire.completionText"), optional: true },
            { target: "tab_messages", icon: "chatbubble-ellipses-outline", title: t("tour.prestataire.messagesTitle"), text: t("tour.prestataire.messagesText") },
            { target: "tab_notifications", icon: "notifications-outline", title: t("tour.prestataire.notificationsTitle"), text: t("tour.prestataire.notificationsText") },
            { target: "tab_profile", icon: "person-outline", title: t("tour.prestataire.profilTitle"), text: t("tour.prestataire.profilText") },
            { target: "menu", icon: "menu", title: t("tour.prestataire.menuTitle"), text: t("tour.prestataire.menuText") },
          ],
        });
      }, 1200);
      return () => {
        annule = true;
        clearTimeout(timer);
      };
    }, [userId, prenom, startTour, t, colors.text, userInfos?.visiteGuideeVue]),
  );

  const getInitials = () => {
    if (userInfos?.nom && userInfos?.prenom)
      return userInfos.nom[0] + userInfos.prenom[0];
    return "U";
  };

  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        setShowLogoutModal(true);
        return true;
      };
      const subscription = BackHandler.addEventListener(
        "hardwareBackPress",
        onBackPress,
      );
      return () => subscription.remove();
    }, []),
  );

  // stats.weekData ne fournit qu'un label déjà en dur (ex. "Lun") et un
  // flag `today` par jour — pas de vraie date. On la reconstruit ici :
  // en supposant que les jours sont consécutifs et qu'un seul est "today",
  // on peut retrouver la date de chaque jour par décalage depuis aujourd'hui.
  // BarDiagramForWeekGoalsHistorique s'en sert (via item.date) pour afficher
  // le nom du jour dans la langue active au lieu du label figé du backend.
  const rawWeekData = stats?.weekData ?? [];
  const todayIndex = rawWeekData.findIndex((d) => d.today);
  const weekData = rawWeekData.map((d, index) => {
    const date = new Date();
    if (todayIndex !== -1) {
      date.setDate(date.getDate() - (todayIndex - index));
    }
    return {
      label: d.label, // fallback si jamais todayIndex === -1
      date: todayIndex !== -1 ? date : undefined,
      value: d.value,
      isToday: d.today,
    };
  });

  return (
    <SafeAreaView
      edges={["top"]}
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <StatusBar
        barStyle={colors.statusBar}
        backgroundColor={colors.background}
      />

      <LogoutModal
        visible={showLogoutModal}
        onConfirm={handleLogout}
        onCancel={() => setShowLogoutModal(false)}
      />

      <DailyGoalModal
        visible={showGoalModal}
        onConfirm={handleGoalConfirm}
        onClose={() => setShowGoalModal(false)}
        currentAchieved={stats?.dailyCurrent ?? 0}
      />

      <CongratulationsModal
        visible={showCongrats}
        amount={userInfos?.objectifJour}
        onNewGoal={() => {
          setShowCongrats(false);
          setCongratsShown(false);
          setShowGoalModal(true);
        }}
        onClose={() => setShowCongrats(false)}
      />

      {/* Sidebar en Modal natif : rendu dans une couche séparée,
          donc toujours au-dessus du footer global, sans jonglage de zIndex */}
      <Modal
        visible={sidebarVisible}
        transparent
        animationType="none"
        onRequestClose={() => setSidebarVisible(false)}
        statusBarTranslucent
      >
        <TouchableOpacity
          style={styles.sidebarOverlay}
          activeOpacity={1}
          onPress={() => setSidebarVisible(false)}
        >
          <SideBar onClose={() => setSidebarVisible(false)} />
        </TouchableOpacity>
      </Modal>

      <View style={styles.header}>
        <TourTarget id="menu">
          <TouchableOpacity onPress={toggleSidebar}>
            <Ionicons name="menu" size={30} color={colors.purple} />
          </TouchableOpacity>
        </TourTarget>
        <Image
          source={isDark ? require("../assets/images/SYS_Logo_white.png") : require("../assets/images/SyS_Logo.png")}
          style={styles.logo}
        />
        <View style={[styles.avatar, { backgroundColor: colors.purple }]}>
          {userInfos?.userImage ? (
            <Image
              source={{ uri: getUserImageUri(userInfos.userImage) }}
              style={styles.avatarImg}
            />
          ) : (
            <Text style={styles.avatarText}>{getInitials()}</Text>
          )}
        </View>
      </View>

      {/* Tout ce qui suit le header défile : avec un nom long ou un petit
          écran, les cartes du bas ne passent plus sous la barre d'onglets. */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
      {/* Mission acceptée en cours : on y revient d'ici */}
      <MissionEnCoursBanner trackingRoute="OrderTrackingPrestataire" />

      {/* Profil incomplet : raccourci vers l'onboarding */}
      <TourTarget id="completion">
        <ProfileCompletionCard />
      </TourTarget>

      <View style={styles.body}>
        <View style={styles.greeting}>
          <View style={styles.greetingTextWrap}>
            <Text
              style={[styles.greetingTitle, { color: colors.text }]}
              numberOfLines={2}
              adjustsFontSizeToFit
              minimumFontScale={0.75}
            >
              {t("dashboard.greetingName", { nom: userInfos?.nom })}
            </Text>
            <Text
              style={[styles.greetingSub, { color: colors.textSecondary }]}
              numberOfLines={2}
            >
              {t("dashboard.greetingSubtitle")}
            </Text>
          </View>

          <TourTarget id="solde" style={styles.soldeWrap}>
          <SoldeBadge
            montant={solde}
            loading={soldeLoading}
            onPress={() =>
              // Pas encore de paiement dans l'app (CashPlus à venir) :
              // on explique le solde et comment le recharger.
              Alert.alert(t("wallet.infoTitle"), t("wallet.infoText"), [
                { text: t("common.cancel"), style: "cancel" },
                {
                  text: t("wallet.contact"),
                  onPress: () =>
                    Linking.openURL(
                      `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(t("wallet.mailSubject"))}`,
                    ),
                },
              ])
            }
          />
          </TourTarget>
        </View>

        <DashboardBodyPrestataireMain
          userInfos={userInfos}
          dailyCurrent={stats?.dailyCurrent ?? 0}
          dailyTotal={userInfos?.objectifJour ?? 500}
          weekData={weekData}
          completedCount={stats?.completedCount ?? 0}
          inProgressCount={stats?.inProgressCount ?? 0}
          services={stats?.recentServices ?? []}
          onSeeMore={onSeeMore}
          getInitials={getInitials}
          loading={loading}
        />
      </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 15,
    paddingVertical: 6,
  },
  logo: { width: 60, height: 60, resizeMode: "contain" },
  scroll: { flex: 1 },
  // flexGrow : sur un grand écran le contenu remplit toujours la page
  // (les cartes du bas gardent leur hauteur), sinon ça défile.
  scrollContent: { flexGrow: 1 },
  body: { flex: 1 },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarImg: { width: "100%", height: "100%", borderRadius: 20 },
  avatarText: { color: "#fff", fontWeight: "bold" },
  greeting: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  greetingTextWrap: { flex: 1, marginRight: 10 },
  // La carte crédit ne mange plus toute la largeur : le nom garde de la place.
  soldeWrap: { maxWidth: "62%", flexShrink: 1 },
  greetingTitle: { fontSize: 20, fontWeight: "bold" },
  greetingSub: { fontSize: 12 },
  sidebarOverlay: {
    flexDirection: "row",
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(0,0,0,0.4)",
  },
});

export default DashBoardMain;
