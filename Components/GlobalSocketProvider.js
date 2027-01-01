// import React, { useEffect, useRef } from "react";
// import { Client } from "@stomp/stompjs";
// import SockJS from "sockjs-client";
// import { useDispatch, useSelector } from "react-redux";
// import {
//   addOneNotification,
//   showPopup,
// } from "../Features/notifications/notificationSlice";
// import { url } from "../utils/axios";
import { isPropositionFocused } from "../utils/focusedProposition";
import { refreshPropositionDetails } from "../Features/notifications/notificationSlice";
// import { navigate } from "./RootNavigation";

// export default function GlobalSocketProvider({ children }) {
//   const dispatch = useDispatch();
//   const userId = useSelector((state) => state.user.userInfos?.idUtilisateur);

//   const stompClient = useRef(null);

//   useEffect(() => {
//     if (!userId) return;

//     const socket = new SockJS(`${url}/ws-notifications`);

//     const client = new Client({
//       webSocketFactory: () => socket,

//       reconnectDelay: 5000,

//       onConnect: () => {
//     //    console.log("🌐 Global socket connecté");

//         client.subscribe(`/topic/notifications/${userId}`, (message) => {
//           const notif = JSON.parse(message.body);

//           ////   console.log("notif reçue :", notif);

//           // 1. store global
//           dispatch(addOneNotification(notif));

//           // 2. popup global
//           const id = notif.proposition.id;

//           dispatch(
//             showPopup({
//               notif,
//               propositionId: id,
//             }),
//           );
//           //   console.log(JSON.stringify(notif.proposition.id, null, 2));

//           // navigation safe
//           //   navigate("NegotiationPage", {
//           //     propositionId: id,
//           //   });
//         });
//       },
//     });

//     client.activate();
//     stompClient.current = client;

//     return () => client.deactivate();
//   }, [userId]);

//   return children;
// }

import React, { useEffect, useRef } from "react";
import { Client } from "@stomp/stompjs";
import { withWsAuth } from "../utils/wsAuth";
import SockJS from "sockjs-client";
import { useDispatch, useSelector } from "react-redux";
import {
  addOneNotification,
  showPopup,
} from "../Features/notifications/notificationSlice";
import { url } from "../utils/axios";
import { expireSession } from "../utils/session";
import { navigate } from "./RootNavigation";

export default function GlobalSocketProvider({ children }) {
  const dispatch = useDispatch();
  const userInfos = useSelector((state) => {
    // // console.log("🔍 userInfos complet:", JSON.stringify(state.user.userInfos));
    return state.user.userInfos;
  });
  const userId = userInfos?.idUtilisateur;

  const stompClient = useRef(null);
  const navigatedPropositions = useRef(new Set());

  // ✅ FIX 1 : utiliser des refs pour role et userId
  // pour éviter le problème de closure stale dans le callback WS
  const roleRef = useRef(userInfos?.typeUtilisateur);
  const userIdRef = useRef(userId);

  // Mettre à jour les refs à chaque render
  useEffect(() => {
    roleRef.current = userInfos?.typeUtilisateur;
    userIdRef.current = userInfos?.idUtilisateur;
  }, [userInfos]);

  useEffect(() => {
    if (!userId) return;


    const client = new Client(withWsAuth({
      // Nouvelle socket à chaque (re)connexion : une SockJS fermée ne se rouvre pas.
      webSocketFactory: () => new SockJS(`${url}/ws-notifications`),
      reconnectDelay: 5000,

      onConnect: () => {
        //console.log("🌐 Global socket connecté, userId =", userId);
        //console.log("🎭 Role =", roleRef.current);

        // ── Topic 1 : notifications classiques ──────────────────────────
        client.subscribe(`/topic/notifications/${userId}`, (message) => {
          const notif = JSON.parse(message.body);

          // Ignorer les auto-notifs
          if (notif.expediteur?.idUtilisateur === userIdRef.current) {
            //console.log("🚫 Auto-notif ignorée");
            return;
          }

          dispatch(addOneNotification(notif));

          // Proposition déjà ouverte en négociation : pas de popup,
          // on met juste à jour le prix affiché.
          if (isPropositionFocused(notif.proposition?.id)) {
            dispatch(refreshPropositionDetails(notif.proposition.id));
            return;
          }

          dispatch(
            showPopup({
              notif,
              propositionId: notif.proposition?.id,
            }),
          );
        });

        // ── Topic 2 : statut proposition (ACCEPTEE) ──────────────────────
        client.subscribe(`/topic/user/${userId}/status`, (message) => {
          const data = JSON.parse(message.body);
          //console.log("📡 [GlobalSocket] status reçu:", JSON.stringify(data));
          //console.log("📡 [GlobalSocket] statut value:", data.statut);
          //console.log("📡 [GlobalSocket] role actuel:", roleRef.current);

          // ✅ FIX 2 : comparer en string pour éviter les problèmes de type
          // (PropositionStatus enum Java sérialisé peut varier)
          const statut = String(data.statut).toUpperCase();
          // Compte banni par un admin : déconnexion immédiate, retour au login.
          if (statut === "BANNI") {
            expireSession("banni");
            return;
          }
          if (statut !== "ACCEPTEE") {
            //console.log("⏭️ Statut ignoré (pas ACCEPTEE) :", statut);
            return;
          }

          const propId = data.id;

          // Éviter double navigation pour la même proposition
          if (navigatedPropositions.current.has(propId)) {
            //console.log("🚫 Navigation déjà faite pour proposition", propId);
            return;
          }
          navigatedPropositions.current.add(propId);

          const currentRole = roleRef.current;
          //console.log("🎯 Role pour navigation:", currentRole);

          // ✅ FIX 3 : délai court pour laisser le temps à RootNavigation
          // d'être prêt si l'app vient de se connecter
          setTimeout(() => {
            if (currentRole === "PRESTATAIRE") {
              //console.log("🚀 Navigate -> OrderTrackingPrestataire");
              navigate("OrderTrackingPrestataire", {
                propositionId: data.id,
                clientNom: data.clientNom,
                prestataireNom: data.prestataireNom,
                serviceNom: data.serviceNom,
                montant: data.montant,
                conversationId: data.conversationId,
              });
            } else if (currentRole === "CLIENT") {
              //console.log("🚀 Navigate -> OrderTrackingClient");
              navigate("OrderTrackingClient", {
                propositionId: data.id,
                clientNom: data.clientNom,
                prestataireNom: data.prestataireNom,
                serviceNom: data.serviceNom,
                montant: data.montant,
                conversationId: data.conversationId,
              });
            } else {
              console.log(
                "❌ Role inconnu, navigation impossible:",
                currentRole,
              );
            }
          }, 300);
        });
      },

      onDisconnect: () => {
        //console.log("🔌 Global socket déconnecté");
      },

      onStompError: (frame) => {
        //console.log("❌ STOMP error:", frame);
      },
    }));

    client.activate();
    stompClient.current = client;

    return () => {
      client.deactivate();
      navigatedPropositions.current.clear();
    };
  }, [userId]);

  return children;
}
