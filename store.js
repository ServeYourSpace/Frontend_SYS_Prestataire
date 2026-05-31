import { configureStore } from "@reduxjs/toolkit";
import userSlice from "./Features/user/userSlice";
import servicesSlice from "./Features/services/servicesSlice";
import locationSlice from "./Features/location/locationSlice";
import serviBotSlice from "./Features/serviBot/serviBotSlice";
import notificationReducer from "./Features/notifications/notificationSlice";
import propositionReducer from "./Features/propositionsOfServices/propositionSlice";

export const store = configureStore({
  reducer: {
    user: userSlice,
    services: servicesSlice,
    localisation: locationSlice,
    serviBot: serviBotSlice,
    notifications: notificationReducer,
    propositions: propositionReducer,
  },
});
