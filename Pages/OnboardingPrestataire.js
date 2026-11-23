import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  BackHandler,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import Toast from "react-native-toast-message";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { useFocusEffect } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import useAppTheme from "../Features/theme/Useapptheme";
import { fetchUser } from "../Features/user/userSlice";
import { uploadProfilePhoto, errorMessage } from "../Features/account/accountApi";
import {
  getCatalogue,
  getCommissionTaux,
  getOnboarding,
  saveOnboarding,
} from "../Features/onboarding/onboardingApi";
import StepWelcome from "../Components/onboarding/StepWelcome";
import StepMetiers, { MAX_METIERS } from "../Components/onboarding/StepMetiers";
import StepTarifs, { tarifKey } from "../Components/onboarding/StepTarifs";
import StepZone from "../Components/onboarding/StepZone";
import StepDispo from "../Components/onboarding/StepDispo";
import StepProfil from "../Components/onboarding/StepProfil";
import StepGains from "../Components/onboarding/StepGains";
import StepApercu from "../Components/onboarding/StepApercu";
import Confetti from "../Components/onboarding/Confetti";

const STEPS = ["welcome", "metiers", "tarifs", "zone", "dispo", "profil", "gains", "apercu"];
const OPTIONNELLES = ["tarifs", "zone", "dispo", "profil"];
const DERNIERE = STEPS.length - 1;

/**
 * Parcours de 1re connexion du prestataire.
 * Chaque « Continuer » enregistre l'étape côté serveur : on peut quitter
 * l'app et reprendre au même endroit. route.params.startAt ouvre une étape
 * précise (depuis la carte « Profil complété à X % » du dashboard).
 */
