import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import Icon from "react-native-vector-icons/MaterialIcons";
import { useSelector, useDispatch } from "react-redux";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useTranslation } from "react-i18next";
import { fetchUser, logoutUser, resetUser } from "../Features/user/userSlice"; // ← IMPORTANT
import useAppTheme from "../Features/theme/Useapptheme";
import LogoutModal from "./LogoutModal";
import { getUserImageUri } from "../utils/userImage";

const Sidebar = ({ onClose }) => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const { colors, isDark } = useAppTheme(); // 👈 le thème courant, se met à jour tout seul
  const insets = useSafeAreaInsets();
  // Le panneau reste en violet plein (texte blanc) dans les deux thèmes,
  // comme le hero de ProfileScreen ou AccueillePage. En dark mode on part de
  // purpleDark ET on ajoute un voile noir semi-transparent par-dessus, pour
  // garantir un rendu bien plus foncé même si purpleDark n'est pas assez sombre.
  const sidebarBg = isDark ? colors.purpleDark : colors.purple;

  const { userInfos } = useSelector((state) => state.user);

  // On utilise des clés de traduction (titleKey) plutôt que des libellés en dur,
  // et on résout le texte affiché avec t() au moment du rendu.
  const menuItems = [
    { id: 1, titleKey: "sidebar.home", icon: "home", route: "Home" },
    { id: 2, titleKey: "sidebar.search", icon: "search", route: "Search" },
    {
      id: 3,
      titleKey: "sidebar.requests",
      icon: "assignment",
      route: "Requests",
    },
    {
      id: 4,
      titleKey: "sidebar.messages",
      icon: "chat",
      route: "MessagesList",
    },
    {
      id: 5,
      titleKey: "sidebar.notifications",
      icon: "notifications",
      route: "Notifications",
    },
    { id: 6, titleKey: "sidebar.myProfile", icon: "person", route: "Profile" },
    {
      id: 7,
      titleKey: "sidebar.payments",
      icon: "payment",
      route: "Payments",
    },
  ];

  const handleNavigation = (route) => {
    if (onClose) onClose();
    navigation.navigate(route);
  };

  // Le bouton Déconnexion ouvre d'abord la popup de confirmation ;
  // la déconnexion n'a lieu que si l'utilisateur confirme.
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const handleLogout = () => {
    setShowLogoutModal(false);
    if (onClose) onClose();
    dispatch(logoutUser());
    navigation.replace("Login");
  };

  const getInitials = () => {
    if (userInfos?.nom && userInfos?.prenom) {
      return userInfos.nom[0].toUpperCase() + userInfos.prenom[0].toUpperCase();
    } else if (userInfos?.nom) {
      return userInfos.nom[0].toUpperCase();
    }
    return "U";
  };

  return (
    <View style={[styles.container, { backgroundColor: sidebarBg }]}>
      {/* Voile noir supplémentaire en dark mode : garantit un violet bien
          foncé même si colors.purpleDark n'est pas assez sombre à lui seul */}
      {isDark && <View style={styles.darkOverlay} pointerEvents="none" />}

      <ScrollView style={styles.scrollContainer}>
        {/* Profil utilisateur */}
        <View style={[styles.profileContainer, { marginTop: insets.top + 16 }]}>
          <View
            style={[
              styles.profileImage,
              { backgroundColor: colors.purpleLight },
            ]}
          >
            {userInfos?.userImage ? (
              <Image
                source={{ uri: getUserImageUri(userInfos.userImage) }}
                style={styles.profilePhoto}
                resizeMode="cover"
              />
            ) : (
              <Text style={styles.profileInitial}>{getInitials()}</Text>
            )}
          </View>
          <Text style={styles.profileName}>
            {userInfos?.nom && userInfos?.prenom
              ? `${userInfos.nom} ${userInfos.prenom}`
              : t("sidebar.defaultUser")}
          </Text>
          <Text style={styles.profileRole}>
            {userInfos?.typeUtilisateur?.toLowerCase() || t("sidebar.visitor")}
          </Text>
        </View>

        {/* Menu */}
        <View style={styles.menuContainer}>
          {menuItems.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.menuItem}
              onPress={() => handleNavigation(item.route)}
            >
              <Icon
                name={item.icon}
                size={24}
                color="#fff"
                style={styles.icon}
              />
              <Text style={styles.menuText}>{t(item.titleKey)}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Footer */}
        <View style={styles.footerContainer}>
          <TouchableOpacity
            style={styles.footerItem}
            onPress={() => handleNavigation("SettingsScreen")}
          >
            <Icon name="settings" size={24} color="#fff" style={styles.icon} />
            <Text style={styles.menuText}>{t("sidebar.settings")}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.logoutButton, { backgroundColor: colors.surface }]}
            onPress={() => setShowLogoutModal(true)}
          >
            <Icon
              name="logout"
              size={20}
              color={colors.purple}
              style={styles.logoutIcon}
            />
            <Text style={[styles.logoutText, { color: colors.purple }]}>
              {t("sidebar.logout")}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <LogoutModal
        visible={showLogoutModal}
        onConfirm={handleLogout}
        onCancel={() => setShowLogoutModal(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 280,
    zIndex: 9999,
  },
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.4)",
    zIndex: 9999,
  },
  darkOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.30)",
  },

  scrollContainer: {
    flex: 1,
  },
  profileContainer: {
    padding: 20,
    alignItems: "center",
    marginBottom: 10,
    marginTop: 40,
  },
  profileImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
    overflow: "hidden",
  },
  profilePhoto: {
    width: "100%",
    height: "100%",
    borderRadius: 30,
  },
  profileInitial: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "bold",
  },
  profileName: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  profileRole: {
    color: "#ffffffcc",
    fontSize: 14,
  },
  menuContainer: {
    marginTop: 10,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  icon: {
    marginRight: 15,
  },
  menuText: {
    color: "#fff",
    fontSize: 16,
  },
  footerContainer: {
    marginTop: 100,
  },
  footerItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 20,
    marginTop: 10,
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 5,
  },
  logoutIcon: {
    marginRight: 10,
  },
  logoutText: {
    fontWeight: "bold",
  },
});

export default Sidebar;
