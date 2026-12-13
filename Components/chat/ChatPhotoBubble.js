import React, { useState } from "react";
import { View, Image, TouchableOpacity, ActivityIndicator, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { sourcePhotoChat } from "../../utils/chatPhotos";

/**
 * Photo d'un message du chat. Un appui l'ouvre en grand (onZoom(source)).
 */
export default function ChatPhotoBubble({ conversationId, photoId, token, onZoom, colors }) {
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState(false);
  const source = sourcePhotoChat(conversationId, photoId, token);

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={() => !erreur && onZoom?.(source)}
      style={[styles.cadre, { backgroundColor: colors?.surfaceAlt || "#EEE" }]}
    >
      {token ? (
        <Image
          source={source}
          style={styles.image}
          resizeMode="cover"
          onLoadEnd={() => setChargement(false)}
          onError={() => {
            setErreur(true);
            setChargement(false);
          }}
        />
      ) : null}
      {chargement && !erreur ? (
        <View style={styles.centre}>
          <ActivityIndicator color={colors?.purple || "#5B17EB"} />
        </View>
      ) : null}
      {erreur ? (
        <View style={styles.centre}>
          <Ionicons name="image-outline" size={28} color={colors?.textMuted || "#999"} />
        </View>
      ) : null}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  cadre: { width: 210, height: 210, borderRadius: 16, overflow: "hidden" },
  image: { width: "100%", height: "100%" },
  centre: { ...StyleSheet.absoluteFillObject, alignItems: "center", justifyContent: "center" },
});
