import React from "react";
import { Provider } from "react-redux";
import { store } from "./store";
import {
  AccueillePage,
  Dashboard,
  LoadingPage,
  LoginPage,
  QuestionnaireSignUP,
  MapsPageReal,
  PrestateurOnMapsScreen,
  ServiceSetupScreen,
  ServiBotPage,
  ChatClientSide,
  ChatPrestateurSide,
} from "./Pages";

import { updateUserLocation } from "./Features/location/locationSlice";
import { ServiBot, SplashVideoScreen, UseAutoLocation } from "./Components";
import NotificationScreen from "./Components/NotificationScreen";

import Toast from "react-native-toast-message";
import { ToastConfig } from "./Components/ToastConfig";

const Stack = createStackNavigator();

/* === Notification Handler === */
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

/* === Fonction utilitaire pour récupérer l'utilisateur === */
const getUserFromStorage = async () => {
  try {
    const userData = await AsyncStorage.getItem("user");
    return userData ? JSON.parse(userData) : null;
  } catch (err) {
    console.error("Erreur récupération user:", err);
    return null;
  }
};

/* === Hook pour activer la géolocalisation automatiquement === */
const LocationHandler = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    const enableLocation = async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") {
          Alert.alert(
            "Localisation désactivée",
            "Veuillez activer la localisation pour être visible sur la carte.",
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
        console.error(
          "Erreur lors de la mise à jour de la localisation :",
          err,
        );
      }
    };

    enableLocation();
  }, [dispatch]);

  return null;
};

export default function App() {
  return (
    <Provider store={store}>
      <NavigationContainer>
        <StatusBar style="auto" />
        <LocationHandler />

        <Stack.Navigator
          initialRouteName="SplashVideo"
          screenOptions={{ headerShown: false }}
        >
          <Stack.Screen name="SplashVideo" component={SplashVideoScreen} />

          <Stack.Screen name="Loading" component={LoadingPage} />
          <Stack.Screen name="Home" component={AccueillePage} />
          <Stack.Screen name="Login" component={LoginPage} />
          <Stack.Screen name="Register" component={QuestionnaireSignUP} />
          <Stack.Screen name="Dashboard" component={DashboardRouter} />
          <Stack.Screen
            name="DashboardPrestataire"
            component={DashboardPrestataire}
          />
          <Stack.Screen name="Maps" component={MapsPageReal} />
          <Stack.Screen
            name="PrestateurOnMapsScreen"
            component={PrestateurOnMapsScreen}
          />
          <Stack.Screen name="ServiBotPage" component={ServiBotPage} />
          <Stack.Screen name="ServiceSetup" component={ServiceSetupScreen} />
          <Stack.Screen name="Messages" component={ChatPrestateurSide} />
          <Stack.Screen
            name="PrestataireService"
            component={PrestataireServiceScreens}
          />
          <Stack.Screen name="Notifications" component={NotificationScreen} />
        </Stack.Navigator>
      </NavigationContainer>
      <Toast config={ToastConfig} />
    </Provider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },
});
