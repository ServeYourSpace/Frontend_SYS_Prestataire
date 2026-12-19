import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  ActivityIndicator,
  Animated,
  PanResponder,
  Dimensions,
  TextInput,
  KeyboardAvoidingView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useDispatch, useSelector } from "react-redux";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import {
  fetchPropositionDetails,
  negotiatePrice,
  acceptOffer,
  markAsRead,
  resetNegotiateStatus,
  acceptOfferPrestateur,
} from "../Features/notifications/notificationSlice";
import { getTarifs } from "../Features/onboarding/onboardingApi";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import customFetch, { url } from "../utils/axios";
import { LoadingScreen } from "../Components";
import useAppTheme from "../Features/theme/Useapptheme";
import { commissionPour, useTauxCommission } from "../utils/commission";
import {
  setFocusedProposition,
  clearFocusedProposition,
} from "../utils/focusedProposition";

const STEP = 5;
const MARGIN_PERCENT = 0.15;
const MIN_PRICE = 50;
const NEGOTIATION_PERCENT = 0.2;

const MIN_LOADING_DELAY = 600;

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const SLIDER_TRACK_WIDTH = SCREEN_WIDTH - 32 - 36 - 56;

export default function NegotiationPage({ route, navigation }) {
  const { propositionId, notifId } = route?.params || {};
  const { t } = useTranslation();
  const { colors } = useAppTheme();

  const dispatch = useDispatch();
  const { userInfos } = useSelector((s) => s.user);
  const {
    propositionDetail: detail,
    detailLoading,
    detailError,
    negotiating,
    negotiateSuccess,
    negotiateError,
    accepting,
  } = useSelector((s) => s.notifications);

  const [offerPrice, setOfferPrice] = useState(null);
  // Mes prix de départ (onboarding) : rappelés à côté de chaque prestation.
  const [mesTarifs, setMesTarifs] = useState([]);
  useEffect(() => {
    if (!userInfos?.idUtilisateur) return;
    getTarifs(userInfos.idUtilisateur)
      .then((l) => setMesTarifs(Array.isArray(l) ? l : []))
      .catch(() => {});
  }, [userInfos?.idUtilisateur]);
  const monTarif = (ssId) => mesTarifs.find((tr) => tr.sousServiceId === ssId);
  const [isNegotiating, setIsNegotiating] = useState(false);
  const [isEditingText, setIsEditingText] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [toast, setToast] = useState(null);
  // Offre envoyée : on reste sur la page en attente de la réponse du client
  // (s'il accepte, GlobalSocketProvider ouvre le suivi de mission).
  const [sentOffer, setSentOffer] = useState(null);

  const [minDelayDone, setMinDelayDone] = useState(false);

  useEffect(() => {
    setMinDelayDone(false);
    const timer = setTimeout(() => setMinDelayDone(true), MIN_LOADING_DELAY);
    return () => clearTimeout(timer);
  }, [propositionId]);

  const isLoading = detailLoading || !minDelayDone || (!detail && !detailError);

  const contentOpacity = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!isLoading && detail) {
      contentOpacity.setValue(0);
      Animated.timing(contentOpacity, {
        toValue: 1,
        duration: 280,
        useNativeDriver: true,
      }).start();
    }
  }, [isLoading, detail]);

  const toastAnim = useRef(new Animated.Value(80)).current;
  const toastOpacity = useRef(new Animated.Value(0)).current;
  const priceScale = useRef(new Animated.Value(1)).current;
  const lastTap = useRef(null);
  const sliderX = useRef(new Animated.Value(0)).current;

  const sliderStartX = useRef(0);
  const minPriceRef = useRef(MIN_PRICE);
  const maxPriceRef = useRef(0);
  const offerPriceRef = useRef(null);
  const textInputRef = useRef(null);

  const originalPrice = detail?.prixPropose ?? 0;
  const tauxCommission = useTauxCommission();
  const minPrice = Math.max(
    MIN_PRICE,
    Math.round(originalPrice * (1 - NEGOTIATION_PERCENT)),
  );
  const maxPrice = Math.round(originalPrice * (1 + NEGOTIATION_PERCENT));

  minPriceRef.current = minPrice;
  maxPriceRef.current = maxPrice;
  offerPriceRef.current = offerPrice;

  const hasNavigated = useRef(false);
  useEffect(() => {
    hasNavigated.current = false;
  }, [propositionId]);

  useEffect(() => {
    setSentOffer(null);
    if (propositionId) {
      dispatch(fetchPropositionDetails(propositionId));
    }
    if (notifId) dispatch(markAsRead(notifId));
    return () => dispatch(resetNegotiateStatus());
  }, [propositionId]);

  // Le client voit en temps réel les prestataires qui regardent sa demande :
  // signe de vie toutes les 30 s tant que l'écran est affiché, retrait en sortant.
  useFocusEffect(
    useCallback(() => {
      if (!propositionId) return undefined;
      const ping = () =>
        customFetch.post(`/api/v1/propositions/${propositionId}/vue`).catch(() => {});
      ping();
      const id = setInterval(ping, 30000);
      return () => {
        clearInterval(id);
        customFetch.delete(`/api/v1/propositions/${propositionId}/vue`).catch(() => {});
      };
    }, [propositionId]),
  );

  // Les notifications de cette proposition ne font pas de popup ici
  useFocusEffect(
    useCallback(() => {
      setFocusedProposition(propositionId);
      return () => clearFocusedProposition(propositionId);
    }, [propositionId]),
  );

  useFocusEffect(
    useCallback(() => {
      if (detail?.prixPropose) {
        setOfferPrice(detail.prixPropose);
        sliderX.setValue(0);
        sliderStartX.current = 0;
      }
    }, [detail]),
  );

  useFocusEffect(
    useCallback(() => {
      sliderX.setValue(0);
      sliderStartX.current = 0;
      setIsNegotiating(false);
      setIsEditingText(false);
      return () => {
        sliderX.setValue(0);
        sliderStartX.current = 0;
      };
    }, []),
  );

  useEffect(() => {
    if (isNegotiating && offerPrice != null && maxPrice > minPrice) {
      const ratio = Math.max(
        0,
        Math.min(1, (offerPrice - minPrice) / (maxPrice - minPrice)),
      );
      const x = ratio * SLIDER_TRACK_WIDTH;
      sliderStartX.current = x;
      sliderX.setValue(x);
    }
  }, [isNegotiating]);

  const handleDoubleTap = () => {
    if (isNegotiating) return;
    const now = Date.now();
    if (lastTap.current && now - lastTap.current < 350) {
      lastTap.current = null;
      enterNegotiating();
    } else {
      lastTap.current = now;
    }
  };

  const enterNegotiating = () => {
    const price = offerPrice ?? originalPrice;
    setInputValue(String(price));
    setIsNegotiating(true);
    Animated.sequence([
      Animated.spring(priceScale, {
        toValue: 1.2,
        tension: 200,
        friction: 5,
        useNativeDriver: true,
      }),
      Animated.spring(priceScale, {
        toValue: 1,
        tension: 200,
        friction: 6,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const exitNegotiating = () => {
    setIsNegotiating(false);
    setIsEditingText(false);
    setOfferPrice(originalPrice);
    sliderX.setValue(0);
    sliderStartX.current = 0;
  };

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    Animated.parallel([
      Animated.spring(toastAnim, {
        toValue: 0,
        tension: 80,
        friction: 10,
        useNativeDriver: true,
      }),
      Animated.timing(toastOpacity, {
        toValue: 1,
        duration: 280,
        useNativeDriver: true,
      }),
    ]).start();
    setTimeout(() => {
      Animated.parallel([
        Animated.timing(toastAnim, {
          toValue: 80,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(toastOpacity, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start(() => setToast(null));
    }, 3000);
  };

  useEffect(() => {
    if (negotiateSuccess) {
      showToast(t("negotiationPage.toastSent"));
      setSentOffer(offerPriceRef.current);
      exitNegotiating();
      dispatch(resetNegotiateStatus());
    }
    if (negotiateError) showToast(negotiateError, "error");
  }, [negotiateSuccess, negotiateError]);

  const syncSlider = (price) => {
    const mn = minPriceRef.current;
    const mx = maxPriceRef.current;
    if (mx <= mn) return;
    const ratio = Math.max(0, Math.min(1, (price - mn) / (mx - mn)));
    const x = ratio * SLIDER_TRACK_WIDTH;
    sliderStartX.current = x;
    Animated.timing(sliderX, {
      toValue: x,
      duration: 120,
      useNativeDriver: false,
    }).start();
  };

  const adjustPrice = (delta) => {
    setOfferPrice((prev) => {
      const mn = minPriceRef.current;
      const mx = maxPriceRef.current;
      const next = Math.min(mx, Math.max(mn, (prev ?? originalPrice) + delta));
      Animated.sequence([
        Animated.spring(priceScale, {
          toValue: 1.15,
          tension: 200,
          friction: 5,
          useNativeDriver: true,
        }),
        Animated.spring(priceScale, {
          toValue: 1,
          tension: 200,
          friction: 6,
          useNativeDriver: true,
        }),
      ]).start();
      syncSlider(next);
      setInputValue(String(next));
      return next;
    });
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {},
      onPanResponderMove: (_, gs) => {
        const mn = minPriceRef.current;
        const mx = maxPriceRef.current;
        const rawX = sliderStartX.current + gs.dx;
        const clampedX = Math.max(0, Math.min(SLIDER_TRACK_WIDTH, rawX));
        sliderX.setValue(clampedX);
        const ratio = clampedX / SLIDER_TRACK_WIDTH;
        const newPrice = Math.round((mn + ratio * (mx - mn)) / STEP) * STEP;
        const clamped = Math.min(mx, Math.max(mn, newPrice));
        setOfferPrice(clamped);
        offerPriceRef.current = clamped;
        setInputValue(String(clamped));
      },
      onPanResponderRelease: (_, gs) => {
        const rawX = sliderStartX.current + gs.dx;
        const clampedX = Math.max(0, Math.min(SLIDER_TRACK_WIDTH, rawX));
        sliderStartX.current = clampedX;
      },
    }),
  ).current;

  const handleTextConfirm = () => {
    const parsed = parseInt(inputValue, 10);
    if (!isNaN(parsed)) {
      const clamped = Math.min(maxPrice, Math.max(minPrice, parsed));
      setOfferPrice(clamped);
      setInputValue(String(clamped));
      syncSlider(clamped);
    } else {
      setInputValue(String(offerPrice ?? originalPrice));
    }
    setIsEditingText(false);
  };

  const handleNegotiate = () => {
    if (offerPrice == null) return;
    dispatch(
      negotiatePrice({
        propositionId: String(propositionId),
        prestataireId: String(userInfos.idUtilisateur),
        nouveauPrix: String(offerPrice),
      }),
    );
  };

  const handleAccept = async () => {
    const result = await dispatch(acceptOfferPrestateur(propositionId));

    if (acceptOfferPrestateur.fulfilled.match(result)) {
      showToast(t("negotiationPage.toastAccepted"));
      return;
    }

    const errorMsg =
      result.payload?.message ||
      result.payload ||
      t("negotiationPage.toastAcceptError");
    showToast(errorMsg, "error");
  };

  const diff = offerPrice != null ? offerPrice - originalPrice : 0;
  const displayPrice = offerPrice ?? originalPrice;

  const styles = getStyles(colors);

  if (isLoading && !detailError) {
    return (
      <SafeAreaView edges={["top"]} style={styles.safe}>
        <LoadingScreen />
      </SafeAreaView>
    );
  }

  if (detailError || !detail) {
    return (
      <SafeAreaView edges={["top"]} style={styles.safe}>
        <View style={styles.loadWrap}>
          <Ionicons name="wifi-outline" size={48} color={colors.border} />
          <Text style={styles.loadText}>
            {t("negotiationPage.loadErrorText")}
          </Text>
          <TouchableOpacity
            style={styles.retryBtn}
            onPress={() => dispatch(fetchPropositionDetails(propositionId))}
          >
            <Text style={styles.retryText}>{t("common.retry")}</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={["top"]} style={styles.safe}>
      <StatusBar barStyle={colors.statusBar} backgroundColor={colors.surface} />

      {/* ── Header ── */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={20} color={colors.purple} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>
            {t("negotiationPage.headerTitle")}
          </Text>
          <Text style={styles.headerSub}>#{propositionId}</Text>
        </View>
        <View style={styles.statusBadge}>
          <View style={styles.statusDot} />
          <Text style={styles.statusText}>{t("negotiationPage.active")}</Text>
        </View>
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
      <Animated.View style={{ flex: 1, opacity: contentOpacity }}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.body}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* ── Service card ── */}
          <View style={styles.serviceCard}>
            <View style={styles.serviceIconWrap}>
              <Ionicons name="settings" size={22} color={colors.purple} />
            </View>
            <View style={styles.serviceInfo}>
              <Text style={styles.serviceLabel}>
                {t("negotiationPage.serviceLabel")}
              </Text>
              <Text style={styles.serviceName}>
                {detail.serviceNom || "Service"}
              </Text>
            </View>
            <View style={styles.clientChip}>
              <Text style={styles.clientChipText}>
                {t("negotiationPage.clientLabel", { name: detail.clientNom })}
              </Text>
            </View>
          </View>

          {/* ── Urgence et surface (saisies par le client) ── */}
          {detail.urgent && (
            <View style={styles.urgentCard}>
              <View style={styles.urgentHead}>
                <Ionicons name="flash" size={16} color="#fff" />
                <Text style={styles.urgentBadgeText}>
                  {t("negotiationPage.urgent")}
                </Text>
              </View>
              {!!detail.motifUrgence && (
                <Text style={styles.urgentMotif}>{detail.motifUrgence}</Text>
              )}
            </View>
          )}
          {detail.surfaceM2 > 0 && (
            <View style={styles.surfaceCard}>
              <Ionicons name="home-outline" size={18} color={colors.purple} />
              <Text style={styles.surfaceText}>
                {t("negotiationPage.surface", { m2: detail.surfaceM2 })}
              </Text>
            </View>
          )}

          {/* ── Sous-services ── */}
          {detail.sousServices?.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                {t("negotiationPage.includedServices")}
              </Text>
              {detail.sousServices.map((ss) => (
                <View key={ss.id} style={styles.ssRow}>
                  <View style={styles.ssCheck}>
                    <Ionicons
                      name="checkmark"
                      size={13}
                      color={colors.purple}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.ssName}>{ss.nom}</Text>
                    {ss.optionsChoisies?.length > 0 && (
                      <Text style={styles.ssOptions}>
                        {ss.optionsChoisies.join(" · ")}
                      </Text>
                    )}
                    {monTarif(ss.id) && (
                      <Text style={[styles.ssOptions, { color: colors.purple }]}>
                        {monTarif(ss.id).typeTarif === "DEVIS"
                          ? t("negotiationPage.tonPrixDevis")
                          : t("negotiationPage.tonPrix", {
                              prix: monTarif(ss.id).prix,
                            })}
                      </Text>
                    )}
                  </View>
                  <Text style={styles.ssPrice}>{ss.montant} MAD</Text>
                </View>
              ))}
            </View>
          )}

          {/* ── Carte principale ── */}
          {sentOffer != null ? (
            <View style={[styles.negotiationCard, styles.waitingCard]}>
              <View style={styles.waitingIcon}>
                <Ionicons name="hourglass-outline" size={28} color={colors.purple} />
              </View>
              <Text style={styles.waitingTitle}>
                {t("negotiationPage.waitingTitle")}
              </Text>
              <Text style={styles.waitingPrice}>{sentOffer} MAD</Text>
              <Text style={styles.waitingSub}>
                {t("negotiationPage.waitingClientPrice", { price: originalPrice })}
              </Text>
              <Text style={styles.waitingText}>
                {t("negotiationPage.waitingText")}
              </Text>
              <TouchableOpacity
                style={[styles.mainBtn, { backgroundColor: colors.purple, marginTop: 18 }]}
                onPress={() => navigation.navigate("Notifications")}
                activeOpacity={0.85}
              >
                <Ionicons name="list-outline" size={20} color="#fff" style={{ marginRight: 8 }} />
                <Text style={styles.mainBtnText}>
                  {t("negotiationPage.backToRequests")}
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
          <View style={styles.negotiationCard}>
            {/* Prix client */}
            <View style={styles.clientPriceRow}>
              <View>
                <Text style={styles.negotiationLabel}>
                  {t("negotiationPage.clientProposedPrice")}
                </Text>
                <Text style={styles.clientPriceValue}>{originalPrice} MAD</Text>
              </View>
              {!isNegotiating && (
                <View style={styles.tapHintBubble}>
                  <Ionicons
                    name="create-outline"
                    size={13}
                    color={colors.purple}
                  />
                  <Text style={styles.tapHintText}>
                    {t("negotiationPage.doubleTapHint")}
                  </Text>
                </View>
              )}
            </View>

            <View style={styles.divider} />

            {/* Zone prix */}
            <TouchableOpacity
              onPress={
                isNegotiating
                  ? () => {
                      setIsEditingText(true);
                      setTimeout(() => textInputRef.current?.focus(), 50);
                    }
                  : handleDoubleTap
              }
              activeOpacity={0.85}
              style={styles.priceZone}
            >
              {isEditingText ? (
                <View style={styles.priceEditRow}>
                  <TextInput
                    ref={textInputRef}
                    style={styles.priceInput}
                    value={inputValue}
                    onChangeText={setInputValue}
                    keyboardType="numeric"
                    onBlur={handleTextConfirm}
                    onSubmitEditing={handleTextConfirm}
                    autoFocus
                    selectTextOnFocus
                  />
                  <Text style={styles.priceCur}>MAD</Text>
                </View>
              ) : (
                <View style={styles.priceDisplayRow}>
                  <Animated.Text
                    style={[
                      styles.priceValue,
                      isNegotiating && styles.priceValueEditing,
                      { transform: [{ scale: priceScale }] },
                    ]}
                  >
                    {isNegotiating ? offerPrice : originalPrice}
                  </Animated.Text>
                  <Text style={styles.priceCur}>MAD</Text>
                  {isNegotiating && (
                    <View style={styles.editPencilBadge}>
                      <Ionicons name="pencil" size={11} color={colors.purple} />
                    </View>
                  )}
                </View>
              )}
              {!isNegotiating && (
                <Text style={styles.doubleTapHint}>
                  {t("negotiationPage.doubleTapToPropose")}
                </Text>
              )}
              {isNegotiating && !isEditingText && (
                <Text style={styles.tapToTypeHint}>
                  {t("negotiationPage.tapToType")}
                </Text>
              )}
            </TouchableOpacity>

            {/* Transparence : ce qui sera retiré du crédit à la fin de la mission */}
            {(() => {
              const prix = isNegotiating ? offerPrice : originalPrice;
              const commission = commissionPour(prix, tauxCommission);
              return (
                <Text
                  style={{
                    textAlign: "center",
                    fontSize: 12,
                    color: colors.textSecondary,
                    marginTop: 6,
                  }}
                >
                  {t("negotiationPage.commissionLine", {
                    pourcent: Math.round(tauxCommission * 100),
                    commission,
                    net: Math.round(((Number(prix) || 0) - commission) * 100) / 100,
                  })}
                </Text>
              );
            })()}

            {/* Contrôles mode négociation */}
            {isNegotiating && (
              <View style={styles.negotiationControls}>
                {/* Stepper */}
                <View style={styles.stepper}>
                  <TouchableOpacity
                    style={[
                      styles.stepBtn,
                      offerPrice <= minPrice && styles.stepBtnDisabled,
                    ]}
                    onPress={() => adjustPrice(-STEP)}
                    disabled={offerPrice <= minPrice}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name="remove"
                      size={22}
                      color={
                        offerPrice <= minPrice
                          ? colors.textMuted
                          : colors.purple
                      }
                    />
                  </TouchableOpacity>

                  <View style={styles.stepperCenter}>
                    <Text style={styles.stepLabel}>
                      {t("negotiationPage.stepAmount", { step: STEP })}
                    </Text>
                  </View>

                  <TouchableOpacity
                    style={[
                      styles.stepBtn,
                      styles.stepBtnPlus,
                      offerPrice >= maxPrice && styles.stepBtnPlusDisabled,
                    ]}
                    onPress={() => adjustPrice(STEP)}
                    disabled={offerPrice >= maxPrice}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name="add"
                      size={22}
                      color={offerPrice >= maxPrice ? colors.textMuted : "#fff"}
                    />
                  </TouchableOpacity>
                </View>

                {/* Slider */}
                <View style={styles.sliderWrap}>
                  <Text style={styles.sliderBound}>
                    {minPrice >= 1000
                      ? `${(minPrice / 1000).toFixed(1)}k`
                      : minPrice}
                  </Text>
                  <View style={styles.sliderTrack}>
                    <Animated.View
                      style={[styles.sliderFill, { width: sliderX }]}
                    />
                    <Animated.View
                      style={[styles.sliderThumb, { left: sliderX }]}
                      {...panResponder.panHandlers}
                    >
                      <View style={styles.sliderThumbInner} />
                    </Animated.View>
                  </View>
                  <Text style={styles.sliderBound}>
                    {maxPrice >= 1000
                      ? `${(maxPrice / 1000).toFixed(1)}k`
                      : maxPrice}
                  </Text>
                </View>

                <View style={styles.sliderLimitsRow}>
                  <Text style={styles.sliderLimitLabel}>
                    {t("negotiationPage.minPercent", {
                      percent: Math.round(NEGOTIATION_PERCENT * 100),
                    })}
                  </Text>
                  <Text style={styles.sliderLimitHint}>
                    {t("negotiationPage.negotiationRange")}
                  </Text>
                  <Text style={styles.sliderLimitLabel}>
                    {t("negotiationPage.maxPercent", {
                      percent: Math.round(NEGOTIATION_PERCENT * 100),
                    })}
                  </Text>
                </View>

                {/* Diff badge */}
                {diff !== 0 && (
                  <View
                    style={[
                      styles.diffBadge,
                      diff > 0 ? styles.diffUp : styles.diffDown,
                    ]}
                  >
                    <Ionicons
                      name={diff > 0 ? "trending-up" : "trending-down"}
                      size={14}
                      color={diff > 0 ? "#F97316" : colors.green}
                    />
                    <Text
                      style={[
                        styles.diffText,
                        { color: diff > 0 ? "#F97316" : colors.green },
                      ]}
                    >
                      {t("negotiationPage.diffVsClient", {
                        sign: diff > 0 ? "+" : "",
                        amount: diff,
                      })}
                    </Text>
                  </View>
                )}

                {/* Bouton envoyer */}
                <TouchableOpacity
                  style={[
                    styles.mainBtn,
                    negotiating && styles.mainBtnDisabled,
                  ]}
                  onPress={handleNegotiate}
                  disabled={negotiating}
                  activeOpacity={0.85}
                >
                  {negotiating ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <>
                      <Ionicons
                        name="paper-plane"
                        size={18}
                        color="#fff"
                        style={{ marginRight: 8 }}
                      />
                      <Text style={styles.mainBtnText}>
                        {String(displayPrice).length > 4
                          ? t("negotiationPage.sendShort", {
                              price: displayPrice,
                            })
                          : t("negotiationPage.sendFull", {
                              price: displayPrice,
                            })}
                      </Text>
                    </>
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.cancelNegBtn}
                  onPress={exitNegotiating}
                  activeOpacity={0.7}
                >
                  <Text style={styles.cancelNegText}>
                    {t("negotiationPage.cancelCounterOffer")}
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {/* Bouton accepter */}
            {!isNegotiating && (
              <TouchableOpacity
                style={[
                  styles.mainBtn,
                  { backgroundColor: colors.green },
                  accepting && styles.mainBtnDisabled,
                ]}
                onPress={handleAccept}
                disabled={accepting}
                activeOpacity={0.85}
              >
                {accepting ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <>
                    <Ionicons
                      name="checkmark-done-circle"
                      size={20}
                      color="#fff"
                      style={{ marginRight: 8 }}
                    />
                    <Text style={styles.mainBtnText}>
                      {t("negotiationPage.acceptOfferBtn", {
                        price: originalPrice,
                      })}
                    </Text>
                  </>
                )}
              </TouchableOpacity>
            )}
          </View>
          )}

          <TouchableOpacity
            style={styles.cancelBtn}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Text style={styles.cancelText}>{t("negotiationPage.back")}</Text>
          </TouchableOpacity>
        </ScrollView>
      </Animated.View>
      </KeyboardAvoidingView>

      {/* Toast */}
      {toast && (
        <Animated.View
          style={[
            styles.toast,
            toast.type === "error" ? styles.toastError : styles.toastSuccess,
            { opacity: toastOpacity, transform: [{ translateY: toastAnim }] },
          ]}
        >
          <Ionicons
            name={toast.type === "error" ? "warning" : "checkmark-circle"}
            size={20}
            color="#fff"
          />
          <Text style={styles.toastText}>{toast.msg}</Text>
        </Animated.View>
      )}
    </SafeAreaView>
  );
}

// =============================================================================
// STYLES — générés à partir des tokens du thème (light/dark)
// =============================================================================
const getStyles = (colors) =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.background },

    waitingCard: { alignItems: "center", paddingVertical: 24 },
    waitingIcon: {
      width: 56,
      height: 56,
      borderRadius: 28,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.purple + "1A",
      marginBottom: 12,
    },
    waitingTitle: { fontSize: 16, fontWeight: "700", color: colors.text, textAlign: "center" },
    waitingPrice: { fontSize: 34, fontWeight: "800", color: colors.purple, marginTop: 6 },
    waitingSub: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
    waitingText: {
      fontSize: 13,
      color: colors.textSecondary,
      textAlign: "center",
      marginTop: 12,
      lineHeight: 19,
    },

    loadWrap: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      gap: 16,
    },
    loadText: { fontSize: 14, color: colors.purpleLight },
    retryBtn: {
      backgroundColor: colors.purple,
      paddingHorizontal: 24,
      paddingVertical: 12,
      borderRadius: 14,
    },
    retryText: { color: "#fff", fontWeight: "700" },

    // ── Header ──
    header: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 16,
      paddingVertical: 12,
      backgroundColor: colors.surface,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      gap: 12,
      shadowColor: colors.purple,
      shadowOpacity: 0.06,
      shadowRadius: 6,
      shadowOffset: { width: 0, height: 2 },
      elevation: 2,
    },
    backBtn: {
      width: 40,
      height: 40,
      borderRadius: 12,
      backgroundColor: colors.surfaceAlt,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: "center",
      justifyContent: "center",
    },
    headerCenter: { flex: 1 },
    headerTitle: { fontSize: 16, fontWeight: "700", color: colors.text },
    headerSub: { fontSize: 11, color: colors.purpleLight, marginTop: 1 },
    statusBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      backgroundColor: "rgba(34,197,94,0.1)",
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: "rgba(34,197,94,0.25)",
    },
    statusDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: colors.green,
    },
    statusText: { fontSize: 11, color: colors.green, fontWeight: "700" },

    scroll: { flex: 1 },
    body: { padding: 16, paddingBottom: 40, gap: 12 },

    // ── Service card ──
    serviceCard: {
      backgroundColor: colors.surface,
      borderRadius: 18,
      padding: 16,
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      borderWidth: 1,
      borderColor: colors.border,
      shadowColor: colors.purple,
      shadowOpacity: 0.07,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 3 },
      elevation: 3,
    },
    serviceIconWrap: {
      width: 48,
      height: 48,
      borderRadius: 14,
      backgroundColor: colors.surfaceAlt,
      alignItems: "center",
      justifyContent: "center",
    },
    serviceInfo: { flex: 1 },
    serviceLabel: {
      fontSize: 10,
      color: colors.purpleLight,
      letterSpacing: 0.8,
      fontWeight: "700",
    },
    serviceName: {
      fontSize: 17,
      fontWeight: "700",
      color: colors.text,
      marginTop: 2,
    },
    clientChip: {
      backgroundColor: colors.surfaceAlt,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.border,
    },
    clientChipText: { fontSize: 10, color: colors.purple, fontWeight: "700" },

    // ── Section sous-services ──
    section: {
      backgroundColor: colors.surface,
      borderRadius: 18,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.border,
      shadowColor: colors.purple,
      shadowOpacity: 0.07,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 3 },
      elevation: 2,
    },
    urgentCard: {
      borderRadius: 18,
      padding: 14,
      borderWidth: 1,
      borderColor: "#E5484D",
      backgroundColor: "rgba(229,72,77,0.10)",
    },
    urgentHead: {
      flexDirection: "row",
      alignItems: "center",
      alignSelf: "flex-start",
      gap: 4,
      backgroundColor: "#E5484D",
      borderRadius: 12,
      paddingHorizontal: 10,
      paddingVertical: 4,
    },
    urgentBadgeText: { color: "#fff", fontWeight: "800", fontSize: 12 },
    urgentMotif: { marginTop: 8, fontSize: 14, color: colors.text },
    surfaceCard: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      borderRadius: 18,
      padding: 14,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
    },
    surfaceText: { fontSize: 14, fontWeight: "600", color: colors.text },
    sectionTitle: {
      fontSize: 13,
      fontWeight: "700",
      color: colors.text,
      marginBottom: 12,
    },
    ssRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      paddingVertical: 10,
      borderBottomWidth: 1,
      borderBottomColor: colors.surfaceAlt,
    },
    ssCheck: {
      width: 22,
      height: 22,
      borderRadius: 6,
      backgroundColor: colors.surfaceAlt,
      alignItems: "center",
      justifyContent: "center",
    },
    ssName: {
      flex: 1,
      fontSize: 13,
      color: colors.textSecondary,
      fontWeight: "500",
    },
    ssOptions: { fontSize: 12, color: colors.purple, marginTop: 2 },
    ssPrice: { fontSize: 13, color: colors.purple, fontWeight: "700" },

    // ── Negotiation card ──
    negotiationCard: {
      backgroundColor: colors.surface,
      borderRadius: 18,
      padding: 18,
      borderWidth: 1,
      borderColor: colors.border,
      shadowColor: colors.purple,
      shadowOpacity: 0.07,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 3 },
      elevation: 3,
      gap: 16,
    },
    clientPriceRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-end",
    },
    negotiationLabel: {
      fontSize: 11,
      color: colors.purpleLight,
      fontWeight: "600",
      marginBottom: 3,
    },
    clientPriceValue: { fontSize: 20, fontWeight: "800", color: colors.text },
    tapHintBubble: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      backgroundColor: colors.surfaceAlt,
      paddingHorizontal: 8,
      paddingVertical: 5,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
    },
    tapHintText: { fontSize: 10, color: colors.purple, fontWeight: "600" },
    divider: { height: 1, backgroundColor: colors.border },

    priceZone: { alignItems: "center", paddingVertical: 6 },
    priceDisplayRow: {
      flexDirection: "row",
      alignItems: "baseline",
      gap: 6,
      position: "relative",
    },
    priceEditRow: { flexDirection: "row", alignItems: "baseline", gap: 6 },
    priceValue: {
      fontSize: 52,
      fontWeight: "900",
      color: colors.text,
      letterSpacing: -2,
    },
    priceValueEditing: { color: colors.purple },
    priceInput: {
      fontSize: 52,
      fontWeight: "900",
      color: colors.purple,
      letterSpacing: -2,
      minWidth: 130,
      borderBottomWidth: 2,
      borderBottomColor: colors.purple,
      padding: 0,
    },
    priceCur: { fontSize: 16, color: colors.purpleLight, fontWeight: "600" },
    editPencilBadge: {
      position: "absolute",
      top: -2,
      right: -22,
      backgroundColor: colors.surfaceAlt,
      borderRadius: 10,
      padding: 4,
    },
    doubleTapHint: {
      fontSize: 11,
      color: colors.textMuted,
      marginTop: 6,
      fontStyle: "italic",
      letterSpacing: 0.2,
    },
    tapToTypeHint: {
      fontSize: 11,
      color: colors.purple,
      marginTop: 4,
      opacity: 0.6,
    },

    negotiationControls: { gap: 14 },

    stepper: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
    },
    stepBtn: {
      width: 48,
      height: 48,
      borderRadius: 14,
      backgroundColor: colors.surfaceAlt,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1,
      borderColor: colors.border,
    },
    stepBtnDisabled: { opacity: 0.4 },
    stepBtnPlus: { backgroundColor: colors.purple, borderColor: colors.purple },
    stepBtnPlusDisabled: {
      backgroundColor: colors.border,
      borderColor: colors.border,
    },
    stepperCenter: { flex: 1, alignItems: "center" },
    stepLabel: { fontSize: 11, color: colors.textMuted, fontWeight: "500" },

    sliderWrap: { flexDirection: "row", alignItems: "center", gap: 8 },
    sliderBound: {
      fontSize: 10,
      color: colors.purpleLight,
      fontWeight: "600",
      width: 28,
      textAlign: "center",
    },
    sliderTrack: {
      flex: 1,
      height: 6,
      backgroundColor: colors.surfaceAlt,
      borderRadius: 3,
      position: "relative",
      justifyContent: "center",
    },
    sliderFill: {
      position: "absolute",
      left: 0,
      top: 0,
      height: 6,
      backgroundColor: colors.purple,
      borderRadius: 3,
    },
    sliderThumb: {
      position: "absolute",
      width: 26,
      height: 26,
      borderRadius: 13,
      backgroundColor: colors.surface,
      borderWidth: 2,
      borderColor: colors.purple,
      alignItems: "center",
      justifyContent: "center",
      top: -10,
      marginLeft: -13,
      shadowColor: colors.purple,
      shadowOpacity: 0.3,
      shadowRadius: 6,
      shadowOffset: { width: 0, height: 2 },
      elevation: 5,
    },
    sliderThumbInner: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.purple,
    },
    sliderLimitsRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingHorizontal: 2,
    },
    sliderLimitLabel: { fontSize: 10, color: colors.textMuted },
    sliderLimitHint: {
      fontSize: 10,
      color: colors.textMuted,
      fontStyle: "italic",
    },

    diffBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 20,
      alignSelf: "center",
    },
    diffUp: { backgroundColor: "rgba(249,115,22,0.1)" },
    diffDown: { backgroundColor: "rgba(34,197,94,0.1)" },
    diffText: { fontSize: 12, fontWeight: "600" },

    mainBtn: {
      backgroundColor: colors.purple,
      borderRadius: 16,
      paddingVertical: 16,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      shadowColor: colors.purple,
      shadowOpacity: 0.35,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 5 },
      elevation: 8,
    },
    mainBtnDisabled: { opacity: 0.65 },
    mainBtnText: {
      color: "#fff",
      fontSize: 15,
      fontWeight: "700",
      letterSpacing: 0.3,
    },

    cancelBtn: { alignItems: "center", paddingVertical: 14 },
    cancelText: { color: colors.purpleLight, fontSize: 14, fontWeight: "600" },
    cancelNegBtn: { alignItems: "center", paddingVertical: 4 },
    cancelNegText: { fontSize: 12, color: colors.danger, fontWeight: "600" },

    toast: {
      position: "absolute",
      bottom: 24,
      left: 16,
      right: 16,
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      paddingHorizontal: 16,
      paddingVertical: 14,
      borderRadius: 16,
      elevation: 12,
      shadowColor: "#000",
      shadowOpacity: 0.15,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 4 },
    },
    toastSuccess: { backgroundColor: colors.green },
    toastError: { backgroundColor: colors.danger },
    toastText: { color: "#fff", fontSize: 13, fontWeight: "600", flex: 1 },
  });
