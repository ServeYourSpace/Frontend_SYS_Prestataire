import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  SafeAreaView,
  Modal,
  ScrollView,
  Dimensions,
  TextInput,
} from "react-native";
import { useSelector, useDispatch } from "react-redux";
import { setNotifications, markAsReadLocal } from "../Features/notifications/notificationSlice";
import { Ionicons } from "@expo/vector-icons";
import axios from "axios";
import { url } from "../utils/axios";
import FooterNav from "../Components/FooterNav";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

const NotificationScreen = () => {
  const dispatch = useDispatch();
  const { userInfos } = useSelector((state) => state.user);
  const { list, unreadCount } = useSelector((state) => state.notifications);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // États pour le détail et la négociation
  const [selectedNotif, setSelectedNotif] = useState(null);
  const [propositionDetail, setPropositionDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [negotiatedPrice, setNegotiatedPrice] = useState("");
  const [isSending, setIsSending] = useState(false); // Pour bloquer le bouton pendant l'envoi

  // Feedback stylé
  const [feedback, setFeedback] = useState({ visible: false, message: "", type: "success" });

  const showFeedback = (message, type = "success") => {
    setFeedback({ visible: true, message, type });
    setTimeout(() => setFeedback({ visible: false, message: "", type: "success" }), 3000);
  };

  const fetchNotifications = async () => {
    try {
      const response = await axios.get(`${url}/api/v1/notifications/user/${userInfos.idUtilisateur}`);
      const sorted = response.data.sort((a, b) => new Date(b.dateEnvoi) - new Date(a.dateEnvoi));
      dispatch(setNotifications(sorted));
    } catch (error) {
      console.error("Erreur fetch notifications:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleOpenDetails = async (item) => {
    setSelectedNotif(item);
    setDetailLoading(true);

    try {
      const response = await axios.get(`${url}/api/v1/propositions/${item.proposition.id}/details`);
      setPropositionDetail(response.data);
      setNegotiatedPrice(response.data.prixPropose.toString());

      if (!item.lue) {
        await axios.put(`${url}/api/v1/notifications/${item.id}/read`);
        dispatch(markAsReadLocal(item.id));
      }
    } catch (e) {
      showFeedback("Impossible de charger les détails.", "error");
    } finally {
      setDetailLoading(false);
    }
  };

  const closeModal = () => {
    setSelectedNotif(null);
    setPropositionDetail(null);
    setNegotiatedPrice("");
    setIsSending(false);
  };

  const adjustPrice = (amount) => {
    const currentPrice = parseFloat(negotiatedPrice) || 0;
    const originalPrice = propositionDetail.prixPropose;
    const newPrice = currentPrice + amount;

    const difference = Math.abs(newPrice - originalPrice);

    if (difference > 20) {
      showFeedback("Limite d'ajustement atteinte", "error");
      return;
    }

    if (newPrice >= 0) {
      setNegotiatedPrice(newPrice.toString());
    }
  };

  const handleSendCounterOffer = async () => {
    if (!negotiatedPrice || isNaN(negotiatedPrice)) {
      showFeedback("Veuillez entrer un montant valide.", "error");
      return;
    }

    setIsSending(true);
    try {
      await axios.post(`${url}/api/v1/propositions/negotiate`, {
        propositionId: propositionDetail.id,
        prestataireId: userInfos.idUtilisateur,
        nouveauPrix: parseFloat(negotiatedPrice),
      });

      // Affiche le succès d'abord
      showFeedback("Votre proposition a été envoyée !");

      // Attend que le toast soit vu avant de fermer
      setTimeout(() => {
        closeModal();
      }, 1500);

    } catch (e) {
      setIsSending(false);
      showFeedback("Une erreur est survenue lors de l'envoi.", "error");
    }
  };

  const handleAcceptOffer = async () => {
      setIsSending(true); // On réutilise cet état pour le chargement
      try {
        const response = await axios.post(`${url}/api/v1/propositions/${propositionDetail.id}/accept`);

        if (response.status === 200) {
          showFeedback("Offre acceptée avec succès !", "success");

          // On attend un peu pour que l'utilisateur voie le message
          setTimeout(() => {
            closeModal();
            fetchNotifications(); // On rafraîchit la liste pour voir le statut "ACCEPTE"
          }, 1500);
        }
      } catch (e) {
        console.error("Erreur lors de l'acceptation:", e);
        showFeedback("Erreur lors de l'acceptation de l'offre.", "error");
      } finally {
        setIsSending(false);
      }
    };

  const renderItem = ({ item }) => {
    const isUnread = !item.lue;
    return (
      <TouchableOpacity
        activeOpacity={0.8}
        style={[styles.card, isUnread && styles.unreadCard]}
        onPress={() => handleOpenDetails(item)}
      >
        <View style={styles.cardHeader}>
          <View style={[styles.iconBox, isUnread ? styles.iconBoxUnread : styles.iconBoxRead]}>
            <Ionicons name={isUnread ? "flash" : "notifications-outline"} size={22} color={isUnread ? "#fff" : "#8a47fa"} />
          </View>
          <View style={styles.headerText}>
            <Text style={[styles.title, isUnread && styles.boldText]}>{item.titre}</Text>
            <Text style={styles.time}>{new Date(item.dateEnvoi).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</Text>
          </View>
          {isUnread && <View style={styles.activeDot} />}
        </View>
        <View style={styles.cardBody}>
          <Text style={styles.message} numberOfLines={2}>{item.contenu}</Text>
        </View>
        <View style={styles.cardFooter}>
          <Text style={styles.actionText}>Détails de la proposition</Text>
          <Ionicons name="chevron-forward" size={16} color="#8a47fa" />
        </View>
      </TouchableOpacity>
    );
  };

  const isCurrentUserClient = propositionDetail?.clientNom?.includes(userInfos.nom);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.mainContainer}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Notifications</Text>
        </View>

        {loading ? (
          <ActivityIndicator size="large" color="#8a47fa" style={{ marginTop: 50 }} />
        ) : (
          <FlatList
            data={list}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderItem}
            contentContainerStyle={styles.listPadding}
            showsVerticalScrollIndicator={false}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={fetchNotifications} colors={["#8a47fa"]} />}
          />
        )}
      </View>

      <Modal visible={!!selectedNotif} animationType="slide" transparent={true} onRequestClose={closeModal}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />
            <TouchableOpacity style={styles.closeModalIcon} onPress={closeModal}>
              <Ionicons name="close-circle" size={32} color="#DDD" />
            </TouchableOpacity>

            {detailLoading ? (
              <View style={styles.loaderContainer}>
                <ActivityIndicator size="large" color="#8a47fa" />
                <Text style={styles.loaderText}>Chargement...</Text>
              </View>
            ) : propositionDetail ? (
              <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.modalBody}>
                <View style={styles.serviceBadge}>
                  <Text style={styles.serviceBadgeText}>{propositionDetail.serviceNom}</Text>
                </View>

                <Text style={styles.detailTitle}>
                   {isCurrentUserClient ? "Offre reçue" : `Demande de ${propositionDetail.clientNom}`}
                </Text>

                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Services demandés</Text>
                  {propositionDetail.sousServices.map((ss) => (
                    <View key={ss.id} style={styles.ssItem}>
                      <Ionicons name="checkmark-circle" size={20} color="#8a47fa" />
                      <Text style={styles.ssText}>{ss.nom}</Text>
                      <Text style={styles.ssPrice}>{ss.montant} DH</Text>
                    </View>
                  ))}
                </View>

                <View style={styles.modalSeparator} />

                {!isCurrentUserClient ? (
                  <>
                    <View style={styles.negotiationContainer}>
                      <Text style={styles.negotiationLabel}>Le client propose : {propositionDetail.prixPropose} DH</Text>

                      <View style={styles.stepperContainer}>
                        <TouchableOpacity style={styles.stepBtn} onPress={() => adjustPrice(-1)}>
                          <Ionicons name="remove" size={24} color="#8a47fa" />
                        </TouchableOpacity>

                        <View style={styles.priceInputWrapper}>
                          <TextInput
                            style={styles.priceInput}
                            keyboardType="numeric"
                            value={negotiatedPrice}
                            onChangeText={setNegotiatedPrice}
                            editable={!isSending}
                          />
                          <Text style={styles.currencyLabel}>DH</Text>
                        </View>

                        <TouchableOpacity style={styles.stepBtn} onPress={() => adjustPrice(1)}>
                          <Ionicons name="add" size={24} color="#8a47fa" />
                        </TouchableOpacity>
                      </View>
                    </View>

                    <TouchableOpacity
                        style={[styles.mainActionBtn, isSending && {opacity: 0.7}]}
                        onPress={handleSendCounterOffer}
                        disabled={isSending}
                    >
                      {isSending ? (
                          <ActivityIndicator color="#fff" />
                      ) : (
                          <>
                            <Ionicons name="paper-plane" size={20} color="#fff" style={{marginRight: 10}} />
                            <Text style={styles.mainActionText}>Envoyer ma proposition</Text>
                          </>
                      )}
                    </TouchableOpacity>
                  </>
                ) : (
                  <>
                    <View style={styles.priceDisplayContainer}>
                      <Text style={styles.priceDisplayText}>{propositionDetail.prixPropose} DH</Text>
                      <Text style={styles.priceDisplayLabel}>Prix proposé par le prestataire</Text>
                    </View>
                    <TouchableOpacity style={[styles.mainActionBtn, {backgroundColor: '#28a745'}]} onPress={handleAcceptOffer}>
                      <Ionicons name="checkmark-done-circle" size={24} color="#fff" style={{marginRight: 10}} />
                      <Text style={styles.mainActionText}>Accepter l'offre</Text>
                    </TouchableOpacity>
                  </>
                )}

                <TouchableOpacity style={styles.secondaryBtn} onPress={closeModal}>
                  <Text style={styles.secondaryBtnText}>Fermer</Text>
                </TouchableOpacity>
              </ScrollView>
            ) : null}

            {/* --- FEEDBACK TOAST À L'INTÉRIEUR DU MODAL --- */}
            {feedback.visible && (
              <View style={[styles.modalToast, feedback.type === "error" ? styles.toastError : styles.toastSuccess]}>
                <Ionicons name={feedback.type === "success" ? "checkmark-circle" : "warning"} size={20} color="#fff" />
                <Text style={styles.toastText}>{feedback.message}</Text>
              </View>
            )}
          </View>
        </View>
      </Modal>

      <FooterNav />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#FDFDFF" },
  mainContainer: { flex: 1 },
  header: { paddingHorizontal: 25, paddingTop: 20, paddingBottom: 15 },
  headerTitle: { fontSize: 32, fontWeight: "800", color: "#1A1A1A" },
  listPadding: { paddingHorizontal: 20, paddingBottom: 100 },
  card: { backgroundColor: "#fff", borderRadius: 24, padding: 20, marginBottom: 16, elevation: 4, shadowColor: "#000", shadowOpacity: 0.08, shadowRadius: 12, borderWidth: 1, borderColor: '#F0F0F0' },
  unreadCard: { backgroundColor: "#F9F7FF", borderLeftWidth: 5, borderLeftColor: "#8a47fa" },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  iconBox: { width: 44, height: 44, borderRadius: 15, justifyContent: 'center', alignItems: 'center' },
  iconBoxUnread: { backgroundColor: '#8a47fa' },
  iconBoxRead: { backgroundColor: '#F0F0F0' },
  headerText: { flex: 1, marginLeft: 12 },
  title: { fontSize: 15, color: "#333", fontWeight: '500' },
  boldText: { fontWeight: '700', color: '#1A1A1A' },
  time: { fontSize: 11, color: "#AAA" },
  activeDot: { width: 8, height: 8, backgroundColor: '#FF4B4B', borderRadius: 4, marginLeft: 10 },
  cardBody: { marginBottom: 15 },
  message: { fontSize: 14, color: "#666", lineHeight: 21 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, borderTopWidth: 1, borderTopColor: '#F5F5F5' },
  actionText: { fontSize: 13, fontWeight: '600', color: '#8a47fa' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 35, borderTopRightRadius: 35, paddingHorizontal: 25, paddingTop: 15, paddingBottom: 30, maxHeight: SCREEN_HEIGHT * 0.9, position: 'relative' },
  modalHandle: { width: 50, height: 6, backgroundColor: '#F0F0F0', borderRadius: 3, alignSelf: 'center', marginBottom: 10 },
  closeModalIcon: { position: 'absolute', right: 20, top: 20, zIndex: 10 },
  loaderContainer: { padding: 50, alignItems: 'center' },
  loaderText: { marginTop: 15, color: '#666', fontSize: 14 },
  modalBody: { alignItems: 'center', paddingTop: 10, width: '100%' },
  serviceBadge: { backgroundColor: '#F3EFFF', paddingHorizontal: 15, paddingVertical: 6, borderRadius: 20, marginBottom: 15 },
  serviceBadgeText: { color: '#8a47fa', fontWeight: '700', fontSize: 12, textTransform: 'uppercase' },
  detailTitle: { fontSize: 20, fontWeight: '800', color: '#1A1A1A', textAlign: 'center', marginBottom: 20 },
  modalSeparator: { width: '100%', height: 1, backgroundColor: '#F5F5F5', marginVertical: 20 },
  section: { width: '100%', marginBottom: 10 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#1A1A1A', marginBottom: 15 },
  ssItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FAFAFA', padding: 15, borderRadius: 16, marginBottom: 10 },
  ssText: { flex: 1, marginLeft: 12, fontSize: 14, color: '#444', fontWeight: '500' },
  ssPrice: { fontSize: 14, color: '#8a47fa', fontWeight: '700' },

  negotiationContainer: { width: '100%', backgroundColor: '#F8F9FA', padding: 20, borderRadius: 24, marginBottom: 20, borderWidth: 1, borderColor: '#EEE' },
  negotiationLabel: { fontSize: 12, color: '#999', textAlign: 'center', marginBottom: 15 },
  stepperContainer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: '100%' },
  stepBtn: { width: 50, height: 50, borderRadius: 15, backgroundColor: '#FFF', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#EFEAFF', elevation: 2 },
  priceInputWrapper: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginHorizontal: 15 },
  priceInput: { fontSize: 32, fontWeight: '900', color: '#8a47fa', textAlign: 'center', minWidth: 60 },
  currencyLabel: { fontSize: 18, fontWeight: '700', color: '#8a47fa', marginLeft: 5 },
  limitInfo: { fontSize: 11, color: '#BBB', textAlign: 'center', marginTop: 15, fontStyle: 'italic' },

  priceDisplayContainer: { width: '100%', alignItems: 'center', marginBottom: 25 },
  priceDisplayText: { fontSize: 40, fontWeight: '900', color: '#28a745' },
  priceDisplayLabel: { fontSize: 13, color: '#999', marginTop: 5 },
  mainActionBtn: { backgroundColor: '#8a47fa', width: '100%', paddingVertical: 18, borderRadius: 22, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 10, elevation: 5 },
  mainActionText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  secondaryBtn: { width: '100%', paddingVertical: 10, alignItems: 'center' },
  secondaryBtnText: { color: '#BBB', fontWeight: '600', fontSize: 15 },

  modalToast: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderRadius: 16,
    zIndex: 999,
    elevation: 10,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 5,
  },
  toastSuccess: { backgroundColor: '#28a745' },
  toastError: { backgroundColor: '#FF3B30' },
  toastText: { color: '#fff', fontSize: 13, fontWeight: '600', marginLeft: 10, flex: 1 }
});

export default NotificationScreen;