// i18n/index.js
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import * as Localization from "expo-localization";
import AsyncStorage from "@react-native-async-storage/async-storage";

import fr from "./locales/fr.json";
import en from "./locales/en.json";
import ar from "./locales/ar.json";

const resources = {
  fr: { translation: fr },
  en: { translation: en },
  ar: { translation: ar },
};

const initI18n = async () => {
  let savedLanguage = await AsyncStorage.getItem("appLanguage");

  if (!savedLanguage) {
    savedLanguage = Localization.getLocales()[0]?.languageCode || "fr";
  }

  await i18n.use(initReactI18next).init({
    resources,
    lng: savedLanguage,
    fallbackLng: "fr",
    compatibilityJSON: "v3",
    interpolation: { escapeValue: false },
  });
};

initI18n();

export const changeAppLanguage = async (lang) => {
  await i18n.changeLanguage(lang);
  await AsyncStorage.setItem("appLanguage", lang);
};

export default i18n;
