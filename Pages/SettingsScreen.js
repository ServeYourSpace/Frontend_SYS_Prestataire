// Screens/SettingsScreen.js
import React, { useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Switch,
  Platform,
  Linking,
  ActivityIndicator,
  StatusBar,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather, Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useSelector, useDispatch } from "react-redux";
import { useTranslation } from "react-i18next";
import { ticketsNonLus } from "../utils/support";
import { fetchUser, logoutUser } from "../Features/user/userSlice";
import ThemeSettingRow from "../Components/Themesettingrow";
import useAppTheme from "../Features/theme/Useapptheme";
import { getUserImageUri } from "../utils/userImage";
import { oublierTour, cleTourPrestataire } from "../Components/tour/GuidedTour";

// Pages légales publiques (site vitrine) : exigées par les stores.
import { LEGAL_URL } from "../utils/legal";

// ─── Ligne de réglage réutilisable ──────────────────────────────────────
const SettingRow = ({
  icon,
  iconBg,
  label,
  subLabel,
  type = "arrow",
  value,
  onPress,
  danger = false,
  isLast = false,
  colors,
}) => {
  return (
    <TouchableOpacity
      activeOpacity={type === "switch" ? 1 : 0.6}
      onPress={type === "switch" ? undefined : onPress}
      style={[
        styles.row,
        !isLast && { borderBottomWidth: 1, borderBottomColor: colors.border },
      ]}
    >
      <View
        style={[
          styles.iconWrap,
          {
            backgroundColor: danger ? "#FDEDED" : (iconBg ?? colors.surfaceAlt),
          },
        ]}
      >
        {icon}
      </View>

      <View style={styles.rowTextWrap}>
        <Text
          style={[
            styles.rowLabel,
            { color: colors.text },
            danger && styles.rowLabelDanger,
          ]}
        >
          {label}
        </Text>
        {subLabel ? (
          <Text style={[styles.rowSubLabel, { color: colors.textSecondary }]}>
            {subLabel}
          </Text>
        ) : null}
      </View>

      {type === "arrow" && (
        <Feather name="chevron-right" size={20} color={colors.textMuted} />
      )}

      {type === "switch" && (
        <Switch
          value={!!value}
          onValueChange={(v) => onPress?.(v)}
          trackColor={{ false: colors.border, true: colors.purpleLight }}
          thumbColor="#fff"
          ios_backgroundColor={colors.border}
        />
      )}

      {type === "value" && (
        <View style={styles.valueWrap}>
          <Text style={[styles.valueText, { color: colors.textSecondary }]}>
            {value}
          </Text>
          <Feather name="chevron-right" size={18} color={colors.textMuted} />
        </View>
      )}
    </TouchableOpacity>
  );
};

const SectionTitle = ({ children, colors }) => (
  <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
    {children}
  </Text>
);

