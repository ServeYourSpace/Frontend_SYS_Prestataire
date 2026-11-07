import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Platform,
  Image,
  ActivityIndicator,
  KeyboardAvoidingView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useDispatch, useSelector } from "react-redux";
import { useNavigation } from "@react-navigation/native";
import { useTranslation } from "react-i18next";
import Toast from "react-native-toast-message";
import { fetchUser } from "../Features/user/userSlice";
import {
  updateProfile,
  uploadProfilePhoto,
  errorMessage,
} from "../Features/account/accountApi";
import { url as API_BASE_URL } from "../utils/axios";
import useAppTheme from "../Features/theme/Useapptheme";
import {
  FormHeader,
  FormField,
  PrimaryButton,
  ErrorText,
  LinkRow,
  formStyles,
} from "../Components/ProfileFormKit";

// Mêmes valeurs que l'inscription (PageOneQuestionnaire)
const GENRES = [
  { value: "Male", labelKey: "profile.male", icon: "male-outline" },
  { value: "Femelle", labelKey: "profile.female", icon: "female-outline" },
];

const EditProfileScreen = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const { colors } = useAppTheme();
  const { userInfos } = useSelector((state) => state.user);

  const [form, setForm] = useState({
    prenom: "",
    nom: "",
    telephone: "",
    ville: "",
    genre: "",
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!userInfos) dispatch(fetchUser());
  }, []);

  // Pré-remplit le formulaire avec les infos actuelles
  useEffect(() => {
    if (!userInfos) return;
    setForm({
      prenom: userInfos.prenom ?? "",
      nom: userInfos.nom ?? "",
      telephone: userInfos.telephone ?? "",
      ville: userInfos.ville ?? "",
      genre: userInfos.genre ?? "",
    });
  }, [userInfos]);

  const avatarUri = useMemo(() => {
    const img = userInfos?.userImage;
    if (!img) return null;
    return img.startsWith("http")
      ? img
      : `${API_BASE_URL}/assets/userProfile/${img}`;
  }, [userInfos?.userImage]);

  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  const handlePickPhoto = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Toast.show({ type: "error", text1: t("profile.galleryDenied") });
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (result.canceled || !result.assets?.length) return;

    setUploading(true);
    try {
      await uploadProfilePhoto(result.assets[0].uri);
      await dispatch(fetchUser());
      Toast.show({ type: "success", text1: t("profile.photoUpdated") });
    } catch (e) {
      Toast.show({
        type: "error",
        text1: t("profile.photoError"),
        text2: errorMessage(e, undefined),
      });
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    setError("");
    if (!form.prenom.trim() || !form.nom.trim()) {
      setError(t("profile.requiredName"));
      return;
    }
    setSaving(true);
    try {
      await updateProfile({
        prenom: form.prenom.trim(),
        nom: form.nom.trim(),
        telephone: form.telephone.trim(),
        ville: form.ville.trim(),
        genre: form.genre || null,
      });
      await dispatch(fetchUser());
      Toast.show({ type: "success", text1: t("profile.saved") });
      navigation.goBack();
    } catch (e) {
      setError(errorMessage(e, t("profile.saveError")));
    } finally {
      setSaving(false);
    }
  };

  const initials = `${form.prenom?.[0] ?? ""}${form.nom?.[0] ?? ""}`.toUpperCase();

  return (
    <KeyboardAvoidingView
      style={[formStyles.screen, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <StatusBar barStyle={colors.statusBar} />
      <FormHeader
        title={t("profile.editTitle")}
        onBack={() => navigation.goBack()}
        colors={colors}
      />

      <ScrollView
        contentContainerStyle={formStyles.content}
        keyboardShouldPersistTaps="handled"
      >
        {/* ── Photo ─────────────────────────────────────────────── */}
        <View style={styles.avatarBlock}>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handlePickPhoto}
            disabled={uploading}
          >
            {avatarUri ? (
              <Image source={{ uri: avatarUri }} style={styles.avatar} />
            ) : (
              <View
                style={[styles.avatar, { backgroundColor: colors.purple }]}
              >
                <Text style={styles.initials}>{initials || "?"}</Text>
              </View>
            )}
            <View
              style={[
                styles.cameraBadge,
                { backgroundColor: colors.surface, borderColor: colors.purple },
              ]}
            >
              {uploading ? (
                <ActivityIndicator size="small" color={colors.purple} />
              ) : (
                <Ionicons name="camera" size={14} color={colors.purple} />
              )}
            </View>
          </TouchableOpacity>
          <Text style={[styles.changePhoto, { color: colors.purple }]}>
            {t("profile.changePhoto")}
          </Text>
        </View>

        {/* ── Infos personnelles ───────────────────────────────── */}
        <Text style={[formStyles.section, { color: colors.textSecondary }]}>
          {t("profile.personalInfo")}
        </Text>
        <FormField
          label={t("profile.firstName")}
          icon="person-outline"
          value={form.prenom}
          onChangeText={set("prenom")}
          colors={colors}
        />
        <FormField
          label={t("profile.lastName")}
          icon="person-outline"
          value={form.nom}
          onChangeText={set("nom")}
          colors={colors}
        />
        <FormField
          label={t("profile.phone")}
          icon="call-outline"
          value={form.telephone}
          onChangeText={set("telephone")}
          keyboardType="phone-pad"
          colors={colors}
        />
        <FormField
          label={t("profile.city")}
          icon="location-outline"
          value={form.ville}
          onChangeText={set("ville")}
          colors={colors}
        />

        <Text style={[formStyles.section, { color: colors.textSecondary }]}>
          {t("profile.gender")}
        </Text>
        <View style={styles.genreRow}>
          {GENRES.map((g) => {
            const selected = form.genre === g.value;
            return (
              <TouchableOpacity
                key={g.value}
                activeOpacity={0.85}
                onPress={() => set("genre")(g.value)}
                style={[
                  styles.genrePill,
                  {
                    backgroundColor: selected ? colors.purple : colors.surface,
                    borderColor: selected ? colors.purple : colors.border,
                  },
                ]}
              >
                <Ionicons
                  name={g.icon}
                  size={16}
                  color={selected ? "#fff" : colors.purple}
                />
                <Text
                  style={[
                    styles.genreText,
                    { color: selected ? "#fff" : colors.text },
                  ]}
                >
                  {t(g.labelKey)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <ErrorText message={error} />
        <PrimaryButton
          label={saving ? t("profile.saving") : t("profile.save")}
          onPress={handleSave}
          loading={saving}
          colors={colors}
        />

        {/* ── Sécurité du compte ───────────────────────────────── */}
        <Text
          style={[
            formStyles.section,
            { color: colors.textSecondary, marginTop: 24 },
          ]}
        >
          {t("profile.accountSecurity")}
        </Text>
        <LinkRow
          icon="mail-outline"
          label={t("profile.changeEmail")}
          value={userInfos?.email}
          onPress={() => navigation.navigate("ChangeEmail")}
          colors={colors}
        />
        <LinkRow
          icon="lock-closed-outline"
          label={t("profile.changePassword")}
          value="••••••••"
          onPress={() => navigation.navigate("ChangePassword")}
          colors={colors}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default EditProfileScreen;

const styles = StyleSheet.create({
  avatarBlock: { alignItems: "center", marginBottom: 12 },
  avatar: {
    width: 92,
    height: 92,
    borderRadius: 46,
    alignItems: "center",
    justifyContent: "center",
  },
  initials: { color: "#fff", fontSize: 30, fontWeight: "800" },
  cameraBadge: {
    position: "absolute",
    right: 0,
    bottom: 0,
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  changePhoto: { marginTop: 8, fontSize: 13, fontWeight: "700" },
  genreRow: { flexDirection: "row", gap: 10, marginBottom: 20 },
  genrePill: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderWidth: 1,
    borderRadius: 14,
    height: 46,
  },
  genreText: { fontSize: 14, fontWeight: "700" },
});
