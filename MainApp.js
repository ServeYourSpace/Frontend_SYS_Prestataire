// import React, { useState, useEffect } from "react";
// import { StatusBar, Alert, StyleSheet, View } from "react-native";
// import { NavigationContainer } from "@react-navigation/native";
// import { createStackNavigator } from "@react-navigation/stack";
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import * as Location from "expo-location";
// import * as Notifications from "expo-notifications";
// import { useDispatch } from "react-redux";
// import { SafeAreaProvider } from "react-native-safe-area-context";
// import "./i18n/calendarLocaleConfig";
// import {
//   AccueillePage,
//   LoadingPage,
//   LoginPage,
//   QuestionnaireSignUP,
//   MapsPageReal,
//   PrestateurOnMapsScreen,
//   ServiceSetupScreen,
//   ServiBotPage,
//   ChatPrestateurSide,
//   DashboardRouter,
//   PrestataireServiceScreens,
//   NegotiationPage,
//   ForgotPasswordScreen,
//   VerifyTempPasswordScreen,
//   NewPasswordScreen,
//   // ── Réutilisés du côté client (mêmes composants) ──────────────────
//   ProfileScreen,
//   MessagesListScreen,
// } from "./Pages";

// import { updateUserLocation } from "./Features/location/locationSlice";
// import {
//   CarteNationaleUploadScreenWrapper,
//   DashboardPrestataire,
//   NotificationPopup,
//   // ⚠️ Ajuste le nom si ton composant s'appelle différemment
//   FooterNavPrestataire,
//   FooterNav,
// } from "./Components";
// import NotificationScreen from "./Components/NotificationScreen";

// import Toast from "react-native-toast-message";
// import { ToastConfig } from "./Components/ToastConfig";
// import { SplashVideoScreen } from "./Components";
// import GlobalSocketProvider from "./Components/GlobalSocketProvider";
// import { navigationRef } from "./Components/RootNavigation";
// import OrderTrackingPrestataire from "./Pages/OrderTrackingPrestataire";
// import CarteNationaleUploadScreen from "./Components/CarteNationaleUploadScreen";
// import {
//   tabCardStyleInterpolator,
//   tabTransitionSpec,
// } from "./Components/tabCardStyleInterpolator";

// const Stack = createStackNavigator();

// // ── Écrans où le footer prestataire doit être visible ──────────────────
// const FOOTER_ROUTES = ["Dashboard", "MessagesList", "Notifications", "profile"];

// // ── Trouve le nom de la route active la plus profonde dans le state ────
// const getActiveRouteName = (state) => {
//   if (!state || state.index == null) return null;
//   const route = state.routes[state.index];
//   if (route.state) return getActiveRouteName(route.state);
//   return route.name;
// };

// /* === Notifications === */
// Notifications.setNotificationHandler({
//   handleNotification: async () => ({
//     shouldShowAlert: true,
//     shouldPlaySound: false,
//     shouldSetBadge: false,
//   }),
// });

// /* === user storage === */
// const getUserFromStorage = async () => {
//   try {
//     const userData = await AsyncStorage.getItem("user");
//     return userData ? JSON.parse(userData) : null;
//   } catch (err) {
//     console.error("Erreur récupération user:", err);
//     return null;
//   }
// };

// /* === Location Handler === */
// const LocationHandler = () => {
//   const dispatch = useDispatch();

//   useEffect(() => {
//     const enableLocation = async () => {
//       try {
//         const { status } = await Location.requestForegroundPermissionsAsync();

//         if (status !== "granted") {
//           Alert.alert(
//             "Localisation désactivée",
//             "Veuillez activer la localisation pour continuer.",
//           );
//           return;
//         }

//         const location = await Location.getCurrentPositionAsync({});
//         const storedUser = await getUserFromStorage();
//         if (!storedUser) return;

//         const { latitude, longitude } = location.coords;

