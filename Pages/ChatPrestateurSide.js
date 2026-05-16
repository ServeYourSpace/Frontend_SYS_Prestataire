import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Image,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";
import { url } from "../utils/axios";

export default function ChatPrestateurSide() {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [connected, setConnected] = useState(false);
  const navigation = useNavigation();

  const client = useRef(null);
  const flatListRef = useRef(null);

  // =========================
  // WS INIT
  // =========================
  useEffect(() => {
    const socket = new SockJS(`${url}/ws`);

    client.current = new Client({
      webSocketFactory: () => socket,
      reconnectDelay: 5000,

      onConnect: () => {
        setConnected(true);

        client.current.subscribe("/topic/messages", (msg) => {
          const body = JSON.parse(msg.body);

          setMessages((prev) => [...prev, body]);

          // 🔥 auto scroll
          setTimeout(() => {
            flatListRef.current?.scrollToEnd({ animated: true });
          }, 100);
        });
      },

      onDisconnect: () => setConnected(false),
    });

    client.current.activate();

    return () => client.current.deactivate();
  }, []);

  // =========================
  // SEND
  // =========================
  const sendMessage = () => {
    if (!text.trim()) return;

    const message = {
      conversationId: 1,
      senderId: 2,
      content: text,
    };

    client.current.publish({
      destination: "/app/chat.send",
      body: JSON.stringify(message),
    });

    setText("");
  };

  // =========================
  // RENDER MESSAGE
  // =========================
  const renderMessage = ({ item }) => {
    const isMe = item.senderId === 2; // prestataire id hardcodé pour test, à remplacer par id dynamique du prestataire apres acceptation du service

    return (
      <View
        style={[
          styles.messageContainer,
          isMe ? styles.rightAlign : styles.leftAlign,
        ]}
      >
        <View
          style={[styles.bubble, isMe ? styles.myBubble : styles.otherBubble]}
        >
          <Text style={[styles.text, isMe && { color: "#fff" }]}>
            {item.content}
          </Text>
        </View>
      </View>
    );
  };

  // =========================
  // UI
  // =========================
  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <Image
        source={require("../assets/images/sg.png")}
        style={styles.bgLogo}
        resizeMode="contain"
      />
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.navigate("Dashboard")}
          style={{ marginRight: 10 }}
        >
          <Ionicons name="arrow-back" size={20} color="#fff" />
        </TouchableOpacity>
        {/* ici on va ajouter le nom du client et son avatar, on peut aussi ajouter un statut de connexion (en ligne, hors ligne) pour faire plus réaliste */}
        {/* AVATAR */}
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>SG</Text>
        </View>

        {/* INFOS */}
        <View style={styles.headerInfo}>
          <Text style={styles.name}>ServiGo</Text>
          <Text style={styles.status}>
            {connected ? "En ligne" : "Connexion..."}
          </Text>
        </View>
      </View>

      {/* CHAT */}
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(_, index) => index.toString()}
        renderItem={renderMessage}
        contentContainerStyle={styles.chat}
      />

      {/* INPUT */}
      <View style={styles.inputContainer}>
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder="Message..."
          style={styles.input}
        />

        <TouchableOpacity onPress={sendMessage} style={styles.sendBtn}>
          <Text style={{ color: "#fff", fontWeight: "bold" }}>➤</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

// =========================
// STYLE WHATSAPP LIKE
// =========================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ECE5DD", // WhatsApp bg
  },

  header: {
    padding: 12,
    backgroundColor: "#6A4C9C",
  },

  headerText: {
    color: "#fff",
    fontWeight: "bold",
  },

  chat: {
    padding: 10,
  },

  messageContainer: {
    marginVertical: 4,
    flexDirection: "row",
  },

  rightAlign: {
    justifyContent: "flex-end",
  },

  leftAlign: {
    justifyContent: "flex-start",
  },

  bubble: {
    maxWidth: "75%",
    padding: 10,
    borderRadius: 14,
  },

  myBubble: {
    backgroundColor: "#8f48ff",
    borderBottomRightRadius: 2,
  },

  otherBubble: {
    backgroundColor: "#fff",
    borderBottomLeftRadius: 2,
  },

  text: {
    fontSize: 14,
    color: "#000",
  },

  inputContainer: {
    flexDirection: "row",
    padding: 8,
    backgroundColor: "#fff",
    alignItems: "center",
  },

  input: {
    flex: 1,
    backgroundColor: "#f1f1f1",
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 8,
  },

  sendBtn: {
    marginLeft: 8,
    backgroundColor: "#8f48ff",
    padding: 10,
    borderRadius: 20,
  },
  bgLogo: {
    position: "absolute",
    width: "80%",
    height: "80%",
    opacity: 0.05, // 🔥 clé pour effet classe
    alignSelf: "center",
    top: "10%",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    backgroundColor: "#6A4C9C",
  },

  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },

  avatarText: {
    color: "#6A4C9C",
    fontWeight: "bold",
  },

  headerInfo: {
    flex: 1,
  },

  name: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },

  status: {
    color: "#ddd",
    fontSize: 12,
  },
});
