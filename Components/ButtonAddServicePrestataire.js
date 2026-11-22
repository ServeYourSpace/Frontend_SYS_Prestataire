import React from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import useAppTheme from "../Features/theme/Useapptheme";

const ButtonAddServicePrestataire = ({ onPress }) => {
  const { colors, isDark } = useAppTheme();

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      style={styles.cardContainer}
      onPress={onPress}
    >
      <View
        style={[
          styles.card,
          {
            borderColor: colors.purple,
            backgroundColor: isDark
              ? colors.surfaceAlt
              : "rgba(139, 92, 246, 0.08)",
          },
        ]}
      >
        <Ionicons name="add" size={48} color={colors.purple} />
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  cardContainer: { marginBottom: 16, marginHorizontal: 20 },
  card: {
    width: "100%",
    borderRadius: 16,
    paddingVertical: 40,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderStyle: "dashed",
  },
});

export default ButtonAddServicePrestataire;