//         dispatch(
//           updateUserLocation({
//             latitude,
//             longitude,
//             userId: storedUser.idUtilisateur,
//           }),
//         );
//       } catch (err) {
//         console.error("Erreur localisation :", err);
//       }
//     };

//     enableLocation();
//   }, [dispatch]);

//   return null;
// };

// /* === MAIN APP === */
// const MainApp = () => {
//   const [activeRoute, setActiveRoute] = useState(null);
//   const showFooter = FOOTER_ROUTES.includes(activeRoute);

//   return (
//     <SafeAreaProvider>
//       <NavigationContainer
//         ref={navigationRef}
//         onReady={() => {
//           setActiveRoute(
//             getActiveRouteName(navigationRef.current?.getRootState()),
//           );
//         }}
//         onStateChange={(state) => {
//           setActiveRoute(getActiveRouteName(state));
//         }}
//       >
//         <GlobalSocketProvider>
//           <StatusBar style="auto" />
//           <LocationHandler />

//           {/* ── Layout persistant : zone Stack + footer fixe ─────────── */}
//           <View style={styles.rootLayout}>
//             <View style={styles.stackArea}>
//               <Stack.Navigator
//                 initialRouteName="SplashVideo"
//                 screenOptions={{ headerShown: false }}
//               >
//                 <Stack.Screen
//                   name="SplashVideo"
//                   component={SplashVideoScreen}
//                 />

//                 <Stack.Screen name="Loading" component={LoadingPage} />

//                 <Stack.Screen name="Home" component={AccueillePage} />
//                 <Stack.Screen name="Login" component={LoginPage} />
//                 <Stack.Screen
//                   name="ForgotPassword"
//                   component={ForgotPasswordScreen}
//                 />
//                 <Stack.Screen
//                   name="VerifyTempPassword"
//                   component={VerifyTempPasswordScreen}
//                 />
//                 <Stack.Screen
//                   name="NewPassword"
//                   component={NewPasswordScreen}
//                 />
//                 {/* <Stack.Screen name="Register" component={QuestionnaireSignUP} /> */}
//                 <Stack.Screen
//                   name="Register"
//                   component={CarteNationaleUploadScreen}
//                 />

//                 <Stack.Screen name="SignUp" component={QuestionnaireSignUP} />

//                 <Stack.Screen
//                   name="Dashboard"
//                   component={DashboardRouter}
//                   options={{
//                     cardStyleInterpolator: tabCardStyleInterpolator,
//                     transitionSpec: tabTransitionSpec,
//                   }}
//                 />
//                 {/* <Stack.Screen
//                   name="DashboardPrestataire"
//                   component={DashboardPrestataire}
//                 /> */}
//                 {/* <Stack.Screen name="Maps" component={MapsPageReal} /> */}
//                 <Stack.Screen
//                   name="PrestateurOnMapsScreen"
//                   component={PrestateurOnMapsScreen}
//                 />
//                 <Stack.Screen name="ServiBotPage" component={ServiBotPage} />
//                 <Stack.Screen
//                   name="ServiceSetup"
//                   component={ServiceSetupScreen}
//                 />

//                 {/* ── Liste des conversations (tab footer) ───────────── */}
//                 <Stack.Screen
//                   name="MessagesList"
//                   component={MessagesListScreen}
//                   options={{
//                     cardStyleInterpolator: tabCardStyleInterpolator,
//                     transitionSpec: tabTransitionSpec,
//                   }}
//                 />
//                 {/* ── Conversation individuelle (pas un tab) ─────────── */}
//                 <Stack.Screen name="Messages" component={ChatPrestateurSide} />

//                 <Stack.Screen
//                   name="PrestataireService"
//                   component={PrestataireServiceScreens}
//                 />
//                 <Stack.Screen
//                   name="Notifications"
//                   component={NotificationScreen}
//                   options={{
//                     cardStyleInterpolator: tabCardStyleInterpolator,
//                     transitionSpec: tabTransitionSpec,
//                   }}
//                 />
//                 <Stack.Screen
//                   name="NegotiationPage"
//                   component={NegotiationPage}
//                   options={{ headerShown: false }}
//                 />
//                 <Stack.Screen
//                   name="OrderTrackingPrestataire"
//                   component={OrderTrackingPrestataire}
//                 />
//                 <Stack.Screen
//                   name="VerificationCIN"
//                   component={CarteNationaleUploadScreenWrapper}
//                   options={{
//                     title: "Vérification d'identité",
//                     headerShown: true,
//                   }}
//                 />

