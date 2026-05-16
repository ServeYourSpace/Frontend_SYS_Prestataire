// import React, { useEffect, useState, useCallback } from "react";
// import {
//   View,
//   SafeAreaView,
//   Image,
//   TouchableOpacity,
//   Modal,
//   Text,
//   Pressable,
//   BackHandler,
//   StyleSheet,
// } from "react-native";

// const Dashboard = ({
//   dailyCurrent = 200,
//   dailyTotal = 500,
//   completedCount = 18,
//   inProgressCount = 8,
//   weekData,
//   services,
//   onSeeMore,
// }) => {
//   const [sidebarVisible, setSidebarVisible] = useState(false);
//   const [showLogoutModal, setShowLogoutModal] = useState(false);

//   const dispatch = useDispatch();
//   const navigation = useNavigation();

//   const { userInfos } = useSelector((state) => state.user);

//   useEffect(() => {
//     dispatch(fetchUser());
//   }, [dispatch]);

//   useEffect(() => {
//     const updateLocation = async () => {
//       const { status } = await Location.requestForegroundPermissionsAsync();
//       if (status !== "granted") return;

//       const location = await Location.getCurrentPositionAsync({});
//       const userData = await AsyncStorage.getItem("user");
//       const user = userData ? JSON.parse(userData) : null;

//       if (!user?.userId) return;

//       dispatch(
//         updateUserLocation({
//           latitude: location.coords.latitude,
//           longitude: location.coords.longitude,
//           userId: user.userId,
//         }),
//       );
//     };

//     if (userInfos) updateLocation();
//   }, [userInfos]);

//   const toggleSidebar = () => setSidebarVisible(!sidebarVisible);

//   useFocusEffect(
//     useCallback(() => {
//       const onBackPress = () => {
//         setShowLogoutModal(true);
//         return true;
//       };

//       BackHandler.addEventListener("hardwareBackPress", onBackPress);
//       return () =>
//         BackHandler.removeEventListener("hardwareBackPress", onBackPress);
//     }, []),
//   );

//   const handleLogout = () => {
//     setShowLogoutModal(false);
//     dispatch(logoutUser());
//     navigation.replace("Login");
//   };

//   const getInitials = () => {
//     if (userInfos?.nom && userInfos?.prenom) {
//       return userInfos.nom[0] + userInfos.prenom[0];
//     }
//     return "U";
//   };

//   return userInfos?.services?.length <= 0 ? (
//     <DashboardPrestataire />
//   ) : (

//   );
// };

// /* ───────── STYLES ───────── */

// export default Dashboard;
