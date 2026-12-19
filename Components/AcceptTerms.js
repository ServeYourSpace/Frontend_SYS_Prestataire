import React, { useMemo } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Linking } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import useAppTheme from "../Features/theme/Useapptheme";
import { PRIVACY_URL, TERMS_URL } from "../utils/legal";

/**
 * Case à cocher obligatoire à l'inscription : CGU + politique de confidentialité
 * (App Store 1.2 : l'utilisateur accepte des conditions qui interdisent les contenus abusifs).
 */
export default function AcceptTerms({ checked, onChange, error }) {
  const { t } = useTranslation();
  const { colors } = useAppTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  return (
    <View style={styles.wrap}>
      <TouchableOpacity
        style={styles.row}
        onPress={() => onChange(!checked)}
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
        hitSlop={6}
      >
        <View style={[styles.box, checked && styles.boxOn, error && !checked && styles.boxError]}>
          {checked && <Ionicons name="checkmark" size={15} color="#fff" />}
        </View>
        <Text style={styles.text}>
          {t("legal.acceptPrefix")}{" "}
          <Text style={styles.link} onPress={() => Linking.openURL(TERMS_URL)}>
            {t("legal.terms")}
          </Text>{" "}
          {t("legal.and")}{" "}
          <Text style={styles.link} onPress={() => Linking.openURL(PRIVACY_URL)}>
            {t("legal.privacy")}
          </Text>
          {t("legal.acceptSuffix")}
        </Text>
      </TouchableOpacity>
      {error && !checked ? <Text style={styles.error}>{t("legal.mustAccept")}</Text> : null}
    </View>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    wrap: { marginTop: 14, marginBottom: 6 },
    row: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
    box: {
      width: 22,
      height: 22,
      borderRadius: 6,
      borderWidth: 2,
      borderColor: colors.purple,
      alignItems: "center",
      justifyContent: "center",
      marginTop: 1,
    },
    boxOn: { backgroundColor: colors.purple },
    boxError: { borderColor: colors.danger },
    text: { flex: 1, color: colors.textSecondary, fontSize: 13, lineHeight: 19 },
    link: { color: colors.purple, fontWeight: "700", textDecorationLine: "underline" },
    error: { color: colors.danger, fontSize: 12.5, marginTop: 6, marginLeft: 32 },
  });
