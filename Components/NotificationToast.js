import React, { useEffect, useRef } from "react";
import {
  Animated,
  Text,
  View,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import useAppTheme from "../Features/theme/Useapptheme";
import { useTranslation } from "react-i18next";
import { notifTitle, notifText } from "../utils/backendText";

const { height } = Dimensions.get("window");

const NotificationToast = ({ notification, onHide }) => {
  const { colors } = useAppTheme();
  const { t } = useTranslation();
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
    <Animated.View
      style={[
        styles.container,
        {
          transform: [{ translateY }],
          opacity,
          backgroundColor: colors.surface,
          borderColor: colors.border,
        },
      ]}
    >
      <View style={styles.content}>
        <View style={[styles.iconBox, { backgroundColor: colors.notifBg }]}>
          <Ionicons name="notifications" size={20} color="#fff" />
        </View>
        <View style={styles.textBox}>
          <Text
            style={[styles.title, { color: colors.text }]}
            numberOfLines={1}
          >
            {notifTitle(t, notification)}
          </Text>
          <Text
            style={[styles.message, { color: colors.textSecondary }]}
            numberOfLines={1}
          >
            {notifText(t, notification)}
          </Text>
        </View>
        <TouchableOpacity onPress={dismiss} style={styles.closeBtn}>
          <Ionicons name="close" size={18} color={colors.textMuted} />
        </TouchableOpacity>
      </View>
      <View style={[styles.progressBg, { backgroundColor: colors.surfaceAlt }]}>
        <Animated.View
          style={[
            styles.progressBar,
            { backgroundColor: colors.notifBg },
            {
              width: progressWidth.interpolate({
                inputRange: [0, 1],
                outputRange: ["0%", "100%"],
              }),
            },
          ]}
        />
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
    borderRadius: 16,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 10,
    overflow: "hidden",
    borderWidth: 0.5,
  },
  content: { flexDirection: "row", alignItems: "center", padding: 14, gap: 12 },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  textBox: { flex: 1 },
  title: { fontSize: 14, fontWeight: "600", marginBottom: 2 },
  message: { fontSize: 12 },
  closeBtn: { padding: 4 },
  progressBg: { height: 3 },
  progressBar: { height: 3, borderRadius: 2 },
});

export default NotificationToast;
