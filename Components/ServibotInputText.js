import React, { useState } from "react";
import { View, TextInput, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useDispatch } from "react-redux";
import { sendMessageToBot } from "../Features/serviBot/serviBotSlice";
export default function ServibotInputText() {
  const [message, setMessage] = useState("");
  const dispatch = useDispatch();

  const sendMessage = () => {
    if (!message.trim()) return;
    console.log("this is the message : " + message);
    dispatch(sendMessageToBot(message));
    setMessage("");
  };

  return (
    <View style={styles.container}>
      <TextInput
        placeholder="Tapez votre message..."
        value={message}
        onChangeText={setMessage}
        style={styles.input}
        placeholderTextColor="#999"
      />
      <TouchableOpacity style={styles.sendButton} onPress={sendMessage}>
        <Ionicons name="send" size={18} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 30,
    margin: 16,
    paddingHorizontal: 16,
    paddingVertical: 8,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  input: { flex: 1, fontSize: 14, color: "#000" },
  sendButton: {
    backgroundColor: "#6A1BFF",
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
});
