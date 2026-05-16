// components/FooterNav.js

import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Dimensions } from "react-native";
import { useNavigation } from "@react-navigation/native";

const FooterNav = () => {
  // console.log("This is the width: " + Dimensions.get("window").height);
  const navigation = useNavigation();
  return (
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
        onPress={
          () =>
            navigation.navigate(
              "PrestataireService",
            ) /* à remplacer par la page de notifications quand elle sera prête */
        }
      >
        <Ionicons name="notifications-outline" size={18} color="#aaa" />
        <Text style={styles.footerTextInactive}>Notifications changeMe</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.footerBtn}>
        <Ionicons name="person-outline" size={18} color="#aaa" />
        <Text style={styles.footerTextInactive}>Profil</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  footer: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: "#eee",
    position: "absolute",
    bottom: 0,
    width: "100%",
  },
  footerBtn: { alignItems: "center" },
  footerText: { color: "#6200ee", fontSize: 12, marginTop: 2 },
  footerTextInactive: { color: "#aaa", fontSize: 12, marginTop: 2 },
});

export default FooterNav;
