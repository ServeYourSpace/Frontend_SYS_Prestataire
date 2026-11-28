import React from "react";
import { ActivityIndicator, Image, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { getUserImageUri } from "../../utils/userImage";
import { SectionLabel, StepTitle } from "./ui";

export const BIO_MAX = 500;

export default function StepProfil({ photo, onPickPhoto, uploading, bio, setBio, experience, setExperience, colors }) {
  const { t } = useTranslation();
  const exp = experience ?? 0;
  return (
    <View>
      <StepTitle icon="person-circle-outline" title={t("onboarding.profil.title")} subtitle={t("onboarding.profil.subtitle")} colors={colors} />

      <TouchableOpacity onPress={onPickPhoto} activeOpacity={0.85} style={styles.photoWrap}>
        <View style={[styles.photo, { backgroundColor: colors.surfaceAlt, borderColor: colors.purple }]}>
          {photo ? (
            <Image source={{ uri: getUserImageUri(photo) }} style={styles.photoImg} />
          ) : (
            <Ionicons name="camera-outline" size={34} color={colors.purple} />
          )}
          {uploading ? (
            <View style={styles.photoLoading}>
              <ActivityIndicator color="#fff" />
            </View>
          ) : null}
        </View>
        <View style={[styles.photoBadge, { backgroundColor: colors.purple }]}>
          <Ionicons name={photo ? "pencil" : "add"} size={16} color="#fff" />
        </View>
      </TouchableOpacity>
      <Text style={[styles.photoHint, { color: colors.textSecondary }]}>{t("onboarding.profil.photoHint")}</Text>

      <SectionLabel colors={colors}>{t("onboarding.profil.bio")}</SectionLabel>
      <View style={[styles.bioBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <TextInput
          value={bio}
          onChangeText={(v) => setBio(v.slice(0, BIO_MAX))}
          placeholder={t("onboarding.profil.bioPlaceholder")}
          placeholderTextColor={colors.textMuted}
          multiline
          style={[styles.bioInput, { color: colors.text }]}
        />
        <Text style={[styles.count, { color: colors.textMuted }]}>
          {bio.length}/{BIO_MAX}
        </Text>
      </View>

      <SectionLabel colors={colors}>{t("onboarding.profil.experience")}</SectionLabel>
      <View style={[styles.stepper, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <TouchableOpacity onPress={() => setExperience(Math.max(0, exp - 1))} style={[styles.stepBtn, { backgroundColor: colors.surfaceAlt }]}>
          <Ionicons name="remove" size={22} color={colors.purple} />
        </TouchableOpacity>
        <Text style={[styles.expVal, { color: colors.text }]}>
          {exp >= 1 ? t("onboarding.profil.ans", { count: exp }) : t("onboarding.profil.debutant")}
        </Text>
        <TouchableOpacity onPress={() => setExperience(Math.min(60, exp + 1))} style={[styles.stepBtn, { backgroundColor: colors.purple }]}>
          <Ionicons name="add" size={22} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  photoWrap: { alignSelf: "center", marginTop: 4 },
  photo: { width: 120, height: 120, borderRadius: 60, borderWidth: 3, alignItems: "center", justifyContent: "center", overflow: "hidden" },
  photoImg: { width: "100%", height: "100%" },
  photoLoading: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.4)", alignItems: "center", justifyContent: "center" },
  photoBadge: { position: "absolute", right: 4, bottom: 4, width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: "#fff" },
  photoHint: { textAlign: "center", fontSize: 13, marginTop: 10 },
  bioBox: { borderWidth: 1, borderRadius: 16, padding: 12 },
  bioInput: { minHeight: 100, textAlignVertical: "top", fontSize: 15 },
  count: { alignSelf: "flex-end", fontSize: 11 },
  stepper: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderWidth: 1, borderRadius: 16, padding: 8 },
  stepBtn: { width: 44, height: 44, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  expVal: { fontSize: 18, fontWeight: "800" },
});
