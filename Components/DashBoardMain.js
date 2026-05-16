import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  SafeAreaView,
  Image,
  TouchableOpacity,
  Modal,
  Text,
  Pressable,
  StyleSheet,
  BackHandler,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useSelector, useDispatch } from "react-redux";
import { useFocusEffect, useNavigation } from "@react-navigation/native";

import { fetchUser, logoutUser } from "../Features/user/userSlice";

import {
  DashboardBodyPrestataireMain,
  FooterNav,
  LogoutModal,
  SideBar,
} from "../Components";
import { LoadingPage } from "../Pages";

const DashBoardMain = ({
  dailyCurrent = 200,
  dailyTotal = 500,
  completedCount = 18,
  inProgressCount = 8,
  weekData,
  services,
  onSeeMore,
}) => {
  const dispatch = useDispatch();
  const navigation = useNavigation();

  const { userInfos } = useSelector((state) => state.user);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [sidebarVisible, setSidebarVisible] = useState(false);

  const handleLogout = () => {
    setShowLogoutModal(false);
    dispatch(logoutUser());
    navigation.replace("Login");
  };
  useEffect(() => {
    dispatch(fetchUser());
  }, [dispatch]);
  const toggleSidebar = () => {
    setSidebarVisible(!sidebarVisible);
  };

  const getInitials = () => {
    if (userInfos?.nom && userInfos?.prenom) {
      return userInfos.nom[0] + userInfos.prenom[0];
    }
    return "U";
  };

  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        setShowLogoutModal(true);
        return true;
      };
      BackHandler.addEventListener("hardwareBackPress", onBackPress);
      return () =>
        BackHandler.removeEventListener("hardwareBackPress", onBackPress);
    }, []),
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* MODAL LOGOUT */}
      <LogoutModal
        visible={showLogoutModal}
        onConfirm={handleLogout}
        onCancel={() => setShowLogoutModal(false)}
      />

      <View style={styles.container}>
        {/* HEADER */}
        <View style={styles.header}>
          <TouchableOpacity onPress={toggleSidebar}>
            <Ionicons name="menu" size={30} color="#6200ea" />
          </TouchableOpacity>

          <Image
            source={require("../assets/images/sg.png")}
            style={styles.logo}
          />

          <View style={styles.avatar}>
            {userInfos?.userImage ? (
              <Image
                source={{ uri: userInfos.userImage }}
                style={styles.avatarImg}
              />
            ) : (
              <Text style={styles.avatarText}>{getInitials()}</Text>
            )}
          </View>
        </View>
        {/* Sidebar */}
        {sidebarVisible && (
          <View style={styles.sidebarWrapper}>
            {/* OVERLAY (fond sombre cliquable) */}
            <TouchableOpacity
              style={styles.sidebarOverlay}
              onPress={() => setSidebarVisible(false)}
            />

            {/* SIDEBAR (NON cliquable pour fermer) */}
            <View style={styles.sidebarContainer}>
              <SideBar onClose={() => setSidebarVisible(false)} />
            </View>
          </View>
        )}
        {/* GREETING */}
        <View style={styles.greeting}>
          <Text style={styles.greetingTitle}>Bonjour {userInfos?.nom}</Text>

          <Text style={styles.greetingSub}>Voici ton dashboard du jour</Text>
        </View>

        {/* BODY */}
        <View style={{ flex: 1 }}>
          <DashboardBodyPrestataireMain
            userInfos={userInfos}
            dailyCurrent={dailyCurrent}
            dailyTotal={dailyTotal}
            weekData={weekData}
            completedCount={completedCount}
            inProgressCount={inProgressCount}
            services={services}
            onSeeMore={onSeeMore}
            getInitials={getInitials}
          />
        </View>
        <FooterNav />
      </View>
    </SafeAreaView>
  );
};

/* ───────── STYLES ───────── */
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  container: { flex: 1 },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 15,
    alignItems: "center",
  },

  logo: {
    width: 40,
    height: 40,
    resizeMode: "contain",
  },

  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#8B6BBE",
    justifyContent: "center",
    alignItems: "center",
  },
  sidebarWrapper: {
    position: "absolute",
    width: "100%",
    height: "100%",
    zIndex: 100,
  },
  avatarImg: {
    width: "100%",
    height: "100%",
    borderRadius: 20,
  },
  avatarText: {
    color: "#fff",
    fontWeight: "bold",
  },
  greeting: {
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  greetingTitle: {
    fontSize: 20,
    fontWeight: "bold",
  },
  greetingSub: {
    fontSize: 12,
    color: "#888",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 24,
    width: "80%",
    alignItems: "center",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 10,
  },
  modalMessage: {
    fontSize: 16,
    marginBottom: 20,
    textAlign: "center",
  },
  modalButtonsRow: {
    flexDirection: "row",
    width: "100%",
  },
  sidebarContainer: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: "75%",
    backgroundColor: "#fff",
    zIndex: 101,
    elevation: 10, // Android
  },
  sidebarOverlay: {
    position: "absolute",
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  logoutButton: {
    flex: 1,
    backgroundColor: "#5E17EB",
    padding: 12,
    borderRadius: 8,
    marginRight: 5,
    alignItems: "center",
  },
  cancelButton: {
    flex: 1,
    borderWidth: 2,
    borderColor: "#5E17EB",
    padding: 12,
    borderRadius: 8,
    marginLeft: 5,
    alignItems: "center",
  },

  logoutButtonText: {
    color: "#fff",
    fontWeight: "bold",
  },

  cancelButtonText: {
    color: "#5E17EB",
    fontWeight: "bold",
  },
});

export default DashBoardMain;
