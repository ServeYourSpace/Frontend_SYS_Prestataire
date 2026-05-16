import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Animated,
} from "react-native";

const AddAnotherServicePopUp = ({ visible, onAddAnother, onContinue }) => {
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
    outputRange: ["#8a47fa", "#fff"],
  });

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.popup}>
          <Text style={styles.title}>Service ajouté avec succès </Text>

          {/* BTN 1 */}
          <TouchableOpacity style={styles.btn} onPress={onAddAnother}>
            <Text style={styles.text}>Ajouter un autre service</Text>
          </TouchableOpacity>

          {/* BTN 2 */}
          <TouchableOpacity style={styles.btnContinue} onPress={onContinue}>
            {/* progress */}
            <Animated.View
              style={[styles.progressFill, { width: progressWidth }]}
            />

            {/* animated text */}
            <Animated.Text style={[styles.textContinue, { color: textColor }]}>
              {countdown > 0 ? `Continuer (${countdown}s)` : "Continuer"}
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
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
  },

  popup: {
    width: "85%",
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
    alignItems: "center",
  },

  title: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 15,
    color: "#8a47fa",
  },

  btn: {
    backgroundColor: "#8a47fa",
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
    backgroundColor: "#EDE9FE",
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
    backgroundColor: "#8a47fa",
  },
});
