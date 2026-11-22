// components/ProfileCard.js
import React from "react";
import { View, Text, StyleSheet, Image, TouchableOpacity } from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import useAppTheme from "../Features/theme/Useapptheme";

const ProfileCard = () => {
  const { colors, isDark } = useAppTheme(); // 👈 le thème courant, se met à jour tout seul

  return (
    <View style={[styles.card, { backgroundColor: colors.surface }]}>
      <Text style={[styles.title, { color: colors.text }]}>Plombier</Text>

      <View style={styles.row}>
        <Image
          source={{ uri: "https://i.pravatar.cc/100" }}
          style={styles.avatar}
        />
        <View style={{ flex: 1 }}>
          <Text style={[styles.name, { color: colors.text }]}>John Smilga</Text>
          <Text style={[styles.role, { color: colors.textSecondary }]}>
            plombier
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.callButton, { backgroundColor: colors.purple }]}
        >
          <Icon name="phone" size={24} color="white" />
        </TouchableOpacity>
      </View>

      <View
        style={[
          styles.info,
          { borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 10 },
        ]}
      >
        <Icon name="location-on" size={20} color={colors.textSecondary} />
        <Text style={{ color: colors.text }}>
          Address: xxxxxxxxxxxxxxxxxxxxxxx
        </Text>
      </View>
      <View style={styles.info}>
        <Icon name="schedule" size={20} color={colors.textSecondary} />
        <Text style={{ color: colors.text }}>
          Time to be at ur house: xxxxxxxxxxxxx
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: 16,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    marginTop: -30,
    elevation: 10,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 8,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 10,
  },
  name: {
    fontWeight: "bold",
  },
  role: {},
  callButton: {
    padding: 10,
    borderRadius: 25,
  },
  info: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
    gap: 4,
  },
});

export default ProfileCard;
