import customFetch from "./axios";

// Signaler / bloquer (App Store, règle 1.2 ; Google Play, contenus des utilisateurs).
// Le signalement crée un ticket dans le support (dashboard admin > Support),
// avec la conversation de la mission comme preuve.

export const MOTIFS_SIGNALEMENT = ["insult", "harassment", "scam", "inappropriate", "other"];

export const signaler = ({ categorie, motif, sujet, details, signaleId, propositionId }) =>
  customFetch
    .post("/api/support/tickets", {
      categorie,
      sujet: sujet || `Signalement : ${motif}`,
      description: details || "",
      signaleId: signaleId ?? null,
      propositionId: propositionId ?? null,
    })
    .then((r) => r.data);

export const etatBlocage = (conversationId) =>
  customFetch.get(`/api/messagerie/conversations/${conversationId}/blocage`).then((r) => r.data);

export const participants = (conversationId) =>
  customFetch.get(`/api/messagerie/conversations/${conversationId}/participants`).then((r) => r.data);

export const bloquer = (userId, conversationId) =>
  customFetch
    .post(`/api/messagerie/blocages/${userId}`, null, { params: { conversationId } })
    .then((r) => r.data);

export const debloquer = (userId) =>
  customFetch.delete(`/api/messagerie/blocages/${userId}`).then((r) => r.data);
