import React, { useEffect, useRef } from "react";
import { View, Image, StyleSheet, useWindowDimensions } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { tokenExpire, viderSession } from "../utils/session";

/**
 * Intro « S » -> « SERVE YOUR SPACE ».
 *
 * C'est la vraie vidéo d'intro, convertie en GIF animé (zone du logo
 * seulement) et affichée par le composant <Image> natif, qui lit les GIF
 * sur Android et iOS. Pas de lecteur vidéo : dans l'APK release,
 * expo-video restait figé sur la 1re image et pouvait couper la musique de
 * l'utilisateur. Le GIF n'a pas de son et ne peut pas se figer.
 *
 * La palette du GIF part exactement du violet de fond ci-dessous, donc la
 * zone du GIF ne se voit pas.
 *
 * Positions en pixels de la vidéo d'origine (1080 x 1920), mises à
 * l'échelle de l'écran comme un "cover".
 */

const VIDEO_W = 1080;
const VIDEO_H = 1920;
const BG = "rgb(94, 21, 234)"; // violet exact de la vidéo / du GIF

// Zone du GIF dans la vidéo
const ZONE = { x: 328, y: 748, w: 420, h: 350 };

const INTRO = require("../assets/intro/intro.gif");
const DUREE_MS = 4100; // durée de l'animation (121 images à 30 i/s)
// Si le GIF tarde à se charger, on lance quand même le compte à rebours
const ATTENTE_CHARGEMENT_MAX_MS = 1200;

export default function SplashVideoScreen({ navigation }) {
  const nextScreen = useRef("Home");
  const hasNavigated = useRef(false);
  const timer = useRef(null);
  const { width: W, height: H } = useWindowDimensions();

  const k = Math.max(W / VIDEO_W, H / VIDEO_H);
  const zoneStyle = {
    position: "absolute",
    left: (W - VIDEO_W * k) / 2 + ZONE.x * k,
    top: (H - VIDEO_H * k) / 2 + ZONE.y * k,
    width: ZONE.w * k,
    height: ZONE.h * k,
  };

  useEffect(() => {
    const checkUser = async () => {
      try {
        const data = await AsyncStorage.getItem("user");
        const user = data ? JSON.parse(data) : null;
        if (!user) {
          nextScreen.current = "Home";
        } else if (tokenExpire(user.accessToken)) {
          // Token de plus de 24 h : on ne le réutilise pas, retour au login.
          await viderSession();
          nextScreen.current = "Login";
        } else {
          nextScreen.current = "Dashboard";
        }
      } catch (error) {
        console.log(error);
        nextScreen.current = "Home";
      }
    };
    checkUser();
  }, []);

  const goNext = () => {
    if (hasNavigated.current) return;
    hasNavigated.current = true;
    navigation.replace(nextScreen.current);
  };

  // Compte à rebours lancé une seule fois, dès que le GIF est affiché
  const lancer = () => {
    if (timer.current) return;
    timer.current = setTimeout(goNext, DUREE_MS);
  };

  useEffect(() => {
    const attente = setTimeout(lancer, ATTENTE_CHARGEMENT_MAX_MS);
    return () => {
      clearTimeout(attente);
      if (timer.current) clearTimeout(timer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <View style={styles.container}>
      <Image
        source={INTRO}
        style={zoneStyle}
        resizeMode="stretch"
        fadeDuration={0}
        onLoad={lancer}
        onError={lancer}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BG,
  },
});
