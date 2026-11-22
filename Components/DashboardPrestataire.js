import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  BackHandler,
  StatusBar,
} from "react-native";
import CardService from "./CardService";
import FormAddService from "./FormAddService";
import TableDisponibilitePrestataire from "./TableDisponibilitePrestataire";
import GreetingText from "./GreetingText";
import FooterNav from "./FooterNav";
import ButtonAddServicePrestataire from "./ButtonAddServicePrestataire";
import SoldeBadge from "./SoldeBadge"; // 👈 nouveau
import { addService } from "../Features/services/servicesSlice";
import { useDispatch, useSelector } from "react-redux";
import LogoutModal from "./LogoutModal";
import { logoutUser } from "../Features/user/userSlice";
import { fetchSolde } from "../Features/user/userSlice"; // 👈 nouveau
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { addOneNotification } from "../Features/notifications/notificationSlice";
import { Client } from "@stomp/stompjs";
import { withWsAuth } from "../utils/wsAuth";
import { WS_URL } from "../utils/config";
import "text-encoding";
import NotificationToast from "./NotificationToast";
import { url } from "../utils/axios";
import useAppTheme from "../Features/theme/Useapptheme";

const DashboardPrestataire = () => {
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const { colors, isDark } = useAppTheme(); // 👈 le thème courant, se met à jour tout seul
  const [showForm, setShowForm] = useState(false);
  const [showTable, setShowTable] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [toast, setToast] = useState(null);

  const {
    userInfos,
    solde,
    loading: soldeLoading,
  } = useSelector((state) => state.user);
  const token = useSelector((state) => state.user.user?.accessToken);
  const stompClient = useRef(null);
  //  useEffect(() => {
  //     if (!userInfos?.idUtilisateur || !token) {
  //       console.log("=== Dashboard: données utilisateur absentes, déconnexion automatique ===");
  //       dispatch(logoutUser());
  //       navigation.reset({
  //         index: 0,
  //         routes: [{ name: "Login" }],
  //       });
  //     }
  //   }, [userInfos, token]);
  // === Récupération du solde ===
  useEffect(() => {
    if (userInfos?.idUtilisateur) {
      dispatch(fetchSolde(userInfos.idUtilisateur));
    }
  }, [userInfos?.idUtilisateur, dispatch]);

  // Rafraîchit le solde à chaque retour sur l'écran (ex: après une mission payée)
  useFocusEffect(
    useCallback(() => {
      if (userInfos?.idUtilisateur) {
        dispatch(fetchSolde(userInfos.idUtilisateur));
      }
    }, [userInfos?.idUtilisateur, dispatch]),
  );

  // === WebSocket Notifications ===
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
      // onWebSocketClose: () => console.log("Socket fermé"),
    }));

    client.activate();
    stompClient.current = client;
    return () => stompClient.current?.deactivate();
  }, [userInfos?.idUtilisateur, token]);

  // console.log("🚀 DashboardPrestataire rendu, solde:", userInfos);
  // === Bloquer retour arrière ===
  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        setShowLogoutModal(true);
        return true;
      };
      const sub = BackHandler.addEventListener(
        "hardwareBackPress",
        onBackPress,
      );
      return () => sub.remove();
    }, []),
  );

  const handleLogout = () => {
    setShowLogoutModal(false);
    dispatch(logoutUser());
    navigation.reset({
      index: 0,
      routes: [{ name: "Login" }],
    });
  };

  const handleAddService = async ({ intitule, detail }) => {
    try {
      await dispatch(
        addService({
          nom: intitule,
          description: detail,
        }),
      ).unwrap();
    } catch (error) {
      console.log("Erreur ajout service:", error);
      throw error;
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar
        barStyle={colors.statusBar}
        backgroundColor={colors.background}
      />

      {toast && (
        <NotificationToast
          notification={toast}
          onHide={() => setToast(null)}
          colors={colors}
          isDark={isDark}
        />
      )}

      {/* Ces composants ne consomment pas useAppTheme() eux-mêmes : on leur
          passe colors/isDark explicitement, sinon ils gardent des couleurs
          fixes (souvent claires) même en dark mode. */}
      <LogoutModal
        visible={showLogoutModal}
        onConfirm={handleLogout}
        onCancel={() => setShowLogoutModal(false)}
        colors={colors}
        isDark={isDark}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.topRow}>
          <GreetingText colors={colors} isDark={isDark} />
          {/* <SoldeBadge
            montant={solde}
            loading={soldeLoading}
            onPress={() => navigation.navigate("Profile")} // 👈 adapte le nom de route si besoin
            colors={colors}
            isDark={isDark}
          /> */}
        </View>

        <CardService colors={colors} isDark={isDark} />
        <ButtonAddServicePrestataire
          onPress={() => setShowForm(true)}
          colors={colors}
          isDark={isDark}
        />
        {showTable && (
          <TableDisponibilitePrestataire colors={colors} isDark={isDark} />
        )}
      </ScrollView>

      <FormAddService
        visible={showForm}
        onClose={() => setShowForm(false)}
        onSubmit={handleAddService}
        colors={colors}
        isDark={isDark}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingBottom: 100 },
  addButtonContainer: { alignItems: "center", marginVertical: 16 },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 8,
  },
});

export default DashboardPrestataire;