//                 {/* ── Profil (tab footer) ─────────────────────────────── */}
//                 <Stack.Screen
//                   name="profile"
//                   component={ProfileScreen}
//                   options={{
//                     cardStyleInterpolator: tabCardStyleInterpolator,
//                     transitionSpec: tabTransitionSpec,
//                   }}
//                 />
//               </Stack.Navigator>
//             </View>

//             {/* ── Footer fixe, hors de la Stack : ne subit aucune animation ── */}
//             {showFooter && <FooterNav currentRouteName={activeRoute} />}
//           </View>

//           <NotificationPopup
//             onSavoirPlus={(id) =>
//               navigationRef.current?.navigate("NegotiationPage", {
//                 propositionId: id,
//               })
//             }
//           />

//           <Toast config={ToastConfig} />
//         </GlobalSocketProvider>
//       </NavigationContainer>
//     </SafeAreaProvider>
//   );
// };

// const styles = StyleSheet.create({
//   rootLayout: { flex: 1 },
//   stackArea: { flex: 1 },
// });

// export default MainApp;

import React, { useState, useEffect } from "react";
import { StatusBar, Alert, StyleSheet, View } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Location from "expo-location";
import { useDispatch, useSelector } from "react-redux";
import { SafeAreaProvider } from "react-native-safe-area-context";
import "./i18n/calendarLocaleConfig";
import "./i18n";

import {
  AccueillePage,
  LoadingPage,
  LoginPage,
  QuestionnaireSignUP,
  MapsPageReal,
  PrestateurOnMapsScreen,
  ServiceSetupScreen,
  ServiBotPage,
  ChatPrestateurSide,
  DashboardRouter,
  PrestataireServiceScreens,
  NegotiationPage,
  ForgotPasswordScreen,
  VerifyTempPasswordScreen,
  NewPasswordScreen,
  ProfileScreen,
  MessagesListScreen,
  ConversationScreen,
  LanguageScreen,
  EditProfileScreen,
  ChangeEmailScreen,
  ChangePasswordScreen,
  DeleteAccountScreen,
  OnboardingPrestataire,
} from "./Pages";
import { Notifications } from "./utils/Notifications";
import { updateUserLocation } from "./Features/location/locationSlice";
import {
  CarteNationaleUploadScreenWrapper,
  DashboardPrestataire,
  NotificationPopup,
  FooterNavPrestataire,
  FooterNav,
} from "./Components";
import NotificationScreen from "./Components/NotificationScreen";

import Toast from "react-native-toast-message";
import { ToastConfig } from "./Components/ToastConfig";
import { SplashVideoScreen } from "./Components";
import GlobalSocketProvider from "./Components/GlobalSocketProvider";
import PushNotificationsManager from "./Components/PushNotificationsManager";
import { navigationRef } from "./Components/RootNavigation";
import SessionExpiryHandler from "./Components/SessionExpiryHandler";
import OrderTrackingPrestataire from "./Pages/OrderTrackingPrestataire";
import CarteNationaleUploadScreen from "./Components/CarteNationaleUploadScreen";
import {
  tabCardStyleInterpolator,
  tabTransitionSpec,
} from "./Components/tabCardStyleInterpolator";
import SettingsScreen from "./Pages/SettingsScreen";
import BadgeScreen from "./Pages/BadgeScreen";
import { TourProvider } from "./Components/tour/GuidedTour";
import SupportTicketsScreen from "./Pages/SupportTicketsScreen";
import SupportNewTicketScreen from "./Pages/SupportNewTicketScreen";
import SupportTicketScreen from "./Pages/SupportTicketScreen";

