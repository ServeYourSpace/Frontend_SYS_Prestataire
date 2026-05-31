import React, { useEffect, useRef } from "react";
import { View, Text, StyleSheet, Animated } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export const ToastConfig = {
  success: ({ text1, text2 }) => (
    <ServeYourSpaceToast type="success" text1={text1} text2={text2} />
  ),
  error: ({ text1, text2 }) => (
    <ServeYourSpaceToast type="error" text1={text1} text2={text2} />
  ),
  violet: ({ text1, text2 }) => (
    <ServeYourSpaceToast type="violet" text1={text1} text2={text2} />
  ),
};

const bandColors = {
  success: "#28a745",
  error: "#dc3545",
  violet: "#5E17EB",
};

const ServeYourSpaceToast = ({ type, text1, text2 }) => {
  const slideAnim = useRef(new Animated.Value(-300)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 400,
      useNativeDriver: true,
    }).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, []);

  return (
    <Animated.View
      style={[styles.container, { transform: [{ translateX: slideAnim }] }]}
    >
      {/* Bande gauche qui change selon type */}
      <View style={[styles.leftBand, { backgroundColor: bandColors[type] }]} />

      {/* Rectangle violet ServeYourSpace */}
      <View style={styles.toastBody}>
        <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
          <Ionicons
            name={type === "error" ? "alert-circle" : "checkmark-circle"}
            size={26}
            color="#fff"
            style={styles.icon}
          />
        </Animated.View>

        <View style={styles.textContainer}>
          <Text style={styles.text}>{text1}</Text>
          {text2 ? <Text style={styles.subText}>{text2}</Text> : null}
        </View>
      </View>

      {/* Bande droite fixe violette ServeYourSpace */}
      <View style={styles.rightBand} />
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 12,
    overflow: "hidden",
    elevation: 6,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 6,
  },
  leftBand: {
    width: 8,
    borderTopLeftRadius: 12,
    borderBottomLeftRadius: 12,
  },
  rightBand: {
    width: 8,
    backgroundColor: "#5E17EB", // ServeYourSpace violet fixe
    borderTopRightRadius: 12,
    borderBottomRightRadius: 12,
  },
  toastBody: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: "#5E17EB", // Rectangle violet fixe
  },
  icon: {
    marginRight: 12,
    textShadowColor: "rgba(0,0,0,0.2)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  textContainer: {
    flex: 1,
  },
  text: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
  },
  subText: {
    color: "#fff",
    fontWeight: "400",
    fontSize: 14,
    marginTop: 2,
    opacity: 0.85,
  },
});
