import React, { useState } from "react";
import { View, StyleSheet, ScrollView } from "react-native";
import CardService from "./CardService";
import FormAddService from "./FormAddService";
import TableDisponibilitePrestataire from "./TableDisponibilitePrestataire";
import GreetingText from "./GreetingText";
import FooterNav from "./FooterNav";
import ButtonAddServicePrestataire from "./ButtonAddServicePrestataire";
import { addService } from "../Features/services/servicesSlice";
import { useDispatch } from "react-redux";
import LogoutModal from "./LogoutModal";
import { logoutUser } from "../Features/user/userSlice";
import { useNavigation } from "@react-navigation/native";
import { BackHandler } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback } from "react";
const DashboardPrestataire = () => {
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const [showForm, setShowForm] = useState(false);
  const [showTable, setShowTable] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        setShowLogoutModal(true); // 🔥 ouvrir modal
        return true; // 🔥 bloquer fermeture app
      };

      BackHandler.addEventListener("hardwareBackPress", onBackPress);

      return () =>
        BackHandler.removeEventListener("hardwareBackPress", onBackPress);
    }, []),
  );
  // if (showLogoutModal) {
  //   setShowLogoutModal(false);
  // } else {
  //   setShowLogoutModal(true);
  // }
  const handleLogout = () => {
    setShowLogoutModal(false);
    dispatch(logoutUser());
    navigation.reset({
      index: 0,
      routes: [{ name: "Login" }],
    });
  };
  // Fonction pour ajouter le service
  const handleAddService = async ({ intitule, detail }) => {
    try {
      await dispatch(
        addService({
          nom: intitule, // ← mapping correct
          description: detail, // ← mapping correct
          // prestateur: { idUtilisateur: 2 }, // à remplacer par ton id réel ////////////+++> a voir ici
        }),
      ).unwrap();
    } catch (error) {
      console.log("Erreur ajout service:", error);
      throw error; // pour que le formulaire affiche le message
    }
  };

  return (
    <View style={styles.container}>
      <LogoutModal
        visible={showLogoutModal}
        onConfirm={handleLogout}
        onCancel={() => setShowLogoutModal(false)}
      />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <GreetingText />

        <CardService />

        <ButtonAddServicePrestataire onPress={() => setShowForm(true)} />

        {showTable && <TableDisponibilitePrestataire />}
      </ScrollView>

      <FormAddService
        visible={showForm}
        onClose={() => setShowForm(false)}
        onSubmit={handleAddService} // <-- ajouté ici
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f7f5fa" },
  scrollContent: {
    paddingBottom: 100,
  },
  addButtonContainer: {
    alignItems: "center",
    marginVertical: 16,
  },
});

export default DashboardPrestataire;
