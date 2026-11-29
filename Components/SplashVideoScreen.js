import React, { useEffect, useRef } from "react";
import { View, StyleSheet } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useVideoPlayer, VideoView } from "expo-video";

export default function SplashVideoScreen({ navigation }) {
  // useRef : la valeur reste à jour dans le listener sans le recréer
  const nextScreen = useRef("Home");
  const hasNavigated = useRef(false);

  const player = useVideoPlayer(
    require("../assets/videos/SeveYourSpaceGIF.mp4"),
    (p) => {
      p.loop = false;
      p.play();
    },
  );

  useEffect(() => {
    const checkUser = async () => {
      try {
        const user = await AsyncStorage.getItem("user");
        nextScreen.current = user ? "Dashboard" : "Home";
      } catch (error) {
        console.log(error);
        nextScreen.current = "Home";
      }
    };

    checkUser();
  }, []);

  useEffect(() => {
    const goNext = () => {
      if (hasNavigated.current) return;
      hasNavigated.current = true;
      navigation.replace(nextScreen.current);
    };

    const endSub = player.addListener("playToEnd", goNext);
    // Sécurité : si la vidéo ne peut pas se lire, on ne bloque pas l'app
    const statusSub = player.addListener("statusChange", ({ status }) => {
      if (status === "error") goNext();
    });

    // Filet de sécurité : la vidéo dure ~4 s ; si "playToEnd" n'arrive pas
    // (certains appareils / builds), on passe quand même à la suite.
    const timer = setTimeout(goNext, 6000);

    return () => {
      endSub.remove();
      statusSub.remove();
      clearTimeout(timer);
    };
  }, [player, navigation]);

  return (
    <View style={styles.container}>
      <VideoView
        player={player}
        style={styles.video}
        contentFit="cover"
        nativeControls={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  video: {
    flex: 1,
  },
});
