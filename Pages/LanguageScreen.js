// Screens/LanguageScreen.js
import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import { useNavigation } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import { changeAppLanguage } from "../i18n";
import useAppTheme from "../Features/theme/Useapptheme";

const LANGUAGES = [
  { code: "fr", label: "Français" },
  { code: "en", label: "English" },
  { code: "ar", label: "العربية" },
];

const LanguageScreen = () => {
  const { t, i18n } = useTranslation();
  const navigation = useNavigation();
  const { colors } = useAppTheme();

  const handleSelect = async (code) => {
    await changeAppLanguage(code);
    navigation.goBack();
  };

  return (
    <SafeAreaView
      edges={["top"]}
      style={[styles.screen, { backgroundColor: colors.background }]}
    >
      <StatusBar barStyle={colors.statusBar} backgroundColor={colors.surface} />

      <View
        style={[
          styles.headerRow,
          { backgroundColor: colors.surface, borderBottomColor: colors.border },
        ]}
      >
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Feather name="chevron-left" size={26} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          {t("languageScreen.title")}
        </Text>
        <View style={{ width: 26 }} />
      </View>

      {LANGUAGES.map((lang) => (
        <TouchableOpacity
          key={lang.code}
          style={[
            styles.row,
            {
              backgroundColor: colors.surface,
              borderBottomColor: colors.border,
            },
          ]}
          onPress={() => handleSelect(lang.code)}
        >
          <Text style={[styles.label, { color: colors.text }]}>
            {lang.label}
          </Text>
          {i18n.language === lang.code && (
            <Feather name="check" size={20} color={colors.purple} />
          )}
        </TouchableOpacity>
      ))}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, paddingTop: 20 },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  headerTitle: { fontSize: 17, fontWeight: "700" },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
  },
  label: { fontSize: 15.5, fontWeight: "600" },
});

export default LanguageScreen;