const Stack = createStackNavigator();

const FOOTER_ROUTES = ["Dashboard", "MessagesList", "Notifications", "profile"];

const getActiveRouteName = (state) => {
  if (!state || state.index == null) return null;
  const route = state.routes[state.index];
  if (route.state) return getActiveRouteName(route.state);
  return route.name;
};

// App ouverte : la popup de l'app affiche déjà la notification (WebSocket),
// donc pas de bannière système en double. App en fond ou fermée : le
// téléphone affiche le push normalement.
Notifications?.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: false,
    shouldShowBanner: false,
    shouldShowList: false,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

/* === Push : écran à ouvrir quand on touche une notification === */
const routePourPush = (data) => {
  if (data?.code === "PROPOSITION_NEW" && data?.propositionId) {
    return ["NegotiationPage", { propositionId: data.propositionId }];
  }
  if (data?.code === "MESSAGE_NEW") return ["MessagesList"];
  if (data?.categorie === "SUPPORT" && data?.ticketId) {
    return ["SupportTicket", { ticketId: data.ticketId }];
  }
  if (data?.code === "PAYMENT_DEBITED" || data?.code === "SOLDE_RECHARGED") return ["Dashboard"];
  return ["Notifications"];
};

const getUserFromStorage = async () => {
  try {
    const userData = await AsyncStorage.getItem("user");
    return userData ? JSON.parse(userData) : null;
  } catch (err) {
    console.error("Erreur récupération user:", err);
    return null;
  }
};

const LocationHandler = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    const enableLocation = async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();

        if (status !== "granted") {
          Alert.alert(
            "Localisation désactivée",
            "Veuillez activer la localisation pour continuer.",
          );
          return;
        }

        const location = await Location.getCurrentPositionAsync({});
        const storedUser = await getUserFromStorage();
        if (!storedUser) return;

        const { latitude, longitude } = location.coords;

        dispatch(
          updateUserLocation({
            latitude,
            longitude,
            userId: storedUser.idUtilisateur,
          }),
        );
      } catch (err) {
        console.error("Erreur localisation :", err);
      }
    };

    enableLocation();
  }, [dispatch]);

  return null;
};

