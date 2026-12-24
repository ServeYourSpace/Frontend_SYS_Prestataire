import React, { useCallback, useEffect, useRef, useState } from "react";
import { View, StyleSheet, Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useVideoPlayer, VideoView } from "expo-video";
import { tokenExpire, viderSession } from "../utils/session";

// La vidéo dure ~4 s. Quoi qu'il arrive (vidéo qui ne démarre pas, qui
// reste figée, événement "playToEnd" jamais reçu), on passe à la suite
// au bout de ce délai.
const DELAI_MAX_MS = 5500;

export default function SplashVideoScreen({ navigation }) {
  // useRef : la valeur reste à jour dans les listeners sans les recréer
  const nextScreen = useRef("Home");
  const hasNavigated = useRef(false);
  // Une fois l'intro finie, on retire la VideoView de l'écran AVANT de
  // naviguer : sur Android une surface vidéo peut sinon rester affichée
  // (image figée) par-dessus l'écran suivant.
  const [finished, setFinished] = useState(false);

  const player = useVideoPlayer(
    require("../assets/videos/SeveYourSpaceGIF.mp4"),
    (p) => {
      p.loop = false;
      p.muted = true;
      // Ne jamais couper la musique de l'utilisateur (Spotify, YouTube…) :
      // l'intro n'a pas de son, elle se mélange aux autres sons du téléphone.
      p.audioMixingMode = "mixWithOthers";
      try {
        p.play();
      } catch (e) {
        console.log("intro: lecture impossible", e?.message || e);
      }
    },
  );

  const goNext = useCallback(() => {
    if (hasNavigated.current) return;
    hasNavigated.current = true;
    try {
      player.pause();
    } catch (e) {
      // lecteur déjà libéré : rien à faire
    }
    setFinished(true);
  }, [player]);

  // Navigation une fois la VideoView retirée de l'écran
  useEffect(() => {
    if (!finished) return;
    navigation.replace(nextScreen.current);
  }, [finished, navigation]);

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
    const subs = [];
    try {
      subs.push(player.addListener("playToEnd", goNext));
      // Si la vidéo ne peut pas se lire, on ne bloque pas l'app
      subs.push(
        player.addListener("statusChange", ({ status }) => {
          if (status === "error") goNext();
        }),
      );
    } catch (e) {
      console.log("intro: écoute du lecteur impossible", e?.message || e);
    }

    const timer = setTimeout(goNext, DELAI_MAX_MS);

    return () => {
      subs.forEach((s) => s?.remove?.());
      clearTimeout(timer);
    };
  }, [player, goNext]);

  return (
    <View style={styles.container}>
      {!finished && (
        <VideoView
          player={player}
          style={styles.video}
          contentFit="cover"
          nativeControls={false}
          // TextureView : la vidéo fait partie de l'écran comme une image et
          // disparaît bien quand on le quitte (la SurfaceView par défaut peut
          // rester figée par-dessus sur certains Android en build release).
          surfaceType={Platform.OS === "android" ? "textureView" : undefined}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#5E17EB",
  },
  video: {
    flex: 1,
  },
});
