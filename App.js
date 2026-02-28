import { StatusBar } from "expo-status-bar";
import React, { useState, useEffect } from "react";
import { StyleSheet, Alert } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Location from "expo-location";
import * as Notifications from "expo-notifications";
import { Provider, useDispatch } from "react-redux";
import { store } from "./store";
import {
  AccueillePage,
  Dashboard,
  LoadingPage,
  LoginPage,
  QuestionnaireSignUP,
  MapsPageReal,
  PrestateurOnMapsScreen,
} from "./Pages";

import { updateUserLocation } from "./Features/location/locationSlice";
import { ServiBot, UseAutoLocation } from "./Components";

import ServiBotPage from "./Pages/ServiBotPage";
import Toast, { BaseToast, ErrorToast } from "react-native-toast-message";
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

        // console.log("✅ Localisation mise à jour :", latitude, longitude);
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
          initialRouteName="Loading"
          screenOptions={{ headerShown: false }}
        >
          <Stack.Screen name="Loading" component={LoadingPage} />
          <Stack.Screen name="Home" component={AccueillePage} />
          <Stack.Screen name="Login" component={LoginPage} />
          <Stack.Screen name="Register" component={QuestionnaireSignUP} />
          <Stack.Screen name="Dashboard" component={Dashboard} />
          <Stack.Screen name="Maps" component={MapsPageReal} />
          <Stack.Screen
            name="PrestateurOnMapsScreen"
            component={PrestateurOnMapsScreen}
          />
          <Stack.Screen name="ServiBotPage" component={ServiBotPage} />
        </Stack.Navigator>
      </NavigationContainer>
      <Toast config={ToastConfig} ref={(ref) => Toast.setRef(ref)} />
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
