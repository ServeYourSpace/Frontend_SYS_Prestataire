import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Platform,
  ActivityIndicator,
  KeyboardAvoidingView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useDispatch, useSelector } from "react-redux";
import { useNavigation } from "@react-navigation/native";
import { useTranslation } from "react-i18next";
import Toast from "react-native-toast-message";
import { fetchUser, updateUserProfile } from "../Features/user/userSlice";
import useAppTheme from "../Features/theme/Useapptheme";

// Mêmes valeurs que l'inscription (PageOneQuestionnaire)
const GENRES = [
  { value: "Male", labelKey: "profile.male", icon: "male-outline" },
  { value: "Femelle", labelKey: "profile.female", icon: "female-outline" },
];

const Field = ({ label, icon, colors, ...inputProps }) => (
  <View style={styles.field}>
    <Text style={[styles.label, { color: colors.textSecondary }]}>{label}</Text>
    <View
      style={[
        styles.inputWrap,
        { backgroundColor: colors.surface, borderColor: colors.border },
        inputProps.editable === false && { opacity: 0.6 },
      ]}
    >
      <Ionicons name={icon} size={17} color={colors.purple} />
      <TextInput
        style={[styles.input, { color: colors.text }]}
        placeholderTextColor={colors.textMuted}
        {...inputProps}
      />
    </View>
  </View>
);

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

  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  const handleSave = async () => {
    if (!form.prenom.trim() || !form.nom.trim()) {
      Toast.show({ type: "error", text1: t("profile.requiredName") });
      return;
    }
    setSaving(true);
    try {
      await dispatch(
        updateUserProfile({
          prenom: form.prenom.trim(),
          nom: form.nom.trim(),
          telephone: form.telephone.trim(),
          ville: form.ville.trim(),
          genre: form.genre || null,
        }),
      ).unwrap();
      Toast.show({ type: "success", text1: t("profile.saved") });
      navigation.goBack();
    } catch (err) {
      Toast.show({
        type: "error",
        text1: t("profile.saveError"),
        text2: typeof err === "string" ? err : undefined,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.screen, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <StatusBar barStyle={colors.statusBar} />

      {/* ── En-tête ─────────────────────────────────────────────── */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={[styles.backBtn, { backgroundColor: colors.surface }]}
          activeOpacity={0.8}
        >
          <Ionicons name="chevron-back" size={20} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text }]}>
          {t("profile.editTitle")}
        </Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Field
          label={t("profile.firstName")}
          icon="person-outline"
          value={form.prenom}
          onChangeText={set("prenom")}
          colors={colors}
        />
        <Field
          label={t("profile.lastName")}
          icon="person-outline"
          value={form.nom}
          onChangeText={set("nom")}
          colors={colors}
        />
        <Field
          label={t("profile.phone")}
          icon="call-outline"
          value={form.telephone}
          onChangeText={set("telephone")}
          keyboardType="phone-pad"
          colors={colors}
        />
        <Field
          label={t("profile.city")}
          icon="location-outline"
          value={form.ville}
          onChangeText={set("ville")}
          colors={colors}
        />
        <Field
          label={t("profile.email")}
          icon="mail-outline"
          value={userInfos?.email ?? ""}
          editable={false}
          colors={colors}
        />
        <Text style={[styles.hint, { color: colors.textSecondary }]}>
          {t("profile.emailReadOnly")}
        </Text>

        <Text style={[styles.label, { color: colors.textSecondary }]}>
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

        <TouchableOpacity
          style={[
            styles.saveBtn,
            { backgroundColor: colors.purple, opacity: saving ? 0.7 : 1 },
          ]}
          activeOpacity={0.85}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Ionicons name="checkmark" size={18} color="#fff" />
          )}
          <Text style={styles.saveText}>
            {saving ? t("profile.saving") : t("profile.save")}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default EditProfileScreen;

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: Platform.OS === "ios" ? 56 : (StatusBar.currentHeight ?? 24) + 12,
    paddingBottom: 12,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontSize: 17, fontWeight: "800" },
  content: { padding: 16, paddingBottom: 40 },
  field: { marginBottom: 14 },
  label: { fontSize: 12.5, fontWeight: "700", marginBottom: 6 },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 48,
  },
  input: { flex: 1, fontSize: 14.5 },
  hint: { fontSize: 11.5, marginTop: -8, marginBottom: 16 },
  genreRow: { flexDirection: "row", gap: 10, marginBottom: 24 },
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
  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 50,
    borderRadius: 16,
  },
  saveText: { color: "#fff", fontSize: 15, fontWeight: "800" },
});
