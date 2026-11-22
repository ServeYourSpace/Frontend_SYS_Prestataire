import React from "react";
import { Text, StyleSheet, View } from "react-native";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import useAppTheme from "../Features/theme/Useapptheme";

const GreetingText = () => {
  const { t } = useTranslation();
  const { colors } = useAppTheme();
  const { userInfos } = useSelector((state) => state.user);

  return (
    <View style={styles.container}>
      <Text style={[styles.greeting, { color: colors.text }]}>
        {t("dashboardPrestataire.greeting")}
      </Text>
      {userInfos?.prenom && (
        <Text style={[styles.subtext, { color: colors.textSecondary }]}>
          {t("dashboardPrestataire.askSkill", { prenom: userInfos.prenom })}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 30,
    marginLeft: 16,
    marginRight: 16,
    marginBottom: 10,
  },
  greeting: {
    fontSize: 28,
    fontWeight: "bold",
    marginTop: 18,
    marginBottom: 6,
  },
  subtext: {
    fontSize: 14,
    lineHeight: 20,
  },
});

export default GreetingText;
