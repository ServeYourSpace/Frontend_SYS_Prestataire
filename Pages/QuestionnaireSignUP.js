import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  TouchableWithoutFeedback,
  TouchableOpacity,
  Keyboard,
  Animated,
  StatusBar,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import {
  PageOneQuestionnaire,
  PageTwoQuestionnaire,
  PageThreeQuestionnaire,
} from "../Components";
import { useDispatch } from "react-redux";
import { signUpUser, loginUser } from "../Features/user/userSlice";
import { useNavigation, useRoute } from "@react-navigation/native";
import SignupResultModal from "../Components/SignupResultModal";
import useAppTheme from "../Features/theme/Useapptheme";
import AsyncStorage from "@react-native-async-storage/async-storage";

// ── Barre de progression segmentée animée ────────────────────────────────────
const ProgressSteps = ({ totalSteps, currentStep }) => {
  const { t } = useTranslation();
  const STEP_LABELS = [
    t("auth.signup.stepInfo"),
    t("auth.signup.stepAccount"),
    t("auth.signup.stepWelcome"),
  ];

  const anims = useRef(
    Array.from({ length: totalSteps }, () => new Animated.Value(0)),
  ).current;

  useEffect(() => {
    anims.forEach((anim, i) => {
      Animated.timing(anim, {
        toValue: i < currentStep ? 1 : 0,
        duration: 380,
        useNativeDriver: false,
      }).start();
    });
  }, [currentStep]);

  return (
    <View style={progressStyles.wrap}>
      <View style={progressStyles.trackRow}>
        {Array.from({ length: totalSteps }).map((_, i) => (
          <View key={i} style={progressStyles.segmentWrap}>
            <View style={progressStyles.segmentTrack}>
              <Animated.View
                style={[
                  progressStyles.segmentFill,
                  {
                    width: anims[i].interpolate({
                      inputRange: [0, 1],
                      outputRange: ["0%", "100%"],
                    }),
                  },
                ]}
              />
            </View>
          </View>
        ))}
      </View>
      <View style={progressStyles.labelsRow}>
        {STEP_LABELS.slice(0, totalSteps).map((label, i) => (
          <Text
            key={label}
            style={[
              progressStyles.label,
              currentStep === i + 1 && progressStyles.labelActive,
            ]}
          >
            {label}
          </Text>
        ))}
      </View>
    </View>
  );
};

// ── Bandeau "préremplis depuis la CIN" ───────────────────────────────────────
const CinPrefillBanner = ({ colors, isDark }) => {
  const { t } = useTranslation();
  const bannerBg = isDark ? "#0F2A20" : "#ECFDF5";
  const bannerText = isDark ? "#6EE7B7" : "#065F46";
  return (
    <View style={[styles.prefillBanner, { backgroundColor: bannerBg }]}>
      <Ionicons name="checkmark-circle" size={18} color="#059669" />
      <Text style={[styles.prefillBannerText, { color: bannerText }]}>
        {t("auth.signup.cinVerifiedBanner")}
      </Text>
    </View>
  );
};

