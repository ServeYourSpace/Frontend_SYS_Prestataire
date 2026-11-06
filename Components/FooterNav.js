import React, { useEffect, useRef, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Dimensions } from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useSelector, useDispatch } from "react-redux";
import { addOneNotification } from "../Features/notifications/notificationSlice";
import { Client } from "@stomp/stompjs";
import "text-encoding";
import NotificationToast from "./NotificationToast";
import { WS_URL } from "../utils/config";

const FooterNav = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const dispatch = useDispatch();
  const { userInfos } = useSelector((state) => state.user);
  const { unreadCount } = useSelector((state) => state.notifications);
  const token = useSelector((state) => state.user.user?.accessToken);
  const [toast, setToast] = useState(null);

  const stompClient = useRef(null);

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

  return (
    <View style={styles.footerContainer}>
      {toast && (
        <NotificationToast
          notification={toast}
          onHide={() => setToast(null)}
        />
      )}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.footerBtn}>
          <Ionicons name="home" size={18} color="#6200ee" />
          <Text style={styles.footerText}>Accueil</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.footerBtn}>
          <Ionicons name="chatbubble-ellipses-outline" size={18} color="#aaa" />
          <Text style={styles.footerTextInactive}>Messages</Text>
        </TouchableOpacity>

        {/* ndiro navigation vers la page de gestion des services du prestataire */}
        <TouchableOpacity
          style={styles.footerBtn}
          onPress={() => navigation.navigate("PrestataireService")}
        >
          <Ionicons name="briefcase-outline" size={18} color="#aaa" />
          <Text style={styles.footerTextInactive}>Services</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.footerBtn}
          onPress={() => navigation.navigate("Notifications")}
        >
          <View style={styles.iconContainer}>
            <Ionicons name="notifications-outline" size={18} color="#aaa" />
            {unreadCount > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{unreadCount > 9 ? "9+" : unreadCount}</Text>
              </View>
            )}
          </View>
          <Text style={styles.footerTextInactive}>Notifications</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.footerBtn}>
          <Ionicons name="person-outline" size={18} color="#aaa" />
          <Text style={styles.footerTextInactive}>Profil</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  footerContainer: {
    overflow: "visible",
    zIndex: 1000,
    position: "absolute",
    bottom: 0,
    width: "100%",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: "#eee",
  },
  footerBtn: { alignItems: "center" },
  iconContainer: {
    position: "relative",
    width: 24,
    height: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  footerText: { color: "#6200ee", fontSize: 12, marginTop: 2 },
  footerTextInactive: { color: "#aaa", fontSize: 12, marginTop: 2 },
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
    borderColor: "#fff",
  },
  badgeText: { color: "#fff", fontSize: 10, fontWeight: "bold" },
});

export default FooterNav;