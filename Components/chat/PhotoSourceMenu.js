import React, { useEffect, useRef } from "react";
import { View, Text, TouchableOpacity, Pressable, Animated, StyleSheet, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";

/**
 * Petit menu au-dessus du champ de saisie du chat : « Appareil photo » / « Galerie ».
 * Aux couleurs de l'app (clair/sombre). Un appui à côté le ferme.
 */
export default function PhotoSourceMenu({ visible, onClose, onCamera, onGallery, colors, isDark, t }) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: visible ? 1 : 0,
      duration: 160,
      useNativeDriver: true,
    }).start();
  }, [visible]);

  if (!visible) return null;

  const options = [
    onCamera && { key: "camera", icon: "camera-outline", label: t("messages.photoCamera"), onPress: onCamera },
    onGallery && { key: "gallery", icon: "images-outline", label: t("messages.photoLibrary"), onPress: onGallery },
  ].filter(Boolean);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
      <Animated.View
        style={[
          styles.carte,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            shadowOpacity: isDark ? 0.5 : 0.15,
            opacity: anim,
            transform: [
              { translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) },
              { scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1] }) },
            ],
          },
        ]}
      >
        {options.map((o, i) => (
          <TouchableOpacity
            key={o.key}
            style={[styles.ligne, i > 0 && { borderTopWidth: 1, borderTopColor: colors.border }]}
            activeOpacity={0.7}
            onPress={() => {
              onClose();
              o.onPress();
            }}
          >
            <View style={[styles.icone, { backgroundColor: isDark ? "rgba(139,92,246,0.18)" : "rgba(91,23,235,0.08)" }]}>
              <Ionicons name={o.icon} size={20} color={colors.purple} />
            </View>
            <Text style={[styles.texte, { color: colors.text }]}>{o.label}</Text>
          </TouchableOpacity>
        ))}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  carte: {
    position: "absolute",
    left: 12,
    bottom: Platform.OS === "ios" ? 86 : 72,
    minWidth: 230,
    borderRadius: 22,
    borderWidth: 1,
    paddingVertical: 6,
    shadowColor: "#000",
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 6 },
    elevation: 12,
  },
  ligne: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  icone: { width: 38, height: 38, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  texte: { fontSize: 15, fontWeight: "600" },
});