const QuestionnaireSignUP = () => {
  const { t } = useTranslation();
  const { colors, isDark } = useAppTheme();
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState(1);
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const route = useRoute();
  const { width, height } = useWindowDimensions();

  const cinPrefill = route.params?.cinPrefill ?? null;

  // Dégradé du fond global (visible derrière "ServeYourSpace" sur les 3 étapes).
  // isDark: du fond sombre du thème vers le mauve de marque.
  // light: le dégradé mauve classique.
  const backgroundGradient = isDark
    ? [colors.background, colors.surfaceAlt, colors.purpleDark]
    : [colors.purpleDark, colors.purple, colors.purpleLight];

  const [formData, setFormData] = useState({
    prenom: cinPrefill?.prenom ?? "",
    nom: cinPrefill?.nom ?? "",
    email: "",
    motDePasse: "",
    confirmPassword: "",
    telephone: "",
    genre: cinPrefill?.genre ?? "",
    dateNaissance: cinPrefill?.dateNaissance ?? "",
    typeUtilisateur: "PRESTATAIRE",
    photoUri: null,
    cinSessionToken: cinPrefill?.cinSessionToken ?? null,
  });

  const [resultModal, setResultModal] = useState({
    visible: false,
    type: "success",
    message: "",
  });

  const fade = useRef(new Animated.Value(1)).current;
  const slide = useRef(new Animated.Value(0)).current;

  const goToStep = (nextStep) => {
    Animated.parallel([
      Animated.timing(fade, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(slide, {
        toValue: -16,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setStep(nextStep);
      slide.setValue(16);
      Animated.parallel([
        Animated.timing(fade, {
          toValue: 1,
          duration: 220,
          useNativeDriver: true,
        }),
        Animated.timing(slide, {
          toValue: 0,
          duration: 220,
          useNativeDriver: true,
        }),
      ]).start();
    });
  };

  // Après l'inscription on connecte directement le prestataire : son e-mail
  // vient d'être vérifié (OTP) et il vient de choisir son mot de passe.
  // Il arrive ensuite sur l'onboarding (via Dashboard). Si la connexion auto
  // échoue, le compte existe quand même : on l'envoie sur Login, e-mail pré-rempli.
  const [connecte, setConnecte] = useState(false);

  const handleSubmit = async () => {
    const userToSend = { ...formData, confirmPassword: null };
    try {
      await dispatch(signUpUser({ user: userToSend, imageUri: null })).unwrap();
    } catch (error) {
      console.error("Erreur inscription:", error);
      setResultModal({
        visible: true,
        type: "error",
        message:
          typeof error === "string" ? error : t("auth.signup.genericError"),
      });
      return;
    }

    let ok = false;
    try {
      const resp = await dispatch(
        loginUser({ email: formData.email, motDePasse: formData.motDePasse }),
      ).unwrap();
      if (resp?.accessToken) {
        await AsyncStorage.setItem("isLoggedIn", "true");
        await AsyncStorage.setItem("token", resp.accessToken);
        await AsyncStorage.setItem("email", formData.email);
        ok = true;
      }
    } catch (error) {
      console.log("Connexion auto après inscription impossible:", error);
    }
    setConnecte(ok);
    setResultModal({
      visible: true,
      type: "success",
      message: ok
        ? t("auth.signup.successMessage")
        : t("auth.signup.successLoginManuel"),
    });
  };

  const closeResultModal = () => {
    const wasSuccess = resultModal.type === "success";
    setResultModal((prev) => ({ ...prev, visible: false }));
    if (!wasSuccess) return;
    if (connecte) {
      navigation.reset({ index: 0, routes: [{ name: "Dashboard" }] });
    } else {
      navigation.reset({
        index: 0,
        routes: [{ name: "Login", params: { email: formData.email } }],
      });
    }
  };

  const retrySubmit = () => {
    setResultModal((prev) => ({ ...prev, visible: false }));
    handleSubmit();
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <PageOneQuestionnaire
            formData={formData}
            setFormData={setFormData}
            setStep={goToStep}
          />
        );
      case 2:
        return (
          <PageTwoQuestionnaire
            formData={formData}
            setFormData={setFormData}
            setStep={goToStep}
          />
        );
      case 3:
        return (
          <PageThreeQuestionnaire
            formData={formData}
            setFormData={setFormData}
            handleSubmit={handleSubmit}
            navigation={navigation}
          />
        );
      default:
        return (
          <Text style={{ textAlign: "center", color: colors.text }}>
            {t("auth.signup.formComplete")}
          </Text>
        );
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior="padding"
      keyboardVerticalOffset={Platform.OS === "ios" ? 80 : 0}
    >
      {/* colors.purple/purpleDark/purpleLight viennent de "shared" dans le thème :
          identiques en light/dark. On construit donc un dégradé distinct par
          thème à partir de valeurs qui, elles, changent (background, surfaceAlt). */}
      <StatusBar
        barStyle="light-content"
        backgroundColor={backgroundGradient[0]}
      />
      <LinearGradient
        colors={backgroundGradient}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      <View style={[styles.blob, styles.blobTop]} />
      <Image
        source={require("../assets/images/SYS_white.png")}
        style={[
          styles.logoIconTwo,
          {
            width: width * 0.8,
            height: width * 0.8,
            top: -height * 0.1,
            right: -width * 0.25,
          },
        ]}
      />
      <View style={[styles.blob, styles.blobBottom]} />

      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.container, { paddingTop: insets.top + 24 }]}>
            {step > 1 && (
              <TouchableOpacity
                style={styles.backBtn}
                onPress={() => goToStep(step - 1)}
                activeOpacity={0.7}
              >
                <Ionicons name="arrow-back" size={18} color="#fff" />
              </TouchableOpacity>
            )}

            <View style={styles.headerWrap}>
              <View style={styles.logoBadge}>
                <Image
                  source={require("../assets/images/SyS_Logo.png")}
                  style={styles.logoIcon}
                />
              </View>
              <Text style={styles.logo}>ServeYourSpace</Text>
              <Text style={styles.tagline}>
                {cinPrefill
                  ? t("auth.signup.subtitleAfterCin")
                  : t("auth.signup.subtitleDefault")}
              </Text>
            </View>

            <ProgressSteps totalSteps={3} currentStep={step} />

            <Animated.View
              style={[
                styles.formContainer,
                { backgroundColor: colors.surface },
                { opacity: fade, transform: [{ translateY: slide }] },
              ]}
            >
              {step === 1 && cinPrefill && (
                <CinPrefillBanner colors={colors} isDark={isDark} />
              )}
              {renderStep()}
            </Animated.View>

            <TouchableOpacity
              onPress={() => navigation.navigate("Login")}
              style={styles.loginLink}
              activeOpacity={0.7}
            >
              <Text style={styles.loginLinkText}>
                {t("auth.signup.alreadyHaveAccount")}{" "}
                <Text style={styles.loginLinkStrong}>
                  {t("auth.signup.signIn")}
                </Text>
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </TouchableWithoutFeedback>

      <SignupResultModal
        visible={resultModal.visible}
        type={resultModal.type}
        message={resultModal.message}
        onClose={closeResultModal}
        onRetry={resultModal.type === "error" ? retrySubmit : undefined}
      />
    </KeyboardAvoidingView>
  );
};

