import { useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import AsyncStorage from "@react-native-async-storage/async-storage";
import i18n from "../i18n";
import { Notifications } from "../utils/Notifications";
import {
  obtenirJetonPush,
  enregistrerJetonPush,
  retirerJetonPush,
} from "../utils/pushNotifications";
import { navigationRef } from "./RootNavigation";

/**
 * Branche les notifications push sur la session :
 * - connexion  → permission + jeton envoyé au serveur (avec la langue)
 * - langue changée → jeton renvoyé pour que les pushs suivent la langue
 * - déconnexion → jeton retiré (plus de pushs de ce compte sur ce téléphone)
 * - appui sur un push (app ouverte, en fond ou fermée) → écran concerné
 *
 * app : "PRESTATAIRE" ou "CLIENT" ; routeFor(data) renvoie [écran, params].
 */
export default function PushNotificationsManager({ app, routeFor }) {
  const userId = useSelector((s) => s.user.userInfos?.idUtilisateur);
  const session = useRef({ userId: null, jwt: null, token: null });
  const enAttente = useRef(null); // push touché avant que l'utilisateur soit chargé
  const userIdRef = useRef(userId);
  userIdRef.current = userId;
  const dejaOuverts = useRef(new Set());

  // ── Enregistrement / retrait du jeton ─────────────────────────────────
  useEffect(() => {
    let annule = false;

    const enregistrer = async () => {
      const token = await obtenirJetonPush();
      if (!token || annule) return;
      let jwt = null;
      try {
        jwt = JSON.parse((await AsyncStorage.getItem("user")) || "null")?.accessToken;
      } catch {}
      session.current = { userId, jwt, token };
      try {
        await enregistrerJetonPush(token, { lang: i18n.language, app });
        console.log("push: appareil enregistré", token);
      } catch (err) {
        console.log("push: enregistrement impossible", err?.message || err);
      }
    };

    if (userId) {
      enregistrer();
    } else if (session.current.token) {
      const { token, jwt } = session.current;
      session.current = { userId: null, jwt: null, token: null };
      retirerJetonPush(token, jwt).catch((err) =>
        console.log("push: retrait impossible", err?.message || err),
      );
    }

    const surLangue = () => userId && enregistrer();
    i18n.on("languageChanged", surLangue);
    return () => {
      annule = true;
      i18n.off("languageChanged", surLangue);
    };
  }, [userId, app]);

  // ── Ouverture de l'écran quand on touche un push ──────────────────────
  const ouvrir = (data) => {
    if (!data) return;
    if (!userIdRef.current || !navigationRef.isReady()) {
      enAttente.current = data;
      return;
    }
    const [ecran, params] = routeFor(data) || ["Notifications"];
    // Laisse le temps au démarrage (splash → dashboard) de se terminer.
    setTimeout(() => {
      if (navigationRef.isReady()) navigationRef.navigate(ecran, params);
    }, 800);
  };

  useEffect(() => {
    if (!Notifications) return;
    const surReponse = (r) => {
      const id = r?.notification?.request?.identifier;
      if (id && dejaOuverts.current.has(id)) return;
      if (id) dejaOuverts.current.add(id);
      ouvrir(r?.notification?.request?.content?.data);
    };
    const sub = Notifications.addNotificationResponseReceivedListener(surReponse);
    // App lancée en touchant un push alors qu'elle était fermée.
    Notifications.getLastNotificationResponseAsync?.()
      .then((r) => r && surReponse(r))
      .catch(() => {});
    return () => sub.remove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (userId && enAttente.current) {
      const data = enAttente.current;
      enAttente.current = null;
      setTimeout(() => ouvrir(data), 1500);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  return null;
}
