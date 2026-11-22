// utils/weekDayLabels.js
// Petit helper qui réutilise LocaleConfig (react-native-calendars) pour
// générer les labels courts des jours ("Dim", "Lun", ... / "أحد", "إثن", ...)
// sans dupliquer ces traductions dans les fichiers i18n.
import { LocaleConfig } from "react-native-calendars";
import "./calendarLocaleConfig"; // s'assure que les locales fr/ar/en sont enregistrées

/**
 * Retourne le label court d'un jour donné, dans la langue demandée.
 * @param {Date} date - la date du jour
 * @param {string} language - "fr" | "en" | "ar" (ex: i18n.language)
 */
export function getShortDayLabel(date, language = "fr") {
  const locale = LocaleConfig.locales[language] || LocaleConfig.locales["fr"];
  // date.getDay() : 0 = dimanche ... 6 = samedi, même ordre que dayNamesShort
  return locale.dayNamesShort[date.getDay()];
}

/**
 * Construit les 7 labels de la semaine (lundi -> dimanche, ou l'ordre que tu veux)
 * à partir d'un tableau de dates.
 * @param {Date[]} dates
 * @param {string} language
 */
export function getWeekDayLabels(dates, language = "fr") {
  return dates.map((d) => getShortDayLabel(d, language));
}