export default function OnboardingPrestataire({ navigation, route }) {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useAppTheme();
  const { userInfos } = useSelector((s) => s.user);
  const startAt = route?.params?.startAt;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [step, setStep] = useState(0);
  const [dejaTermine, setDejaTermine] = useState(false);
  const [fete, setFete] = useState(false);

  const [catalogue, setCatalogue] = useState([]);
  const [taux, setTaux] = useState(0.2);
  const [serviceIds, setServiceIds] = useState([]);
  const [tarifs, setTarifs] = useState({});
  const [ville, setVille] = useState("");
  const [rayon, setRayon] = useState(null);
  const [dispo, setDispo] = useState({});
  const [urgences, setUrgences] = useState(false);
  const [bio, setBio] = useState("");
  const [experience, setExperience] = useState(0);
  const [photo, setPhoto] = useState(null);
  const [uploading, setUploading] = useState(false);

  const scrollRef = useRef(null);
  const slide = useRef(new Animated.Value(1)).current;
  const dir = useRef(1);
  const progress = useRef(new Animated.Value(0)).current;

  // ── Chargement : catalogue + état sauvegardé ──
  const charger = useCallback(async () => {
    setLoading(true);
    try {
      const [cat, ob, tx] = await Promise.all([getCatalogue(), getOnboarding(), getCommissionTaux()]);
      const actifs = (cat || []).filter((s) => s.actif !== false);
      setCatalogue(actifs);
      setTaux(tx);
      setServiceIds(ob.serviceIds || []);
      const map = {};
      (ob.tarifs || []).forEach((tr) => {
        map[tarifKey(tr.serviceId, tr.sousServiceId)] = {
          serviceId: tr.serviceId,
          sousServiceId: tr.sousServiceId,
          prix: tr.prix != null ? String(tr.prix) : "",
          typeTarif: tr.typeTarif || "FIXE",
        };
      });
      setTarifs(map);
      setVille(ob.ville || userInfos?.ville || "");
      setRayon(ob.rayonKm || null);
      setDispo(ob.disponibilites || {});
      setUrgences(!!ob.accepteUrgences);
      setBio(ob.bio || "");
      setExperience(ob.experienceAnnees || 0);
      setPhoto(ob.userImage || userInfos?.userImage || null);
      setDejaTermine(!!ob.termine);
      const depart = startAt != null ? startAt : ob.termine ? 0 : Math.min(ob.etape || 0, DERNIERE);
      setStep(depart);
    } catch (e) {
      Toast.show({ type: "error", text1: t("onboarding.erreurChargement"), text2: errorMessage(e, undefined) });
    } finally {
      setLoading(false);
    }
  }, [startAt, t, userInfos?.ville, userInfos?.userImage]);

  useEffect(() => {
    charger();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Animation entre les étapes ──
  useEffect(() => {
    slide.setValue(0);
    Animated.spring(slide, { toValue: 1, useNativeDriver: true, friction: 9, tension: 60 }).start();
    Animated.timing(progress, { toValue: step / DERNIERE, duration: 400, useNativeDriver: false }).start();
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [step, slide, progress]);

  const aller = (n) => {
    dir.current = n > step ? 1 : -1;
    setStep(Math.max(0, Math.min(n, DERNIERE)));
  };

  const retour = useCallback(() => {
    if (step > 0 && startAt == null) {
      aller(step - 1);
      return true;
    }
    if (dejaTermine || startAt != null) {
      navigation.goBack();
      return true;
    }
    return true; // 1re connexion, étape 0 : on ne sort pas du parcours par le bouton retour
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, startAt, dejaTermine, navigation]);

  useFocusEffect(
    useCallback(() => {
      const sub = BackHandler.addEventListener("hardwareBackPress", retour);
      return () => sub.remove();
    }, [retour]),
  );

  // ── Données de chaque étape ──
  const toggleMetier = (id) => {
    setServiceIds((prev) => {
      if (prev.includes(id)) {
        setTarifs((tf) => Object.fromEntries(Object.entries(tf).filter(([, v]) => v.serviceId !== id)));
        return prev.filter((x) => x !== id);
      }
      if (prev.length >= MAX_METIERS) return prev;
      return [...prev, id];
    });
  };

  const servicesChoisis = serviceIds.map((id) => catalogue.find((s) => s.id === id)).filter(Boolean);
  const tarifsListe = Object.values(tarifs)
    .filter((tr) => serviceIds.includes(tr.serviceId))
    .map((tr) => ({ ...tr, prix: tr.typeTarif === "DEVIS" ? null : Number(tr.prix) }));

  const patchEtape = () => {
    switch (STEPS[step]) {
      case "metiers":
        if (serviceIds.length === 0) throw new Error(t("onboarding.metiers.erreur"));
        return { serviceIds };
      case "tarifs": {
        const invalide = tarifsListe.find((tr) => tr.typeTarif !== "DEVIS" && !(tr.prix > 0));
        if (invalide) throw new Error(t("onboarding.tarifs.erreurPrix"));
        return { tarifs: tarifsListe };
      }
      case "zone":
        if (rayon && !ville.trim()) throw new Error(t("onboarding.zone.erreurVille"));
        return { ville: ville.trim() || null, rayonKm: rayon };
      case "dispo":
        return { disponibilites: dispo, accepteUrgences: urgences };
      case "profil":
        return { bio, experienceAnnees: experience };
      default:
        return {};
    }
  };

  const continuer = async () => {
    let patch;
    try {
      patch = patchEtape();
    } catch (e) {
      Toast.show({ type: "error", text1: e.message });
      return;
    }
    const fin = step === DERNIERE;
    setSaving(true);
    try {
      await saveOnboarding({ ...patch, etape: Math.min(step + 1, DERNIERE), ...(fin ? { termine: true } : {}) });
      if (fin) {
        setFete(true);
      } else if (startAt != null && dejaTermine) {
        // Ouvert depuis le dashboard pour compléter un point : on y retourne.
        Toast.show({ type: "success", text1: t("onboarding.enregistre") });
        dispatch(fetchUser());
        navigation.goBack();
      } else {
        aller(step + 1);
      }
    } catch (e) {
      Toast.show({ type: "error", text1: t("onboarding.erreurEnregistrement"), text2: errorMessage(e, undefined) });
    } finally {
      setSaving(false);
    }
  };

  const passer = async () => {
    try {
      await saveOnboarding({ etape: step + 1 });
    } catch (_) {
      // pas bloquant : on avance quand même
    }
    aller(step + 1);
  };

  const finir = useCallback(async () => {
    await dispatch(fetchUser());
    navigation.reset({ index: 0, routes: [{ name: "Dashboard" }] });
  }, [dispatch, navigation]);

  const choisirPhoto = async () => {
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
      const u = await uploadProfilePhoto(result.assets[0].uri);
      setPhoto(u?.userImage || result.assets[0].uri);
      dispatch(fetchUser());
    } catch (e) {
      Toast.show({ type: "error", text1: t("profile.photoError"), text2: errorMessage(e, undefined) });
    } finally {
      setUploading(false);
    }
  };

  // ── Rendu ──
  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.purple} />
      </View>
    );
  }

  const nom = STEPS[step];
  const contenu = {
    welcome: <StepWelcome prenom={userInfos?.prenom} colors={colors} isDark={isDark} />,
    metiers: <StepMetiers catalogue={catalogue} selectedIds={serviceIds} onToggle={toggleMetier} colors={colors} />,
    tarifs: <StepTarifs services={servicesChoisis} tarifs={tarifs} setTarifs={setTarifs} colors={colors} />,
    zone: <StepZone ville={ville} setVille={setVille} rayon={rayon} setRayon={setRayon} colors={colors} />,
    dispo: <StepDispo dispo={dispo} setDispo={setDispo} urgences={urgences} setUrgences={setUrgences} colors={colors} />,
    profil: (
      <StepProfil
        photo={photo}
        onPickPhoto={choisirPhoto}
        uploading={uploading}
        bio={bio}
        setBio={setBio}
        experience={experience}
        setExperience={setExperience}
        colors={colors}
      />
    ),
    gains: <StepGains taux={taux} colors={colors} />,
    apercu: (
      <StepApercu
        prenom={userInfos?.prenom}
        nom={userInfos?.nom}
        photo={photo}
        services={servicesChoisis}
        tarifsListe={tarifsListe}
        ville={ville}
        rayon={rayon}
        dispo={dispo}
        urgences={urgences}
        bio={bio}
        experience={experience}
        colors={colors}
      />
    ),
  }[nom];

  const libelleBouton =
    step === 0 ? t("onboarding.commencer") : step === DERNIERE ? t("onboarding.cestParti") : t("onboarding.continuer");
  const peutPasser = OPTIONNELLES.includes(nom) && !(startAt != null && dejaTermine);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <StatusBar barStyle={colors.statusBar} backgroundColor={colors.background} />

      {/* En-tête : retour, barre de progression, « Plus tard » */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity
          onPress={retour}
          style={[styles.headerBtn, { opacity: step === 0 && !dejaTermine && startAt == null ? 0 : 1 }]}
          disabled={step === 0 && !dejaTermine && startAt == null}
        >
          <Ionicons
            name={step === 0 || (startAt != null && dejaTermine) ? "close" : "arrow-back"}
            size={24}
            color={colors.text}
          />
        </TouchableOpacity>
        <View style={{ flex: 1, marginHorizontal: 12 }}>
          <View style={[styles.progressBg, { backgroundColor: colors.surfaceAlt }]}>
            <Animated.View
              style={[
                styles.progressFill,
                {
                  backgroundColor: colors.purple,
                  width: progress.interpolate({ inputRange: [0, 1], outputRange: ["4%", "100%"] }),
                },
              ]}
            />
          </View>
          <Text style={[styles.stepTxt, { color: colors.textSecondary }]}>
            {t("onboarding.etapeN", { n: step + 1, total: STEPS.length })}
          </Text>
        </View>
        <TouchableOpacity onPress={passer} disabled={!peutPasser} style={[styles.headerBtn, { opacity: peutPasser ? 1 : 0 }]}>
          <Text style={{ color: colors.purple, fontWeight: "700" }}>{t("onboarding.plusTard")}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          key={nom}
          style={{
            opacity: slide,
            transform: [{ translateX: slide.interpolate({ inputRange: [0, 1], outputRange: [40 * dir.current, 0] }) }],
          }}
        >
          {contenu}
        </Animated.View>
      </ScrollView>

      {/* Bouton principal */}
      <View style={[styles.footer, { paddingBottom: insets.bottom + 14, backgroundColor: colors.background }]}>
        <TouchableOpacity onPress={continuer} disabled={saving || fete} activeOpacity={0.85}>
          <LinearGradient
            colors={isDark ? ["#5B3AC7", "#4C1D95"] : ["#7C3AED", "#5B17EB"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[styles.cta, (saving || fete) && { opacity: 0.7 }]}
          >
            {saving ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Text style={styles.ctaTxt}>{libelleBouton}</Text>
                <Ionicons name={step === DERNIERE ? "rocket" : "arrow-forward"} size={20} color="#fff" style={{ marginLeft: 8 }} />
              </>
            )}
          </LinearGradient>
        </TouchableOpacity>
      </View>

      {fete ? <Confetti onDone={finir} /> : null}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingBottom: 8 },
  headerBtn: { minWidth: 44, height: 44, alignItems: "center", justifyContent: "center" },
  progressBg: { height: 8, borderRadius: 4, overflow: "hidden" },
  progressFill: { height: 8, borderRadius: 4 },
  stepTxt: { fontSize: 11, marginTop: 4, textAlign: "center", fontWeight: "600" },
  scroll: { padding: 20, paddingBottom: 40 },
  footer: { paddingHorizontal: 20, paddingTop: 10 },
  cta: { flexDirection: "row", alignItems: "center", justifyContent: "center", height: 56, borderRadius: 28 },
  ctaTxt: { color: "#fff", fontSize: 17, fontWeight: "800" },
});