export default QuestionnaireSignUP;

const styles = StyleSheet.create({
  scrollContainer: { flexGrow: 1 },
  container: {
    flex: 1,
    alignItems: "center",
    paddingTop: 56,
    paddingBottom: 40,
    paddingHorizontal: 20,
  },
  blob: {
    position: "absolute",
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  blobTop: { width: 220, height: 220, top: -60, right: -60 },
  blobBottom: { width: 180, height: 180, bottom: 40, left: -70 },
  backBtn: {
    position: "absolute",
    top: 16,
    left: 16,
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
  headerWrap: { alignItems: "center", marginBottom: 22 },
  logoBadge: {
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
  },
  logo: { color: "#fff", fontSize: 24, fontWeight: "800", letterSpacing: -0.3 },
  tagline: {
    color: "rgba(255,255,255,0.75)",
    fontSize: 13,
    marginTop: 4,
    fontWeight: "500",
  },
  logoIcon: {
    width: 100,
    height: 100,
    resizeMode: "contain",
    tintColor: "#fff",
  },
  logoIconTwo: {
    position: "absolute",
    resizeMode: "contain",
    tintColor: "rgba(255,255,255,0.15)",
  },
  formContainer: {
    width: "100%",
    borderRadius: 24,
    padding: 22,
    marginTop: 8,
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 10,
  },
  prefillBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
  },
  prefillBannerText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
  },
  loginLink: { marginTop: 22 },
  loginLinkText: { color: "rgba(255,255,255,0.8)", fontSize: 13 },
  loginLinkStrong: { color: "#fff", fontWeight: "700" },
});

const progressStyles = StyleSheet.create({
  wrap: { width: "100%", marginBottom: 6 },
  trackRow: { flexDirection: "row", gap: 6 },
  segmentWrap: { flex: 1 },
  segmentTrack: {
    height: 5,
    borderRadius: 3,
    backgroundColor: "rgba(255,255,255,0.25)",
    overflow: "hidden",
  },
  segmentFill: { height: 5, borderRadius: 3, backgroundColor: "#fff" },
  labelsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
  },
  label: { fontSize: 10, color: "rgba(255,255,255,0.55)", fontWeight: "600" },
  labelActive: { color: "#fff" },
});
