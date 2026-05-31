import React, { useState, useEffect, useRef } from "react";
import {
  View,
  StyleSheet,
  Image,
  TouchableOpacity,
  FlatList,
  Text,
} from "react-native";
import LottieView from "lottie-react-native";
import { Ionicons } from "@expo/vector-icons";
import SuggestionBotton from "../Components/SuggestionBotton";
import ServibotInputText from "../Components/ServibotInputText";
import { useDispatch, useSelector } from "react-redux";
import { sendMessageToBot } from "../Features/serviBot/serviBotSlice";
import { useNavigation } from "@react-navigation/native";
import { TypingText } from "../Components";
import TypeWriter from "react-native-typewriter";

export default function ServiBotPage() {
  const dispatch = useDispatch();
  const { messages } = useSelector((state) => state.serviBot);
  const flatListRef = useRef(null);
  const [botTyping, setBotTyping] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [showSRobot, setShowSRobot] = useState(true);
  const [showScrollDown, setShowScrollDown] = useState(false);

  const navigation = useNavigation();

  useEffect(() => {
    if (messages.length > 0) {
      setShowSuggestions(false);
      setShowSRobot(false);
    }
  }, [messages]);

  const handleSendMessage = (message) => {
    if (!message.trim()) return;

    setShowSuggestions(false);
    setShowSRobot(false);

    setBotTyping(true); // le bot commence à écrire

    dispatch(sendMessageToBot(message)).then(() => {
      setBotTyping(false); // réponse reçue
    });
  };

  const scrollToBottom = (animated = true) => {
    flatListRef.current?.scrollToEnd({ animated });
  };
  useEffect(() => {
    scrollToBottom(true);
  }, [messages]);
  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.navigate("Dashboard")}
        >
          <Ionicons name="arrow-back" size={26} color="#5E17EB" />
        </TouchableOpacity>

        <Image
          source={require("../assets/images/SyS_Logo.png")}
          style={styles.logo}
          resizeMode="contain"
        />
      </View>

      {/* CONTENT */}
      <View style={styles.content}>
        {showSRobot && (
          <View style={styles.robotWrapper}>
            <Image
              source={require("../assets/gradientBgServiBot.png")}
              style={styles.bgGradient}
              resizeMode="contain"
            />
            <LottieView
              source={require("../assets/lotties/RobotOne.json")}
              autoPlay
              loop
              style={styles.robot}
            />
          </View>
        )}

        <Text style={showSRobot ? styles.title : styles.title2}>
          <Text style={styles.underline}>S</Text>ervi
          <Text style={styles.underline}>B</Text>ot
        </Text>

        {/* CHAT */}
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => {
            const isUser = item.from === "user";

            // Récupération sécurisée du texte
            const messageText = String(item?.text ?? "");

            return (
              <View
                style={[
                  styles.messageWrapper,
                  isUser ? styles.alignRight : styles.alignLeft,
                ]}
              >
                <View
                  style={[
                    styles.messageBubble,
                    isUser ? styles.userBubble : styles.botBubble,
                  ]}
                >
                  {isUser ? (
                    <Text style={styles.userText}>{messageText}</Text>
                  ) : messageText ? (
                    <TypeWriter
                      typing={1} // commence l'animation
                      maxDelay={50} // vitesse de frappe (ms par caractère)
                      initialDelay={100} // délai avant de commencer
                      style={styles.botText}
                    >
                      {messageText}
                    </TypeWriter>
                  ) : null}
                </View>
              </View>
            );
          }}
          contentContainerStyle={styles.chatContent}
          onContentSizeChange={() =>
            flatListRef.current?.scrollToEnd({ animated: true })
          }
          scrollEventThrottle={16}
          removeClippedSubviews={false}
          initialNumToRender={20}
        />
        {/* Flèche scroll down */}
        {showScrollDown && (
          <TouchableOpacity
            style={styles.scrollDownButton}
            onPress={() => scrollToBottom(true)}
            activeOpacity={0.8}
          >
            <Ionicons name="chevron-down" size={24} color="#5E17EB" />
          </TouchableOpacity>
        )}
      </View>

      {/* BOTTOM */}
      <View style={styles.bottom}>
        {showSuggestions && (
          <View style={styles.suggestions}>
            <View style={styles.row}>
              <SuggestionBotton
                icon="tools"
                title="Prestataire"
                subtitle="Besoin d'un prestataire pour vous aider ?"
                highlighted
                style={{ flex: 1 }}
              />
              <SuggestionBotton
                icon="map-marker-radius"
                title="Position"
                subtitle="Un prestataire près de chez vous ?"
                style={{ flex: 1 }}
              />
            </View>

            <SuggestionBotton
              icon="pencil-outline"
              title="Décrire un problème"
              subtitle="J’ai un problème et je ne sais pas vers qui me tourner."
              style={{ width: "100%" }}
            />
          </View>
        )}

        <ServibotInputText onSend={handleSendMessage} />
      </View>
    </View>
  );
}

/* ===================== STYLES ===================== */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  header: {
    height: 60,
    marginTop: 15,
    justifyContent: "center",
    alignItems: "center",
  },

  backButton: {
    position: "absolute",
    left: 16,
  },

  logo: {
    width: 110,
    height: 60,
    transform: [{ scale: 1.5 }],
  },

  content: {
    flex: 1,
    marginTop: 10,
  },

  robotWrapper: {
    alignItems: "center",
    marginTop: 20,
  },

  bgGradient: {
    position: "absolute",
    width: 220,
    height: 250,
    opacity: 0.9,
  },

  robot: {
    width: 140,
    height: 140,
  },

  title: {
    fontSize: 36,
    fontWeight: "700",
    marginVertical: 16,
    textAlign: "center",
    color: "#5500ffff",
    shadowColor: "#ffffffff",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 2,
    shadowRadius: 6,
    elevation: 8,
  },

  title2: {
    fontSize: 20,
    fontWeight: "600",
    marginBottom: 8,
    textAlign: "center",
    color: "#5E17EB",
  },

  chatContent: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },

  messageWrapper: {
    marginVertical: 6,
    maxWidth: "100%",
  },

  alignRight: {
    alignItems: "flex-end",
  },

  alignLeft: {
    alignItems: "flex-start",
  },

  messageBubble: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
    maxWidth: "85%",
  },

  userBubble: {
    backgroundColor: "#5E17EB",
    borderBottomRightRadius: 4,
  },

  botBubble: {
    borderBottomLeftRadius: 4,
  },

  userText: {
    fontSize: 15,
    fontWeight: "500",
    color: "#FFFFFF",
    lineHeight: 22,
  },

  botText: {
    fontSize: 15,
    color: "#5E17EB",
    lineHeight: 22,
  },

  bottom: {
    paddingBottom: 6,
  },

  suggestions: {
    paddingHorizontal: 16,
    marginBottom: 10,
    gap: 8,
  },
  underline: {
    textDecorationLine: "underline",
    textDecorationColor: "#5E17EB",
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    width: "50%",
    gap: 3,
  },
  scrollDownButton: {
    position: "absolute",
    bottom: 5, // ajustez si besoin pour qu'elle soit au-dessus de l'input
    alignSelf: "center", // centre horizontalement
    backgroundColor: "#FFFFFF",
    padding: 10,
    borderRadius: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
    zIndex: 10,
  },
});