// ─── Écran principal ─────────────────────────────────────────────────────
const SettingsScreen = () => {
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const { t, i18n } = useTranslation();
  const { colors, isDark } = useAppTheme(); // 👈 le thème courant, se met à jour tout seul

  const { user, userInfos, isLoading } = useSelector((state) => state.user);
  const [notifOn, setNotifOn] = React.useState(true);
  const [locationOn, setLocationOn] = React.useState(true);

  const [supportNonLus, setSupportNonLus] = React.useState(0);

  useFocusEffect(
    useCallback(() => {
      ticketsNonLus().then(setSupportNonLus);
      dispatch(fetchUser());
    }, [dispatch]),
  );

  const userName =
    userInfos?.prenom || userInfos?.nom
      ? `${userInfos?.prenom ?? ""} ${userInfos?.nom ?? ""}`.trim()
      : user?.nom || t("settings.defaultUser");

  const userEmail = userInfos?.email || t("settings.noEmail");
  const avatarUri = getUserImageUri(userInfos?.userImage);

  const currentLanguageLabel =
    { fr: "Français", en: "English", ar: "العربية" }[i18n.language] ||
    i18n.language;

  const handleLogout = () => {
    dispatch(logoutUser());
    navigation.reset({
      index: 0,
      routes: [{ name: "Login" }],
    });
  };

  if (isLoading && !userInfos) {
    return (
      <View
        style={[styles.loadingScreen, { backgroundColor: colors.background }]}
      >
        <ActivityIndicator
          size="large"
          color={isDark ? colors.purpleDark : colors.purple}
        />
      </View>
    );
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={colors.statusBar} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 90 }}
      >
        {/* 🔥 HEADER PROFIL */}
        <LinearGradient
          colors={[
            colors.purpleLight,
            isDark ? colors.purpleDark : colors.purple,
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.header, { paddingTop: insets.top + 16 }]}
        >
          <View style={styles.headerTopRow}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={styles.backBtn}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Feather name="chevron-left" size={24} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>{t("settings.title")}</Text>
            <View style={{ width: 24 }} />
          </View>

          <View style={styles.profileBlock}>
            <View style={styles.avatarWrap}>
              {avatarUri ? (
                <Image source={{ uri: avatarUri }} style={styles.avatar} />
              ) : (
                <View style={styles.avatarFallback}>
                  <Text style={styles.avatarInitial}>
                    {userName.charAt(0).toUpperCase()}
                  </Text>
                </View>
              )}
              <TouchableOpacity style={styles.editBadge} activeOpacity={0.8}>
                <Feather name="camera" size={13} color={colors.purpleDark} />
              </TouchableOpacity>
            </View>

            <Text style={styles.profileName}>{userName}</Text>
            <Text style={styles.profileEmail}>{userEmail}</Text>

            <TouchableOpacity
              style={styles.editProfileBtn}
              activeOpacity={0.85}
              onPress={() => navigation.navigate("EditProfile")}
            >
              <Feather name="edit-2" size={13} color="#fff" />
              <Text style={styles.editProfileText}>
                {t("settings.editProfile")}
              </Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>

        {/* 🔥 COMPTE */}
        <SectionTitle colors={colors}>{t("settings.account")}</SectionTitle>
        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          <SettingRow
            colors={colors}
            icon={<Feather name="user" size={18} color={colors.purpleDark} />}
            label={t("settings.profile")}
            subLabel={t("settings.profileSub")}
            onPress={() => navigation.navigate("EditProfile")}
          />
          <SettingRow
            colors={colors}
            icon={<Feather name="lock" size={18} color={colors.purpleDark} />}
            label={t("settings.password")}
            subLabel={t("settings.passwordSub")}
            onPress={() => navigation.navigate("ChangePassword")}
          />
          <SettingRow
            colors={colors}
            icon={<Feather name="shield" size={18} color={colors.purpleDark} />}
            label={t("settings.security")}
            subLabel={t("settings.securitySub")}
            onPress={() => navigation.navigate("Security")}
          />
          <SettingRow
            colors={colors}
            icon={
              <Feather name="credit-card" size={18} color={colors.purpleDark} />
            }
            label={t("settings.payments")}
            subLabel={t("settings.paymentsSub")}
            onPress={() => navigation.navigate("Payments")}
            isLast
          />
        </View>

        {/* 🔥 PRÉFÉRENCES */}
        <SectionTitle colors={colors}>{t("settings.preferences")}</SectionTitle>
        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          <SettingRow
            colors={colors}
            icon={<Feather name="bell" size={18} color={colors.purpleDark} />}
            label={t("settings.notifications")}
            subLabel={t("settings.notificationsSub")}
            type="switch"
            value={notifOn}
            onPress={(v) => setNotifOn(v)}
          />
          <SettingRow
            colors={colors}
            icon={<Feather name="globe" size={18} color={colors.purpleDark} />}
            label={t("settings.language")}
            type="value"
            value={currentLanguageLabel}
            onPress={() => navigation.navigate("Language")}
          />
          <SettingRow
            colors={colors}
            icon={
              <Feather name="map-pin" size={18} color={colors.purpleDark} />
            }
            label={t("settings.location")}
            subLabel={t("settings.locationSub")}
            type="switch"
            value={locationOn}
            onPress={(v) => setLocationOn(v)}
            isLast
          />
        </View>

        {/* 🌙 THÈME — remplace l'ancien switch factice par le vrai sélecteur */}
        <ThemeSettingRow />

        {/* 🔥 SUPPORT */}
        <SectionTitle colors={colors}>{t("settings.support")}</SectionTitle>
        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          <SettingRow
            colors={colors}
            icon={
              <Feather name="help-circle" size={18} color={colors.purpleDark} />
            }
            label={t("settings.faq")}
            onPress={() => navigation.navigate("FAQ")}
          />
          <SettingRow
            colors={colors}
            icon={<Feather name="compass" size={18} color={colors.purpleDark} />}
            label={t("tour.revoir")}
            subLabel={t("tour.revoirSub")}
            onPress={async () => {
              const id = userInfos?.idUtilisateur;
              if (id) await oublierTour(cleTourPrestataire(id));
              navigation.navigate("Dashboard");
            }}
          />
          <SettingRow
            colors={colors}
            icon={
              <Feather
                name="message-square"
                size={18}
                color={colors.purpleDark}
              />
            }
            label={t("settings.feedback")}
            onPress={() =>
              navigation.navigate("SupportNewTicket", { categorie: "APPLICATION" })
            }
          />
          <SettingRow
            colors={colors}
            icon={<Ionicons name="headset-outline" size={18} color={colors.purple} />}
            label={t("settings.contactSupport")}
            subLabel={
              supportNonLus > 0
                ? t("support.unreadCount", { count: supportNonLus })
                : t("settings.contactSupportSub")
            }
            onPress={() => navigation.navigate("SupportTickets")}
          />
          <SettingRow
            colors={colors}
            icon={<Feather name="star" size={18} color={colors.purpleDark} />}
            label={t("settings.rateApp")}
            onPress={() => console.log("rate app")}
            isLast
          />
        </View>

        {/* 🔥 LÉGAL */}
        <SectionTitle colors={colors}>{t("settings.legal")}</SectionTitle>
        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          <SettingRow
            colors={colors}
            icon={
              <Feather name="file-text" size={18} color={colors.purpleDark} />
            }
            label={t("settings.terms")}
            onPress={() => Linking.openURL(LEGAL_URL + "/cgu")}
          />
          <SettingRow
            colors={colors}
            icon={<Feather name="shield" size={18} color={colors.purpleDark} />}
            label={t("settings.privacy")}
            onPress={() => Linking.openURL(LEGAL_URL + "/confidentialite")}
          />
          <SettingRow
            colors={colors}
            icon={
              <Feather name="share-2" size={18} color={colors.purpleDark} />
            }
            label={t("settings.shareApp")}
            onPress={() => console.log("share app")}
            isLast
          />
        </View>

        {/* 🔥 DÉCONNEXION */}
        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          <SettingRow
            colors={colors}
            icon={<Feather name="log-out" size={18} color="#E53935" />}
            label={t("settings.logout")}
            danger
            onPress={handleLogout}
          />
          <SettingRow
            colors={colors}
            icon={<Feather name="trash-2" size={18} color="#E53935" />}
            label={t("deleteAccount.title")}
            danger
            onPress={() => navigation.navigate("DeleteAccount")}
            isLast
          />
        </View>

        <Text style={[styles.version, { color: colors.textMuted }]}>
          Version 1.4.2
        </Text>
      </ScrollView>
    </View>
  );
};

