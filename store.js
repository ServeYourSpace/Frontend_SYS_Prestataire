import { configureStore } from "@reduxjs/toolkit";
import userSlice from "./Features/user/userSlice";
import servicesSlice from "./Features/services/servicesSlice";
import locationSlice from "./Features/location/locationSlice";
import serviBotSlice from "./Features/serviBot/serviBotSlice";
import notificationReducer from "./Features/notifications/notificationSlice";
import propositionReducer from "./Features/propositionsOfServices/propositionSlice";
import messagerieReducer from "./Features/messagerie/messagerieSlice";
import statisticReducer from "./Features/statistique/statistiqueSlice";
import carteNationaleReducer from "./Features/carteNationale/carteNationaleSlice";
import emailOtpReducer from "./Features/emailOtp/emailOtpSlice";
import themeReducer from "./Features/theme/Themeslice"; // adapte le chemin

export const store = configureStore({
  reducer: {
    user: userSlice,
    services: servicesSlice,
    localisation: locationSlice,
    serviBot: serviBotSlice,
    notifications: notificationReducer,
    propositions: propositionReducer,
    messagerie: messagerieReducer,
    statistique: statisticReducer,
    carteNationale: carteNationaleReducer,
    emailOtp: emailOtpReducer,
    theme: themeReducer,
  },
});
