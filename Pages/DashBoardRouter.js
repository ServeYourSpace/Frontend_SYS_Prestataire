import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigation } from "@react-navigation/native";
import { DashBoardMain } from "../Components";
import { fetchUser } from "../Features/user/userSlice";
import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native";
import { useTranslation } from "react-i18next";
import useAppTheme from "../Features/theme/Useapptheme";

// (Pas LoadingPage : elle redirige elle-même vers Dashboard/Home.)
const Attente = () => {
  const { colors } = useAppTheme();
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background }}>
      <ActivityIndicator size="large" color={colors.purple} />
    </View>
  );
};

const ATTENTE_MAX = 6000;

// Serveur injoignable : message + bouton Réessayer au lieu d'un spinner sans fin.
const ErreurConnexion = ({ onRetry }) => {
  const { colors } = useAppTheme();
  const { t } = useTranslation();
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 24, backgroundColor: colors.background }}>
      <Text style={{ color: colors.text, fontSize: 16, textAlign: "center", marginBottom: 16 }}>
        {t("onboarding.erreurChargement")}
      </Text>
      <TouchableOpacity
        onPress={onRetry}
        style={{ backgroundColor: colors.purple, paddingVertical: 12, paddingHorizontal: 28, borderRadius: 24 }}
      >
        <Text style={{ color: "#fff", fontWeight: "700" }}>{t("common.retry")}</Text>
      </TouchableOpacity>
    </View>
  );
};

export default function DashboardRouter() {
  const { userInfos } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigation = useNavigation();
  // pret = la fiche à jour est arrivée (ou a échoué). On n'attend jamais plus de
  // ATTENTE_MAX ms : si le serveur ne répond pas, on affiche le dashboard quand même.
  const [pret, setPret] = useState(false);
  const [essai, setEssai] = useState(0);

  useEffect(() => {
    let fini = false;
    const garde = setTimeout(() => {
      if (!fini) setPret(true);
    }, ATTENTE_MAX);
    dispatch(fetchUser())
      .unwrap()
      .catch((e) => console.log("[DashboardRouter] fetchUser KO:", e))
      .finally(() => {
        fini = true;
        clearTimeout(garde);
        setPret(true);
      });
    return () => clearTimeout(garde);
  }, [dispatch, essai]);

  const sansService = (userInfos?.services?.length ?? 0) <= 0;
  // Aucun métier -> onboarding guidé, toujours (l'ancienne page « liste des
  // services » n'est plus utilisée). Le serveur exige au moins un métier pour
  // terminer l'onboarding, donc on ne peut pas tourner en boucle.
  const doitOnboarder = pret && !!userInfos?.idUtilisateur && sansService;

  useEffect(() => {
    if (!doitOnboarder) return;
    try {
      navigation.reset({ index: 0, routes: [{ name: "OnboardingPrestataire" }] });
    } catch (e) {
      console.log("[DashboardRouter] navigation onboarding KO:", e);
    }
  }, [doitOnboarder, navigation]);

  // Spinner seulement tant qu'on n'a encore aucune fiche en mémoire.
  if (!pret && !userInfos?.idUtilisateur) return <Attente />;

  if (!userInfos?.idUtilisateur) {
    return (
      <ErreurConnexion
        onRetry={() => {
          setPret(false);
          setEssai((n) => n + 1);
        }}
      />
    );
  }
  // Sans métier : la redirection vers l'onboarding est en cours.
  if (sansService) return <Attente />;
  return <DashBoardMain />;
}