export default SettingsScreen;

const styles = StyleSheet.create({
  screen: { flex: 1 },
  loadingScreen: { flex: 1, alignItems: "center", justifyContent: "center" },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 26,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    marginBottom: 20,
  },
  headerTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  backBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: { color: "#fff", fontSize: 17, fontWeight: "700" },
  profileBlock: { alignItems: "center", marginTop: 14 },
  avatarWrap: { position: "relative", marginBottom: 12 },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    borderWidth: 3,
    borderColor: "rgba(255,255,255,0.5)",
  },
  avatarFallback: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: "rgba(255,255,255,0.2)",
    borderWidth: 3,
    borderColor: "rgba(255,255,255,0.5)",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitial: { fontSize: 32, fontWeight: "800", color: "#fff" },
  editBadge: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#6A4C9C",
  },
  profileName: {
    fontSize: 18,
    fontWeight: "800",
    color: "#fff",
    marginBottom: 2,
  },
  profileEmail: {
    fontSize: 13,
    color: "rgba(255,255,255,0.75)",
    marginBottom: 14,
  },
  editProfileBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255,255,255,0.18)",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  editProfileText: { color: "#fff", fontSize: 12.5, fontWeight: "700" },
  sectionTitle: {
    fontSize: 12.5,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.4,
    marginLeft: 24,
    marginBottom: 8,
    marginTop: 4,
  },
  card: {
    marginHorizontal: 16,
    borderRadius: 18,
    marginBottom: 20,
    ...Platform.select({
      ios: {
        shadowColor: "#6A4C9C",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.06,
        shadowRadius: 12,
      },
      android: { elevation: 2 },
    }),
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 13,
    paddingHorizontal: 16,
    gap: 12,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  rowTextWrap: { flex: 1 },
  rowLabel: { fontSize: 14.5, fontWeight: "600" },
  rowLabelDanger: { color: "#E53935" },
  rowSubLabel: { fontSize: 12, marginTop: 1 },
  valueWrap: { flexDirection: "row", alignItems: "center", gap: 4 },
  valueText: { fontSize: 13.5, fontWeight: "500" },
  version: {
    textAlign: "center",
    fontSize: 12,
    marginTop: 4,
    marginBottom: 20,
  },
});
