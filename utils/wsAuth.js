import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * Le serveur refuse toute connexion WebSocket (STOMP) sans JWT :
 * le token doit être envoyé dans le header Authorization de la trame CONNECT.
 *
 * withWsAuth({...}) enveloppe la config d'un `new Client(...)` de @stomp/stompjs :
 * à chaque (re)connexion, beforeConnect relit le token sauvegardé au login
 * (AsyncStorage "user", comme l'intercepteur axios), donc un nouveau login ou
 * un token renouvelé est pris en compte sans recréer le client.
 */
export const getWsToken = async () => {
  try {
    const userData = await AsyncStorage.getItem("user");
    const user = userData ? JSON.parse(userData) : null;
    return user?.accessToken || null;
  } catch (err) {
    console.log("wsAuth: lecture du token impossible", err);
    return null;
  }
};

export const withWsAuth = (config = {}) => ({
  ...config,
  beforeConnect: async (client) => {
    const token = await getWsToken();
    client.connectHeaders = {
      ...(config.connectHeaders || {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
    if (config.beforeConnect) await config.beforeConnect(client);
  },
});
