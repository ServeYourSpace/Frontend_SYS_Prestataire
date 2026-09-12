import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { setThemeMode, selectThemeMode } from "./../Features/theme/Themeslice";
import useAppTheme from "../Features/theme/Useapptheme";

const OPTIONS = [
  {
    key: "system",
    icon: "phone-portrait-outline",
    labelKey: "settings.themeSystem",
  },
  { key: "light", icon: "sunny-outline", labelKey: "settings.themeLight" },
  { key: "dark", icon: "moon-outline", labelKey: "settings.themeDark" },
];

export default function ThemeSettingRow() {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const currentMode = useSelector(selectThemeMode);
  const { colors } = useAppTheme();

  return (
    <View style={styles.wrap}>
      <Text style={[styles.label, { color: colors.textSecondary }]}>
        {t("settings.darkMode")}
      </Text>
      <View
        style={[
          styles.row,
          { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
        ]}
      >
        {OPTIONS.map((opt) => {
          const active = currentMode === opt.key;
          return (
            <TouchableOpacity
              key={opt.key}
              style={[
                styles.chip,
                active && { backgroundColor: colors.purple },
              ]}
              activeOpacity={0.8}
              onPress={() => dispatch(setThemeMode(opt.key))}
            >
              <Ionicons
                name={opt.icon}
                size={16}
                color={active ? "#fff" : colors.textSecondary}
              />
              <Text
                style={[
                  styles.chipText,
                  { color: active ? "#fff" : colors.textSecondary },
                ]}
              >
                {t(opt.labelKey)}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 20, marginTop: 18 },
  label: {
    fontSize: 11.5,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  row: {
    flexDirection: "row",
    borderRadius: 14,
    borderWidth: 1,
    padding: 4,
    gap: 4,
  },
  chip: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingVertical: 9,
    borderRadius: 10,
  },
  chipText: { fontSize: 12.5, fontWeight: "700" },
});
