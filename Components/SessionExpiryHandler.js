import { useEffect } from "react";
import { useDispatch } from "react-redux";
import Toast from "react-native-toast-message";
import i18n from "../i18n";
import { navigationRef } from "./RootNavigation";
import { logoutUser } from "../Features/user/userSlice";
import { setSessionExpiredHandler } from "../utils/session";

// Session expirée (401) ou compte banni : déconnexion Redux + retour au login + message.
export default function SessionExpiryHandler() {
  const dispatch = useDispatch();

  useEffect(() => {
    setSessionExpiredHandler((raison) => {
      dispatch(logoutUser());
      const allerAuLogin = () => {
        navigationRef.reset({ index: 0, routes: [{ name: "Login" }] });
        Toast.show({
          type: "violet",
          text1: i18n.t(raison === "banni" ? "session.bannedTitle" : "session.expiredTitle"),
          text2: i18n.t(raison === "banni" ? "session.bannedText" : "session.expiredText"),
        });
      };
      if (navigationRef.isReady()) allerAuLogin();
      else setTimeout(() => navigationRef.isReady() && allerAuLogin(), 500);
    });
    return () => setSessionExpiredHandler(null);
  }, [dispatch]);

  return null;
}
