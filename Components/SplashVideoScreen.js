import React, { useEffect, useState } from "react";
import { View, StyleSheet } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Video, ResizeMode } from "expo-av";

export default function SplashVideoScreen({ navigation }) {
  const [nextScreen, setNextScreen] = useState("Home");

  useEffect(() => {
    const checkUser = async () => {
      try {
        const user = await AsyncStorage.getItem("user");

        if (user) {
          setNextScreen("Dashboard");
        } else {
          setNextScreen("Home");
        }
      } catch (error) {
        console.log(error);
        setNextScreen("Home");
      }
    };

    checkUser();
  }, []);

  return (
    <View style={styles.container}>
      <Video
        source={require("../assets/videos/SeveYourSpaceGIF.mp4")}
        style={styles.video}
        resizeMode={ResizeMode.COVER}
        shouldPlay
        isLooping={false}
        onPlaybackStatusUpdate={(status) => {
          if (status.didJustFinish) {
            navigation.replace(nextScreen);
          }
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  video: {
    flex: 1,
  },
});
