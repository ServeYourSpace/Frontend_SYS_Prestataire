import React, { useEffect, useRef } from "react";
import {
  View,
  Image,
  Animated,
  Easing,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { tokenExpire, viderSession } from "../utils/session";

/**
 * Intro animée « S » -> « SERVE YOUR SPACE ».
 *
 * Avant : une vidéo MP4 lue avec expo-video. Dans l'APK release elle restait
 * figée sur la 1re image (OK dans Expo Go), et le lecteur pouvait couper la
 * musique de l'utilisateur. On rejoue maintenant la même animation en
 * React Native pur (images découpées dans la vidéo + Animated) : pas de
 * lecteur vidéo, pas de son, rien qui puisse rester bloqué.
 *
 * Les positions sont celles de la vidéo d'origine (1080 x 1920), mises à
 * l'échelle de l'écran comme un "cover".
 */

const VIDEO_W = 1080;
const VIDEO_H = 1920;
const BG = "#5E15EA"; // violet de la vidéo

// Découpes (en pixels de la vidéo) : x, y, largeur, hauteur
const PARTS = {
  s: { src: require("../assets/intro/s.png"), x: 338, y: 752, w: 86, h: 112 },
  erve: { src: require("../assets/intro/erve.png"), x: 424, y: 752, w: 314, h: 112 },
  your: { src: require("../assets/intro/your.png"), x: 334, y: 866, w: 408, h: 110 },
  space: { src: require("../assets/intro/space.png"), x: 334, y: 978, w: 408, h: 112 },
};
// Au début le « S » est centré, puis il glisse à sa place dans « SERVE »
const S_DEPART = 164;

const DUREE_TOTALE_MS = 4000;

export default function SplashVideoScreen({ navigation }) {
  const nextScreen = useRef("Home");
  const hasNavigated = useRef(false);
  const { width: W, height: H } = useWindowDimensions();

  const k = Math.max(W / VIDEO_W, H / VIDEO_H);
  const stageLeft = (W - VIDEO_W * k) / 2;
  const stageTop = (H - VIDEO_H * k) / 2;

  const sX = useRef(new Animated.Value(S_DEPART * k)).current;
  const reveal = {
    erve: useRef(new Animated.Value(0)).current,
    your: useRef(new Animated.Value(0)).current,
    space: useRef(new Animated.Value(0)).current,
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

  useEffect(() => {
    const apparition = (v, duration) =>
      Animated.timing(v, {
        toValue: 1,
        duration,
        easing: Easing.linear,
        useNativeDriver: true,
      });

    const anim = Animated.sequence([
      Animated.delay(1200),
      Animated.parallel([
        Animated.timing(sX, {
          toValue: 0,
          duration: 450,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.sequence([Animated.delay(150), apparition(reveal.erve, 600)]),
        Animated.sequence([Animated.delay(550), apparition(reveal.your, 600)]),
        Animated.sequence([Animated.delay(950), apparition(reveal.space, 700)]),
      ]),
    ]);
    anim.start();

    const goNext = () => {
      if (hasNavigated.current) return;
      hasNavigated.current = true;
      navigation.replace(nextScreen.current);
    };
    const timer = setTimeout(goNext, DUREE_TOTALE_MS);

    return () => {
      anim.stop();
      clearTimeout(timer);
    };
  }, [navigation]);

  const place = (p) => ({
    position: "absolute",
    left: stageLeft + p.x * k,
    top: stageTop + p.y * k,
    width: p.w * k,
    height: p.h * k,
  });

  // Une ligne de texte qui apparaît de gauche à droite : un cache violet
  // glisse vers la droite et découvre les lettres (comme dans la vidéo).
  const ligne = (part, value) => {
    const w = part.w * k;
    return (
      <View style={[place(part), styles.clip]}>
        <Animated.Image
          source={part.src}
          style={[
            styles.img,
            { opacity: value.interpolate({ inputRange: [0, 0.15, 1], outputRange: [0, 1, 1] }) },
          ]}
          fadeDuration={0}
        />
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            styles.cache,
            {
              transform: [
                { translateX: value.interpolate({ inputRange: [0, 1], outputRange: [0, w] }) },
              ],
            },
          ]}
        />
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {ligne(PARTS.erve, reveal.erve)}
      {ligne(PARTS.your, reveal.your)}
      {ligne(PARTS.space, reveal.space)}
      <Animated.View style={[place(PARTS.s), { transform: [{ translateX: sX }] }]}>
        <Image source={PARTS.s.src} style={styles.img} fadeDuration={0} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BG,
  },
  clip: {
    overflow: "hidden",
  },
  img: {
    width: "100%",
    height: "100%",
    resizeMode: "contain",
  },
  cache: {
    backgroundColor: BG,
  },
});
