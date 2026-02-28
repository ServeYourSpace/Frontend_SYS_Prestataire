// ServiBot.js
import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Easing,
  TouchableOpacity,
} from "react-native";
import LottieView from "lottie-react-native";
import { useNavigation } from "@react-navigation/native";

const messages = [
  "Salut ! Comment puis-je vous aider ?",
  "Besoin d'un prestataire ?",
  "Je peux vous guider dans votre tableau de bord !",
  "N'hésitez pas à me poser une question !",
];

export default function ServiBot({ onMessageClick }) {
  const [currentMessage, setCurrentMessage] = useState(messages[0]);
  const [showEffect, setShowEffect] = useState(false);
  const [clicked, setClicked] = useState(false); // Etat robot cliqué ou pas
  const nagivate = useNavigation();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(-45)).current;
  const translateAnim = useRef(new Animated.Value(0)).current; // pour animation translation

  // Timer pour remettre l'état non cliqué après 20 sec
  useEffect(() => {
    let timeout;
    if (clicked) {
      timeout = setTimeout(() => {
        setClicked(false);
        animateRobot(false);
      }, 20000);
    }
    return () => clearTimeout(timeout);
  }, [clicked]);

  useEffect(() => {
    const interval = setInterval(() => {
      const nextMessage = messages[Math.floor(Math.random() * messages.length)];
      setCurrentMessage(nextMessage);

      fadeAnim.setValue(0);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
        easing: Easing.out(Easing.ease),
      }).start();

      setShowEffect(true);
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  const handlePressRobot = () => {
    setClicked(true);
    animateRobot(true);

    // 🚀 Redirection vers la page du chatbot
    nagivate.navigate("ServiBotPage");
  };

  const animateRobot = (isClicked) => {
    // Rotation robot
    Animated.timing(rotateAnim, {
      toValue: isClicked ? 0 : -45,
      duration: 500,
      useNativeDriver: true,
      easing: Easing.out(Easing.ease),
    }).start();

    // Translation bulle et robot
    Animated.timing(translateAnim, {
      toValue: isClicked ? 1 : 0, // 1 pour cliqué, 0 pour non cliqué
      duration: 500,
      useNativeDriver: true,
      easing: Easing.inOut(Easing.ease),
    }).start();
  };

  const rotate = rotateAnim.interpolate({
    inputRange: [-360, 360],
    outputRange: ["-360deg", "360deg"],
  });

  // Interpolation pour translateY (bulle)
  const translateY = translateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -30], // déplace la bulle de 30 vers le haut quand cliqué
  });

  return (
    <View
      style={[clicked ? styles.containerNotClicked : styles.containerClicked]}
    >
      {/* Robot */}
      <TouchableOpacity onPress={handlePressRobot} activeOpacity={0.9}>
        <Animated.View
          style={{ transform: [{ rotate }, { translateY }] }} // animation ajoutée ici
        >
          <LottieView
            source={require("../assets/lotties/RobotOne.json")}
            autoPlay
            loop
            style={styles.lottie}
          />
        </Animated.View>
      </TouchableOpacity>

      {/* Message flottant selon état cliqué */}
      <TouchableOpacity
        onPress={() => setShowEffect(false)}
        activeOpacity={0.8}
      >
        <Animated.View
          style={[
            clicked
              ? styles.messageBubbleRobotOut
              : styles.messageBubbleRobotIn,
            { opacity: fadeAnim, transform: [{ translateY }] }, // translation ajoutée
          ]}
        >
          <Text style={styles.messageText}>{currentMessage}</Text>
        </Animated.View>
      </TouchableOpacity>

      {/* Effet optionnel */}
      {showEffect && (
        <Animated.View style={[styles.effect, { opacity: fadeAnim }]} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  containerNotClicked: {
    position: "absolute",
    bottom: 10,
    right: 5,
    alignItems: "flex-end",
    zIndex: 999,
  },
  containerClicked: {
    position: "absolute",
    bottom: 40,
    right: -55,
    alignItems: "flex-end",
    zIndex: 999,
  },
  lottie: {
    width: 130,
    height: 130,
  },
  messageBubbleRobotOut: {
    position: "absolute",
    bottom: 100,
    right: 90,
    backgroundColor: "#8f48ff",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    maxWidth: 200,
    shadowColor: "#8f48ff",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 6,
    elevation: 6,
  },
  messageBubbleRobotIn: {
    position: "absolute",
    bottom: 100,
    right: 120,
    backgroundColor: "#8f48ff",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    maxWidth: 200,
    shadowColor: "#8f48ff",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 6,
    elevation: 6,
  },
  messageText: {
    color: "#fff",
    fontWeight: "bold",
    textAlign: "left",
  },
  effect: {
    position: "absolute",
    width: 150,
    height: 150,
    borderRadius: 90,
    backgroundColor: "rgba(143, 72, 255, 0.2)",
    bottom: 0,
    zIndex: -1,
  },
});
