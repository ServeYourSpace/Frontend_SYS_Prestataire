import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  TouchableOpacity,
  View,
  Text,
  StyleSheet,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useDispatch, useSelector } from "react-redux";
import { hidePopup } from "../Features/notifications/notificationSlice";
import { checkSolde } from "../Features/user/userSlice";
import { Ionicons } from "@expo/vector-icons";
import CustomAlertModal from "./CustomAlertModal";
import useAppTheme from "../Features/theme/Useapptheme";
import { useTranslation } from "react-i18next";
import { notifTitle, notifText } from "../utils/backendText";

/**
 * Popup globale à placer UNE FOIS dans ton App.js ou layout racine :
 *   <NotificationPopup onSavoirPlus={(propositionId) => navigation.navigate("NegotiationPage", { propositionId })} />
 */
export default function NotificationPopup({ onSavoirPlus }) {
  const dispatch = useDispatch();
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const popup = useSelector((s) => s.notifications.popup);
  const { userInfos } = useSelector((s) => s.user);

  const translateY = useRef(new Animated.Value(-120)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const autoHideRef = useRef(null);

  const [alertVisible, setAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    if (popup) {
      if (autoHideRef.current) clearTimeout(autoHideRef.current);
      Animated.parallel([
        Animated.spring(translateY, {
          toValue: 0,
          tension: 80,
          friction: 10,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 280,
          useNativeDriver: true,
        }),
      ]).start();

      autoHideRef.current = setTimeout(() => dismiss(), 6000);
    } else {
      dismiss(false);
    }
    return () => clearTimeout(autoHideRef.current);
  }, [popup]);

  const dismiss = (dispatchHide = true) => {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: -120,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start(() => {
      if (dispatchHide) dispatch(hidePopup());
    });
  };

  // Seule une nouvelle demande de client garde le bouton "Voir" (c'est le
  // seul moyen de l'ouvrir). Pendant une négociation (message, offre,
  // acceptation…), la popup informe seulement : aucun bouton ne redirige,
  // pour ne pas sortir le prestataire de l'écran où il est.
  const peutOuvrir = popup?.notif?.code === "PROPOSITION_NEW" && !!popup?.propositionId;

  const handleSavoir = async () => {
    if (!popup || checking) return;

    const prixMission = popup.notif?.proposition?.prixPropose;
    const propositionId = popup.propositionId;

    setChecking(true);
    const result = await dispatch(
      checkSolde({
        idPrestateur: userInfos?.idUtilisateur,
        prixMission,
      }),
    );
    setChecking(false);

    if (checkSolde.fulfilled.match(result)) {
      dismiss();
      onSavoirPlus?.(propositionId);
    } else {
      dismiss();
      setAlertMessage(
        typeof result.payload === "string"
          ? result.payload
          : t("notifications.insufficientBalanceFallback"),
      );
      setAlertVisible(true);
    }
  };

  return (
    <>
      {popup && (
        <Animated.View
          style={[styles.wrapper, { top: insets.top + 8, opacity, transform: [{ translateY }] }]}
        >
          <View
            style={[
              styles.card,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                shadowColor: colors.purple,
              },
            ]}
          >
            {/* Accent bar */}
            <View
              style={[styles.accentBar, { backgroundColor: colors.notifBg }]}
            />

            <View style={styles.inner}>
              {/* Icône */}
              <View
                style={[
                  styles.iconWrap,
                  {
                    backgroundColor: colors.notifBg,
                    shadowColor: colors.purple,
                  },
                ]}
              >
                <Ionicons name="flash" size={18} color="#fff" />
              </View>

              {/* Texte */}
              <View style={styles.textWrap}>
                <Text
                  style={[styles.title, { color: colors.text }]}
                  numberOfLines={1}
                >
                  {notifTitle(t, popup.notif) || t("notifications.popupDefaultTitle")}
                </Text>
                <Text
                  style={[styles.sub, { color: colors.textSecondary }]}
                  numberOfLines={2}
                >
                  {notifText(t, popup.notif) ||
                    t("notifications.popupDefaultText")}
                </Text>
              </View>

              {/* Actions */}
              <View style={styles.actions}>
                {peutOuvrir && (
                <TouchableOpacity
                  style={[
                    styles.savoirBtn,
                    { backgroundColor: colors.surfaceAlt },
                    checking && { opacity: 0.6 },
                  ]}
                  onPress={handleSavoir}
                  activeOpacity={0.8}
                  disabled={checking}
                >
                  <Text style={[styles.savoirText, { color: colors.purple }]}>
                    {checking ? "..." : t("notifications.popupSee")}
                  </Text>
                  {!checking && (
                    <Ionicons
                      name="chevron-forward"
                      size={13}
                      color={colors.purple}
                    />
                  )}
                </TouchableOpacity>
                )}
                <TouchableOpacity
                  onPress={() => dismiss()}
                  hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
                >
                  <Ionicons name="close" size={18} color={colors.textMuted} />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Animated.View>
      )}

      {/* 👇 Modal d'alerte — reste montée même après fermeture du popup */}
      <CustomAlertModal
        visible={alertVisible}
        type="warning"
        title={t("notifications.insufficientBalanceTitle")}
        message={alertMessage}
        confirmText={t("notifications.understood")}
        onConfirm={() => setAlertVisible(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    top: 48,
    left: 12,
    right: 12,
    zIndex: 99999,
  },
  card: {
    borderRadius: 18,
    overflow: "hidden",
    shadowOpacity: 0.18,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 6 },
    elevation: 14,
    borderWidth: 1,
  },
  accentBar: { height: 3 },
  inner: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 12,
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    shadowOpacity: 0.4,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 6,
  },
  textWrap: { flex: 1 },
  title: { fontSize: 14, fontWeight: "800", marginBottom: 2 },
  sub: { fontSize: 12, lineHeight: 17 },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flexShrink: 0,
  },
  savoirBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  savoirText: { fontSize: 12, fontWeight: "700" },
});