/* === MAIN APP === */
const MainApp = () => {
  const [activeRoute, setActiveRoute] = useState(null);

  // ── Lecture directe de userInfos pour décider du footer, tout se passe ici ──
  const { userInfos } = useSelector((state) => state.user);
  // const isOnDashboardWithNoServices =
  //   activeRoute === "Dashboard" && (userInfos?.services?.length ?? 0) <= 0;
  const isOnDashboardWithNoServices = false;
  const showFooter =
    FOOTER_ROUTES.includes(activeRoute) && !isOnDashboardWithNoServices;

  return (
    <SafeAreaProvider>
      <NavigationContainer
        ref={navigationRef}
        onReady={() => {
          setActiveRoute(
            getActiveRouteName(navigationRef.current?.getRootState()),
          );
        }}
        onStateChange={(state) => {
          setActiveRoute(getActiveRouteName(state));
        }}
      >
        <GlobalSocketProvider>
          <PushNotificationsManager app="PRESTATAIRE" routeFor={routePourPush} />
          <StatusBar style="auto" />
          <LocationHandler />
          <SessionExpiryHandler />

          {/* TourProvider : visite guidée de la 1re connexion, au-dessus de tout (footer compris) */}
          <TourProvider>
          <View style={styles.rootLayout}>
            <View style={styles.stackArea}>
              <Stack.Navigator
                initialRouteName="SplashVideo"
                screenOptions={{ headerShown: false }}
              >
                <Stack.Screen
                  name="SplashVideo"
                  component={SplashVideoScreen}
                />

                <Stack.Screen name="Loading" component={LoadingPage} />

                <Stack.Screen name="Home" component={AccueillePage} />
                <Stack.Screen name="Login" component={LoginPage} />
                <Stack.Screen
                  name="ForgotPassword"
                  component={ForgotPasswordScreen}
                />
                <Stack.Screen
                  name="VerifyTempPassword"
                  component={VerifyTempPasswordScreen}
                />
                <Stack.Screen
                  name="NewPassword"
                  component={NewPasswordScreen}
                />
                <Stack.Screen
                  name="Register"
                  component={CarteNationaleUploadScreen}
                />

                <Stack.Screen name="SignUp" component={QuestionnaireSignUP} />
                <Stack.Screen
                  name="OnboardingPrestataire"
                  component={OnboardingPrestataire}
                  options={{ gestureEnabled: false }}
                />

                <Stack.Screen
                  name="Dashboard"
                  component={DashboardRouter}
                  options={{
                    cardStyleInterpolator: tabCardStyleInterpolator,
                    transitionSpec: tabTransitionSpec,
                  }}
                />
                <Stack.Screen
                  name="PrestateurOnMapsScreen"
                  component={PrestateurOnMapsScreen}
                />
                <Stack.Screen name="ServiBotPage" component={ServiBotPage} />
                <Stack.Screen
                  name="ServiceSetup"
                  component={ServiceSetupScreen}
                />

                <Stack.Screen
                  name="MessagesList"
                  component={MessagesListScreen}
                  options={{
                    cardStyleInterpolator: tabCardStyleInterpolator,
                    transitionSpec: tabTransitionSpec,
                  }}
                />
                <Stack.Screen name="Messages" component={ConversationScreen} />

                <Stack.Screen
                  name="PrestataireService"
                  component={PrestataireServiceScreens}
                />
                <Stack.Screen
                  name="Notifications"
                  component={NotificationScreen}
                  options={{
                    cardStyleInterpolator: tabCardStyleInterpolator,
                    transitionSpec: tabTransitionSpec,
                  }}
                />
                <Stack.Screen
                  name="NegotiationPage"
                  component={NegotiationPage}
                  options={{ headerShown: false }}
                />
                <Stack.Screen
                  name="OrderTrackingPrestataire"
                  component={OrderTrackingPrestataire}
                />
                <Stack.Screen
                  name="VerificationCIN"
                  component={CarteNationaleUploadScreenWrapper}
                  options={{
                    title: "Vérification d'identité",
                    headerShown: true,
                  }}
                />

                <Stack.Screen
                  name="profile"
                  component={ProfileScreen}
                  options={{
                    cardStyleInterpolator: tabCardStyleInterpolator,
                    transitionSpec: tabTransitionSpec,
                  }}
                />
                <Stack.Screen
                  name="SettingsScreen"
                  component={SettingsScreen}
                />
                <Stack.Screen name="Language" component={LanguageScreen} />
                <Stack.Screen name="EditProfile" component={EditProfileScreen} />
                <Stack.Screen name="Badge" component={BadgeScreen} />
                <Stack.Screen name="ChangeEmail" component={ChangeEmailScreen} />
                <Stack.Screen
                  name="ChangePassword"
                  component={ChangePasswordScreen}
                />
                <Stack.Screen
                  name="DeleteAccount"
                  component={DeleteAccountScreen}
                />
                <Stack.Screen name="SupportTickets" component={SupportTicketsScreen} />
                <Stack.Screen name="SupportNewTicket" component={SupportNewTicketScreen} />
                <Stack.Screen name="SupportTicket" component={SupportTicketScreen} />
              </Stack.Navigator>
            </View>

            {showFooter && <FooterNav currentRouteName={activeRoute} />}
          </View>
          </TourProvider>

          <NotificationPopup
            onSavoirPlus={(id) =>
              navigationRef.current?.navigate("NegotiationPage", {
                propositionId: id,
              })
            }
          />

          <Toast config={ToastConfig} />
        </GlobalSocketProvider>
      </NavigationContainer>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  rootLayout: { flex: 1 },
  stackArea: { flex: 1 },
});

export default MainApp;
