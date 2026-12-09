import React, { useState } from "react";
import {
  Image,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useTranslation } from "react-i18next";
import Toast from "react-native-toast-message";
import useAppTheme from "../Features/theme/Useapptheme";
import KeyboardSafeView from "../Components/KeyboardSafeView";
import {
  ErrorText,
  FormField,
  FormHeader,
  PrimaryButton,
  formStyles,
} from "../Components/ProfileFormKit";
import {
  CATEGORIES_SUPPORT,
  PHOTO_MAX_OCTETS,
  creerTicket,
  envoyerPhoto,
  messageErreur,
} from "../utils/support";

const MAX_PHOTOS = 3;

// Nouveau ticket : catégorie, sujet, description et jusqu'à 3 photos (preuves).
const SupportNewTicketScreen = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const route = useRoute();
  const { colors } = useAppTheme();

  const [categorie, setCategorie] = useState(
    route.params?.categorie || CATEGORIES_SUPPORT[0],
  );
  const [sujet, setSujet] = useState(route.params?.sujet || "");
  const [description, setDescription] = useState("");
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [erreur, setErreur] = useState("");

  const ajouterPhoto = async () => {
    if (photos.length >= MAX_PHOTOS) {
      setErreur(t("support.maxPhotos", { max: MAX_PHOTOS }));
      return;
    }
    const r = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.6,
    });
    if (r.canceled || !r.assets?.length) return;
    const a = r.assets[0];
    if (a.fileSize && a.fileSize > PHOTO_MAX_OCTETS) {
      setErreur(t("support.photoTooBig"));
      return;
    }
    setErreur("");
    setPhotos((p) => [...p, a]);
  };

  const envoyer = async () => {
    setErreur("");
    if (sujet.trim().length < 3) return setErreur(t("support.subjectRequired"));
    if (description.trim().length < 10)
      return setErreur(t("support.descriptionRequired"));

    setLoading(true);
    try {
      const ticket = await creerTicket({
        categorie,
        sujet: sujet.trim(),
        description: description.trim(),
      });
      // Le ticket est créé : une photo refusée n'annule pas la demande.
      let photosRatees = 0;
      for (const p of photos) {
        try {
          await envoyerPhoto(ticket.id, p);
        } catch {
          photosRatees += 1;
        }
      }
      Toast.show({
        type: photosRatees ? "violet" : "success",
        text1: t("support.created"),
        text2: photosRatees ? t("support.photosFailed", { count: photosRatees }) : undefined,
      });
      navigation.replace("SupportTicket", { ticketId: ticket.id });
    } catch (e) {
      setErreur(messageErreur(e, t("support.errorSend")));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[formStyles.screen, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={colors.statusBar} />
      <FormHeader
        title={t("support.newTicket")}
        onBack={() => navigation.goBack()}
        colors={colors}
      />
      <KeyboardSafeView contentContainerStyle={formStyles.content}>
        <Text style={[formStyles.hint, { color: colors.textSecondary }]}>
          {t("support.newHint")}
        </Text>

        <Text style={[styles.label, { color: colors.textSecondary }]}>
          {t("support.category")}
        </Text>
        <View style={styles.chips}>
          {CATEGORIES_SUPPORT.map((c) => {
            const actif = c === categorie;
            return (
              <TouchableOpacity
                key={c}
                onPress={() => setCategorie(c)}
                activeOpacity={0.8}
                style={[
                  styles.chip,
                  {
                    backgroundColor: actif ? colors.purple : colors.surface,
                    borderColor: actif ? colors.purple : colors.border,
                  },
                ]}
              >
                <Text
                  style={[styles.chipText, { color: actif ? "#fff" : colors.text }]}
                >
                  {t(`support.categories.${c}`)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <FormField
          label={t("support.subject")}
          icon="create-outline"
          value={sujet}
          onChangeText={setSujet}
          placeholder={t("support.subjectPlaceholder")}
          maxLength={200}
          colors={colors}
        />

        <Text style={[styles.label, { color: colors.textSecondary }]}>
          {t("support.description")}
        </Text>
        <TextInput
          style={[
            styles.textarea,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              color: colors.text,
            },
          ]}
          value={description}
          onChangeText={setDescription}
          placeholder={t("support.descriptionPlaceholder")}
          placeholderTextColor={colors.textMuted}
          multiline
          maxLength={5000}
          textAlignVertical="top"
        />

        <Text style={[styles.label, { color: colors.textSecondary }]}>
          {t("support.photos")}
        </Text>
        <View style={styles.photos}>
          {photos.map((p, i) => (
            <View key={p.uri} style={styles.photoWrap}>
              <Image source={{ uri: p.uri }} style={styles.photo} />
              <TouchableOpacity
                style={styles.photoRemove}
                onPress={() => setPhotos((x) => x.filter((_, j) => j !== i))}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Ionicons name="close" size={14} color="#fff" />
              </TouchableOpacity>
            </View>
          ))}
          {photos.length < MAX_PHOTOS && (
            <TouchableOpacity
              onPress={ajouterPhoto}
              activeOpacity={0.8}
              style={[
                styles.photoAdd,
                { borderColor: colors.border, backgroundColor: colors.surface },
              ]}
            >
              <Ionicons name="camera-outline" size={22} color={colors.purple} />
              <Text style={[styles.photoAddText, { color: colors.textSecondary }]}>
                {t("support.addPhoto")}
              </Text>
            </TouchableOpacity>
          )}
        </View>
        <Text style={[styles.photosHint, { color: colors.textMuted }]}>
          {t("support.photosHint")}
        </Text>

        <ErrorText message={erreur} />
        <PrimaryButton
          label={t("support.send")}
          icon="send"
          onPress={envoyer}
          loading={loading}
          colors={colors}
        />
      </KeyboardSafeView>
    </View>
  );
};

const styles = StyleSheet.create({
  label: { fontSize: 12.5, fontWeight: "700", marginBottom: 6 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 },
  chip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  chipText: { fontSize: 13, fontWeight: "600" },
  textarea: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    minHeight: 130,
    fontSize: 14.5,
    marginBottom: 14,
  },
  photos: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  photoWrap: { width: 84, height: 84 },
  photo: { width: 84, height: 84, borderRadius: 12 },
  photoRemove: {
    position: "absolute",
    top: -6,
    right: -6,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#000000AA",
    alignItems: "center",
    justifyContent: "center",
  },
  photoAdd: {
    width: 84,
    height: 84,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  photoAddText: { fontSize: 11 },
  photosHint: { fontSize: 12, marginTop: 8, marginBottom: 16 },
});

export default SupportNewTicketScreen;
