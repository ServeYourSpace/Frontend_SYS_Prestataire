import React from "react";
import { View, StyleSheet } from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useSelector } from "react-redux";
import ChatPrestataireSide from "./ChatPrestateurSide";
import useAppTheme from "../Features/theme/Useapptheme";

/**
 * Ouvre une conversation depuis l'écran "Messages" (historique).
 * Params : conversationId, otherUserName, otherUserImage, closed.
 * Si closed = true (mission terminée), le fil est en lecture seule.
 */
export default function ConversationScreen() {
  const navigation = useNavigation();
  const { params = {} } = useRoute();
  const { colors } = useAppTheme();
  const senderId = useSelector((state) => state.user.userInfos?.idUtilisateur);
  const name = params.otherUserName || "Client";

  return (
    <View style={[styles.fill, { backgroundColor: colors.background }]}>
      <ChatPrestataireSide
        visible
        onClose={() => navigation.goBack()}
        conversationId={params.conversationId}
        senderId={senderId}
        otherUserName={name}
        otherUserAvatar={params.otherUserImage || null}
        otherUserInitial={name.charAt(0).toUpperCase()}
        readOnly={!!params.closed}
      />
    </View>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
