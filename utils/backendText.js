// Textes envoyés par le backend (notifications, messages automatiques du chat).
// Le backend envoie un `code` + des `params` ; on traduit avec les fichiers i18n
// (clés backend.*) et on garde le texte français du backend en secours
// (anciennes notifications sans code, ou code inconnu de cette version de l'app).

export const notifTitle = (t, n) =>
  n?.code
    ? t(`backend.notif.${n.code}.title`, { ...(n.params || {}), defaultValue: n.titre })
    : n?.titre;

export const notifText = (t, n) => {
  // MESSAGE_NEW : le contenu est le message lui-même, on ne le traduit pas
  if (!n?.code || n.code === "MESSAGE_NEW") return n?.contenu;
  return t(`backend.notif.${n.code}.text`, { ...(n.params || {}), defaultValue: n.contenu });
};

export const chatText = (t, code, content) =>
  code ? t(`backend.chat.${code}`, { defaultValue: content }) : content;
