import React, { useEffect, useRef } from "react";
import { View, Animated, StyleSheet } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";

export default function LoadingPage() {
  const rotation = useRef(new Animated.Value(0)).current;
  const navigation = useNavigation();

  useEffect(() => {
    Animated.loop(
      Animated.timing(rotation, {
        toValue: 1,
        duration: 3000,
        useNativeDriver: true,
      }),
    ).start();

    const checkUser = async () => {
      try {
        const token = await AsyncStorage.getItem("token");
        // console.log("Token existant :", token);

        // Redirection selon token
        if (token) {
          navigation.replace("Dashboard");
        } else {
          navigation.replace("Home");
        }
      } catch (error) {
        console.error("Erreur vérification token :", error);
        navigation.replace("Home");
      }
    };

    checkUser();
  }, [navigation]);

  const rotateInterpolate = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  return (
    <View style={styles.container}>
      <Animated.Image
        source={require("../assets/images/ServiGOlogo.png")}
        style={[styles.image, { transform: [{ rotate: rotateInterpolate }] }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#5E17EB",
  },
  image: { width: 300, height: 300 },
});
