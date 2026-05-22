import React, { useEffect, useRef } from "react";
import { Animated, Text, View, TouchableOpacity, StyleSheet, Dimensions } from "react-native";
import { Ionicons } from "@expo/vector-icons";

const { height } = Dimensions.get("window");

const NotificationToast = ({ notification, onHide }) => {
  const translateY = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const progressWidth = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(translateY, {
        toValue: -(height - 100),
        useNativeDriver: true,
        tension: 80,
        friction: 10,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();

    Animated.timing(progressWidth, {
      toValue: 0,
      duration: 4000,
      useNativeDriver: false,
    }).start();

    const timer = setTimeout(() => dismiss(), 4000);
    return () => clearTimeout(timer);
  }, []);

  const dismiss = () => {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: -(height + 100),
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start(() => onHide());
  };

  return (
    <Animated.View style={[styles.container, { transform: [{ translateY }], opacity }]}>
      <View style={styles.content}>
        <View style={styles.iconBox}>
          <Ionicons name="notifications" size={20} color="#fff" />
        </View>
        <View style={styles.textBox}>
          <Text style={styles.title} numberOfLines={1}>{notification.titre}</Text>
          <Text style={styles.message} numberOfLines={1}>{notification.contenu}</Text>
        </View>
        <TouchableOpacity onPress={dismiss} style={styles.closeBtn}>
          <Ionicons name="close" size={18} color="#aaa" />
        </TouchableOpacity>
      </View>
      {/* CORRECTION ICI : Remplacement de div par View */}
      <View style={styles.progressBg}>
        <Animated.View style={[styles.progressBar, {
          width: progressWidth.interpolate({
            inputRange: [0, 1],
            outputRange: ["0%", "100%"],
          }),
        }]} />
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 0,
    left: 16,
    right: 16,
    zIndex: 9999,
    backgroundColor: "#fff",
    borderRadius: 16,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 10,
    overflow: "hidden",
    borderWidth: 0.5,
    borderColor: "#e5e5e5",
  },
  content: { flexDirection: "row", alignItems: "center", padding: 14, gap: 12 },
  iconBox: { width: 40, height: 40, borderRadius: 12, backgroundColor: "#8a47fa", justifyContent: "center", alignItems: "center" },
  textBox: { flex: 1 },
  title: { fontSize: 14, fontWeight: "600", color: "#1A1A1A", marginBottom: 2 },
  message: { fontSize: 12, color: "#888" },
  closeBtn: { padding: 4 },
  progressBg: { height: 3, backgroundColor: "#f0f0f0" },
  progressBar: { height: 3, backgroundColor: "#8a47fa", borderRadius: 2 },
});

export default NotificationToast;