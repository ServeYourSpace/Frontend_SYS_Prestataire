import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigation } from "@react-navigation/native";
import { DashBoardMain, DashboardPrestataire } from "../Components";
import { fetchUser } from "../Features/user/userSlice";
import { ActivityIndicator, View } from "react-native";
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

export default function DashboardRouter() {
  const { userInfos } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigation = useNavigation();
  // pret = la fiche à jour est arrivée (ou a échoué). On n'attend jamais plus de
  // ATTENTE_MAX ms : si le serveur ne répond pas, on affiche le dashboard quand même.
  const [pret, setPret] = useState(false);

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
  }, [dispatch]);

  const sansService = (userInfos?.services?.length ?? 0) <= 0;
  // 1re connexion : aucun métier et parcours jamais terminé -> onboarding guidé.
  const doitOnboarder =
    pret && !!userInfos?.idUtilisateur && sansService && userInfos?.onboardingTermine !== true;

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

  return sansService ? <DashboardPrestataire /> : <DashBoardMain />;
}
