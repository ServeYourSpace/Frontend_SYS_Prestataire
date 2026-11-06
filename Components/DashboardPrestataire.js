import React, { useState, useEffect, useRef, useCallback } from "react";
import { View, StyleSheet, ScrollView, BackHandler } from "react-native";
import CardService from "./CardService";
import FormAddService from "./FormAddService";
import TableDisponibilitePrestataire from "./TableDisponibilitePrestataire";
import GreetingText from "./GreetingText";
import FooterNav from "./FooterNav";
import ButtonAddServicePrestataire from "./ButtonAddServicePrestataire";
import { addService } from "../Features/services/servicesSlice";
import { useDispatch, useSelector } from "react-redux";
import LogoutModal from "./LogoutModal";
import { logoutUser } from "../Features/user/userSlice";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { addOneNotification } from "../Features/notifications/notificationSlice";
import { Client } from "@stomp/stompjs";
import "text-encoding";
import NotificationToast from "./NotificationToast";
import { WS_URL } from "../utils/config";

const DashboardPrestataire = () => {
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const [showForm, setShowForm] = useState(false);
  const [showTable, setShowTable] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [toast, setToast] = useState(null);

  const { userInfos } = useSelector((state) => state.user);
  const token = useSelector((state) => state.user.user?.accessToken);
  const stompClient = useRef(null);

  // === WebSocket Notifications ===
  useEffect(() => {
    if (!userInfos?.idUtilisateur || !token) return;

    const client = new Client({
      brokerURL: `${WS_URL}/ws-notifications/websocket`,
      forceBinaryWSFrames: true,
      appendMissingNULLonIncoming: true,
      connectHeaders: { Authorization: `Bearer ${token}` },
      onConnect: () => {
        client.subscribe(`/topic/notifications/${userInfos.idUtilisateur}`, (message) => {
          const newNotif = JSON.parse(message.body);
          dispatch(addOneNotification(newNotif));
          setToast(newNotif);
        });
      },
      onWebSocketClose: () => console.log("Socket fermé"),
    });

    client.activate();
    stompClient.current = client;
    return () => stompClient.current?.deactivate();
  }, [userInfos?.idUtilisateur, token]);

  // === Bloquer retour arrière ===
  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        setShowLogoutModal(true);
        return true;
      };
      BackHandler.addEventListener("hardwareBackPress", onBackPress);
      return () => BackHandler.removeEventListener("hardwareBackPress", onBackPress);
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
    <View style={styles.container}>
      {toast && (
        <NotificationToast
          notification={toast}
          onHide={() => setToast(null)}
        />
      )}

      <LogoutModal
        visible={showLogoutModal}
        onConfirm={handleLogout}
        onCancel={() => setShowLogoutModal(false)}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <GreetingText />
        <CardService />
        <ButtonAddServicePrestataire onPress={() => setShowForm(true)} />
        {showTable && <TableDisponibilitePrestataire />}
      </ScrollView>

      <FormAddService
        visible={showForm}
        onClose={() => setShowForm(false)}
        onSubmit={handleAddService}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f7f5fa" },
  scrollContent: { paddingBottom: 100 },
  addButtonContainer: { alignItems: "center", marginVertical: 16 },
});

export default DashboardPrestataire;