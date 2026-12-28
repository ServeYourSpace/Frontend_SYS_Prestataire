import React, { useEffect, useRef } from "react";
import {
  View,
  Animated,
  Easing,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { tokenExpire, viderSession } from "../utils/session";
import { FRAMES, FRAME_COUNT } from "../assets/intro/frames";

/**
 * Intro « S » -> « SERVE YOUR SPACE ».
 *
 * C'est la vraie vidéo d'intro, rejouée image par image : les images sont
 * découpées dans la vidéo (autour du logo, fond transparent) et une seule
 * est visible à la fois. Pas de lecteur vidéo : dans l'APK release,
 * expo-video restait figé sur la 1re image et pouvait couper la musique de
 * l'utilisateur. Ici rien ne peut se figer et il n'y a aucun son.
 *
 * Positions en pixels de la vidéo d'origine (1080 x 1920), mises à
 * l'échelle de l'écran comme un "cover".
 */

const VIDEO_W = 1080;
const VIDEO_H = 1920;
const FPS = 30;
const BG = "#5E15EA"; // violet de la vidéo

// Zone découpée dans la vidéo (là où le logo s'anime)
const ZONE = { x: 328, y: 748, w: 420, h: 350 };

const DUREE_MS = Math.round((FRAME_COUNT / FPS) * 1000);
// Si les images tardent à se charger, on démarre quand même
const ATTENTE_CHARGEMENT_MAX_MS = 1200;

export default function SplashVideoScreen({ navigation }) {
  const nextScreen = useRef("Home");
  const hasNavigated = useRef(false);
  const started = useRef(false);
  const loaded = useRef(0);
  const { width: W, height: H } = useWindowDimensions();

  // Numéro de l'image vidéo en cours (0 -> FRAME_COUNT)
  const progress = useRef(new Animated.Value(0)).current;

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

  const start = () => {
    if (started.current) return;
    started.current = true;
    Animated.timing(progress, {
      toValue: FRAME_COUNT,
      duration: DUREE_MS,
      easing: Easing.linear,
      useNativeDriver: true,
    }).start(() => goNext());
  };

  useEffect(() => {
    const attente = setTimeout(start, ATTENTE_CHARGEMENT_MAX_MS);
    // Filet de sécurité : on ne reste jamais bloqué sur l'intro
    const secours = setTimeout(goNext, ATTENTE_CHARGEMENT_MAX_MS + DUREE_MS + 1500);
    return () => {
      clearTimeout(attente);
      clearTimeout(secours);
      progress.stopAnimation();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onLoad = () => {
    loaded.current += 1;
    if (loaded.current >= FRAMES.length) start();
  };

  return (
    <View style={styles.container}>
      <View style={zoneStyle}>
        {FRAMES.map((f, i) => {
          const debut = f.start;
          const fin = i + 1 < FRAMES.length ? FRAMES[i + 1].start : FRAME_COUNT + 1;
          // Visible seulement entre son début et le début de l'image suivante
          const opacity =
            i === 0
              ? progress.interpolate({
                  inputRange: [fin - 0.001, fin],
                  outputRange: [1, 0],
                  extrapolate: "clamp",
                })
              : progress.interpolate({
                  inputRange: [debut - 0.001, debut, fin - 0.001, fin],
                  outputRange: [0, 1, 1, 0],
                  extrapolate: "clamp",
                });
          return (
            <Animated.Image
              key={debut}
              source={f.src}
              onLoad={onLoad}
              onError={onLoad}
              fadeDuration={0}
              style={[styles.frame, { opacity }]}
            />
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BG,
  },
  frame: {
    ...StyleSheet.absoluteFillObject,
    width: "100%",
    height: "100%",
    resizeMode: "stretch",
  },
});
