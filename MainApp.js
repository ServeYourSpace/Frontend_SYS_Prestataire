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
  PrestateurOnMapsScreen,
  ServiceSetupScreen,
  ServiBotPage,
  ChatPrestateurSide,
  DashboardRouter,
  PrestataireServiceScreens,
} from "./Pages";

import { updateUserLocation } from "./Features/location/locationSlice";
import {
  DashBoardMain,
  DashboardPrestataire,
  ServiBot,
  UseAutoLocation,
} from "./Components";

import Toast, { BaseToast, ErrorToast } from "react-native-toast-message";
import { ToastConfig } from "./Components/ToastConfig";
import { fetchUser } from "./Features/user/userSlice";

const Stack = createStackNavigator();

/* === Notifications === */
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

/* === Get user from storage === */
const getUserFromStorage = async () => {
  try {
    const userData = await AsyncStorage.getItem("user");
    return userData ? JSON.parse(userData) : null;
  } catch (err) {
    console.error("Erreur récupération user:", err);
    return null;
  }
};

/* === Location handler === */
const LocationHandler = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    const enableLocation = async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") {
          Alert.alert(
            "Localisation désactivée",
            "Veuillez activer la localisation.",
          );
          return;
        }

        const location = await Location.getCurrentPositionAsync({});
        const storedUser = await getUserFromStorage();
        if (!storedUser) return;

        dispatch(
          updateUserLocation({
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            userId: storedUser.idUtilisateur,
          }),
        );
      } catch (err) {
        console.error("Erreur localisation :", err);
      }
    };

    enableLocation();
  }, []);

  return null;
};

const MainApp = () => {
  const dispatch = useDispatch();

  // 🔥 FETCH USER UNE SEULE FOIS
  useEffect(() => {
    dispatch(fetchUser());
  }, [dispatch]);

  return (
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
        <Stack.Screen name="Dashboard" component={DashboardRouter} />
        <Stack.Screen
          name="DashboardPrestataire"
          component={DashboardPrestataire}
        />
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
      </Stack.Navigator>

      <Toast config={ToastConfig} />
    </NavigationContainer>
  );
};

export default MainApp;
