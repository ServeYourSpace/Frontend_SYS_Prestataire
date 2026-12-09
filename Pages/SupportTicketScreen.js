import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Modal,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useFocusEffect, useNavigation, useRoute } from "@react-navigation/native";
import { useTranslation } from "react-i18next";
import Toast from "react-native-toast-message";
import useAppTheme from "../Features/theme/Useapptheme";
import KeyboardSafeView from "../Components/KeyboardSafeView";
import { FormHeader, formStyles } from "../Components/ProfileFormKit";
import StatutBadge from "../Components/support/StatutBadge";
import {
  PHOTO_MAX_OCTETS,
  STATUTS_FERMES,
  envoyerPhoto,
  lireTicket,
  lireToken,
  messageErreur,
  repondreTicket,
  sourcePhoto,
} from "../utils/support";

const RAFRAICHIR_MS = 15000;

// Conversation d'un ticket avec l'équipe « Support ServeYourSpace ».
const SupportTicketScreen = () => {
  const { t, i18n } = useTranslation();
  const navigation = useNavigation();
  const route = useRoute();
  const { colors } = useAppTheme();
  const ticketId = route.params?.ticketId;

  const [data, setData] = useState(null);
  const [erreur, setErreur] = useState("");
  const [texte, setTexte] = useState("");
  const [envoi, setEnvoi] = useState(false);
  const [token, setToken] = useState(null);
  const [zoom, setZoom] = useState(null);
  const liste = useRef(null);

  useEffect(() => {
    lireToken().then(setToken);
  }, []);

  const charger = useCallback(async () => {
    if (!ticketId) return;
    try {
      setData(await lireTicket(ticketId));
      setErreur("");
    } catch (e) {
      setErreur(messageErreur(e, t("support.errorLoad")));
    }
  }, [ticketId, t]);

  // Recharge tant que l'écran est ouvert : la réponse du support apparaît seule.
  useFocusEffect(
    useCallback(() => {
      charger();
      const id = setInterval(charger, RAFRAICHIR_MS);
      return () => clearInterval(id);
    }, [charger]),
  );

  const ticket = data?.ticket;
  const ferme = ticket && STATUTS_FERMES.includes(ticket.statut);

  const heure = (d) =>
    d
      ? new Date(d).toLocaleString(i18n.language, {
          day: "numeric",
          month: "short",
          hour: "2-digit",
          minute: "2-digit",
        })
      : "";

  const envoyer = async () => {
    const contenu = texte.trim();
    if (!contenu || envoi) return;
    setEnvoi(true);
    try {
      await repondreTicket(ticketId, contenu);
      setTexte("");
      await charger();
    } catch (e) {
      Toast.show({ type: "error", text1: messageErreur(e, t("support.errorSend")) });
    } finally {
      setEnvoi(false);
    }
  };

  const photo = async () => {
    if (envoi) return;
    const r = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.6,
    });
    if (r.canceled || !r.assets?.length) return;
    const a = r.assets[0];
    if (a.fileSize && a.fileSize > PHOTO_MAX_OCTETS) {
      Toast.show({ type: "error", text1: t("support.photoTooBig") });
      return;
    }
    setEnvoi(true);
    try {
      await envoyerPhoto(ticketId, a, texte.trim() || undefined);
      setTexte("");
      await charger();
    } catch (e) {
      Toast.show({ type: "error", text1: messageErreur(e, t("support.errorSend")) });
    } finally {
      setEnvoi(false);
    }
  };

  const renderMessage = ({ item: m }) => {
    const admin = m.admin;
    return (
      <View style={[styles.ligne, admin ? styles.gauche : styles.droite]}>
        <View
          style={[
            styles.bulle,
            admin
              ? { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 }
              : { backgroundColor: colors.purple },
          ]}
        >
          <Text style={[styles.auteur, { color: admin ? colors.purple : "#ffffffCC" }]}>
            {admin ? t("support.supportName") : t("support.you")} · {heure(m.date)}
          </Text>
          {m.demandeInfos && (
            <Text style={[styles.demande, { color: "#B45309" }]}>
              {t("support.infoRequested")}
            </Text>
          )}
          {m.pieceId ? (
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => setZoom(sourcePhoto(ticketId, m.pieceId, token))}
            >
              <Image
                source={sourcePhoto(ticketId, m.pieceId, token)}
                style={styles.photo}
                resizeMode="cover"
              />
            </TouchableOpacity>
          ) : null}
          {m.contenu ? (
            <Text style={[styles.contenu, { color: admin ? colors.text : "#fff" }]}>
              {m.contenu}
            </Text>
          ) : null}
        </View>
      </View>
    );
  };

  const entete = ticket ? (
    <View>
      <View
        style={[styles.carte, { backgroundColor: colors.surface, borderColor: colors.border }]}
      >
        <View style={styles.carteHaut}>
          <Text style={[styles.meta, { color: colors.textSecondary }]}>
            #{ticket.id} · {t(`support.categories.${ticket.categorie}`)}
          </Text>
          <StatutBadge statut={ticket.statut} />
        </View>
        <Text style={[styles.sujet, { color: colors.text }]}>{ticket.sujet}</Text>
        {ticket.description ? (
          <Text style={[styles.description, { color: colors.textSecondary }]}>
            {ticket.description}
          </Text>
        ) : null}
        <Text style={[styles.date, { color: colors.textMuted }]}>{heure(ticket.dateCreation)}</Text>
      </View>

      {ticket.statut === "EN_ATTENTE_UTILISATEUR" && (
        <View style={[styles.bandeau, { backgroundColor: "#FFF4E0" }]}>
          <Ionicons name="alert-circle-outline" size={18} color="#B45309" />
          <Text style={[styles.bandeauTexte, { color: "#7C4A03" }]}>
            {t("support.waitingForYou")}
          </Text>
        </View>
      )}
      {ticket.decision ? (
        <View style={[styles.bandeau, { backgroundColor: "#E6F6EC" }]}>
          <Ionicons name="checkmark-circle-outline" size={18} color="#15803D" />
          <Text style={[styles.bandeauTexte, { color: "#14532D" }]}>
            <Text style={{ fontWeight: "800" }}>{t("support.decision")} </Text>
            {ticket.decision}
          </Text>
        </View>
      ) : null}
      {!data.messages?.length && !ferme && (
        <Text style={[styles.attente, { color: colors.textSecondary }]}>
          {t("support.waitingForTeam")}
        </Text>
      )}
    </View>
  ) : null;

  return (
    <View style={[formStyles.screen, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={colors.statusBar} />
      <FormHeader
        title={t("support.ticketTitle")}
        onBack={() => navigation.goBack()}
        colors={colors}
      />

      {!data ? (
        erreur ? (
          <Text style={[styles.erreur, { margin: 16 }]}>{erreur}</Text>
        ) : (
          <ActivityIndicator color={colors.purple} style={{ marginTop: 40 }} />
        )
      ) : (
        <KeyboardSafeView scroll={false}>
          <FlatList
            ref={liste}
            data={data.messages || []}
            keyExtractor={(m) => String(m.id)}
            renderItem={renderMessage}
            ListHeaderComponent={entete}
            contentContainerStyle={styles.liste}
            keyboardShouldPersistTaps="handled"
            onContentSizeChange={() => liste.current?.scrollToEnd({ animated: false })}
          />

          {ferme ? (
            <View style={[styles.ferme, { borderTopColor: colors.border, backgroundColor: colors.surface }]}>
              <Text style={[styles.fermeTexte, { color: colors.textSecondary }]}>
                {t("support.closedBanner")}
              </Text>
              <TouchableOpacity
                onPress={() => navigation.replace("SupportNewTicket")}
                style={[styles.fermeBtn, { backgroundColor: colors.purple }]}
                activeOpacity={0.85}
              >
                <Text style={styles.fermeBtnTexte}>{t("support.newTicket")}</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={[styles.saisie, { borderTopColor: colors.border, backgroundColor: colors.surface }]}>
              <TouchableOpacity
                onPress={photo}
                disabled={envoi}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                style={styles.iconBtn}
              >
                <Ionicons name="image-outline" size={24} color={colors.purple} />
              </TouchableOpacity>
              <TextInput
                style={[
                  styles.input,
                  { color: colors.text, backgroundColor: colors.background, borderColor: colors.border },
                ]}
                value={texte}
                onChangeText={setTexte}
                placeholder={t("support.replyPlaceholder")}
                placeholderTextColor={colors.textMuted}
                multiline
                maxLength={5000}
              />
              <TouchableOpacity
                onPress={envoyer}
                disabled={envoi || !texte.trim()}
                style={[
                  styles.sendBtn,
                  { backgroundColor: colors.purple, opacity: envoi || !texte.trim() ? 0.5 : 1 },
                ]}
              >
                {envoi ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <Ionicons name="send" size={18} color="#fff" />
                )}
              </TouchableOpacity>
            </View>
          )}
        </KeyboardSafeView>
      )}

      <Modal visible={!!zoom} transparent animationType="fade" onRequestClose={() => setZoom(null)}>
        <Pressable style={styles.zoomFond} onPress={() => setZoom(null)}>
          {zoom ? <Image source={zoom} style={styles.zoomImage} resizeMode="contain" /> : null}
        </Pressable>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  liste: { padding: 16, paddingBottom: 20 },
  carte: { borderRadius: 16, borderWidth: 1, padding: 14, marginBottom: 12 },
  carteHaut: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  meta: { fontSize: 12, flexShrink: 1 },
  sujet: { fontSize: 16, fontWeight: "800", marginTop: 8 },
  description: { fontSize: 14, lineHeight: 20, marginTop: 6 },
  date: { fontSize: 11.5, marginTop: 8 },
  bandeau: {
    flexDirection: "row",
    gap: 8,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    alignItems: "flex-start",
  },
  bandeauTexte: { flex: 1, fontSize: 13.5, lineHeight: 19 },
  attente: { fontSize: 13, textAlign: "center", marginVertical: 12, lineHeight: 19 },
  ligne: { flexDirection: "row", marginBottom: 10 },
  gauche: { justifyContent: "flex-start" },
  droite: { justifyContent: "flex-end" },
  bulle: { maxWidth: "82%", borderRadius: 16, paddingHorizontal: 12, paddingVertical: 8 },
  auteur: { fontSize: 11, fontWeight: "700", marginBottom: 3 },
  demande: { fontSize: 11.5, fontWeight: "700", marginBottom: 3 },
  contenu: { fontSize: 14.5, lineHeight: 20 },
  photo: { width: 200, height: 200, borderRadius: 12, marginVertical: 4, backgroundColor: "#0000001A" },
  saisie: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 14,
    borderTopWidth: 1,
  },
  iconBtn: { paddingBottom: 8 },
  input: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingTop: 9,
    paddingBottom: 9,
    maxHeight: 120,
    fontSize: 14.5,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  ferme: { padding: 16, borderTopWidth: 1, gap: 10 },
  fermeTexte: { fontSize: 13.5, textAlign: "center" },
  fermeBtn: { borderRadius: 14, paddingVertical: 12, alignItems: "center" },
  fermeBtnTexte: { color: "#fff", fontWeight: "800" },
  erreur: { color: "#D32F2F" },
  zoomFond: { flex: 1, backgroundColor: "#000000EE", justifyContent: "center" },
  zoomImage: { width: "100%", height: "80%" },
});

export default SupportTicketScreen;
