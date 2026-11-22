import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Animated,
} from "react-native";
import { useTranslation } from "react-i18next";
import useAppTheme from "../Features/theme/Useapptheme";

const AddAnotherServicePopUp = ({ visible, onAddAnother, onContinue }) => {
  const { t } = useTranslation();
  const { colors, isDark } = useAppTheme();
  const [countdown, setCountdown] = useState(5);
  const maxTime = 5;

  const progressAnim = useRef(new Animated.Value(0)).current;
  const textColorAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) return;

    let time = maxTime;
    setCountdown(time);

    // reset animations SAFE
    progressAnim.stopAnimation();
    textColorAnim.stopAnimation();

    progressAnim.setValue(0);
    textColorAnim.setValue(0);

    // progress animation
    Animated.timing(progressAnim, {
      toValue: 1,
      duration: maxTime * 1000,
      useNativeDriver: false,
    }).start();

    // text color animation
    Animated.timing(textColorAnim, {
      toValue: 1,
      duration: maxTime * 1000,
      useNativeDriver: false,
    }).start();

    const interval = setInterval(() => {
      time -= 1;
      setCountdown(time);

      if (time <= 0) {
        clearInterval(interval);
        onContinue();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [visible]);

  // interpolations
  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"],
  });

  const textColor = textColorAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [colors.purple, "#fff"],
  });

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View
        style={[
          styles.overlay,
          { backgroundColor: isDark ? "rgba(0,0,0,0.75)" : "rgba(0,0,0,0.6)" },
        ]}
      >
        <View style={[styles.popup, { backgroundColor: colors.surface }]}>
          <Text style={[styles.title, { color: colors.purple }]}>
            {t("addServicePopup.title")}
          </Text>

          {/* BTN 1 */}
          <TouchableOpacity
            style={[styles.btn, { backgroundColor: colors.purple }]}
            onPress={onAddAnother}
          >
            <Text style={styles.text}>{t("addServicePopup.addAnother")}</Text>
          </TouchableOpacity>

          {/* BTN 2 */}
          <TouchableOpacity
            style={[styles.btnContinue, { backgroundColor: colors.surfaceAlt }]}
            onPress={onContinue}
          >
            {/* progress */}
            <Animated.View
              style={[
                styles.progressFill,
                { width: progressWidth, backgroundColor: colors.purple },
              ]}
            />

            {/* animated text */}
            <Animated.Text style={[styles.textContinue, { color: textColor }]}>
              {countdown > 0
                ? t("addServicePopup.continueWithCountdown", { countdown })
                : t("addServicePopup.continue")}
            </Animated.Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

export default AddAnotherServicePopUp;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  popup: {
    width: "85%",
    borderRadius: 20,
    padding: 20,
    alignItems: "center",
  },

  title: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 15,
  },

  btn: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
    marginTop: 10,
    width: "100%",
    alignItems: "center",
  },

  btnContinue: {
    marginTop: 12,
    width: "100%",
    height: 55,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },

  text: {
    color: "#fff",
    fontWeight: "bold",
  },

  textContinue: {
    fontWeight: "bold",
    position: "absolute",
  },

  progressFill: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
  },
});
