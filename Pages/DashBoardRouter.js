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

export default function DashboardRouter() {
  const { userInfos } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const [pret, setPret] = useState(false);

  useEffect(() => {
    dispatch(fetchUser())
      .unwrap()
      .catch(() => {})
      .finally(() => setPret(true));
  }, [dispatch]);

  const sansService = (userInfos?.services?.length ?? 0) <= 0;
  // 1re connexion : aucun métier et parcours jamais terminé -> onboarding guidé.
  const doitOnboarder =
    pret && !!userInfos?.idUtilisateur && sansService && userInfos?.onboardingTermine !== true;

  useEffect(() => {
    if (doitOnboarder) {
      navigation.reset({ index: 0, routes: [{ name: "OnboardingPrestataire" }] });
    }
  }, [doitOnboarder, navigation]);

  if (!pret && !userInfos?.idUtilisateur) return <Attente />;
  if (doitOnboarder) return <Attente />;

  return sansService ? <DashboardPrestataire /> : <DashBoardMain />;
}
