import { createSlice } from "@reduxjs/toolkit";

const notificationSlice = createSlice({
  name: "notifications",
  initialState: {
    unreadCount: 0,
    list: [], // Stockage global des notifications
  },
  reducers: {
    setNotifications: (state, action) => {
      state.list = action.payload;
      state.unreadCount = action.payload.filter((n) => !n.lue).length;
    },
    // Cette action ajoute la notif en temps réel sans tout recharger
    addOneNotification: (state, action) => {
      // On l'ajoute au début de la liste
      state.list = [action.payload, ...state.list];
      state.unreadCount += 1;
    },
    markAsReadLocal: (state, action) => {
      const index = state.list.findIndex((n) => n.id === action.payload);
      if (index !== -1 && !state.list[index].lue) {
        state.list[index].lue = true;
        state.unreadCount = Math.max(0, state.unreadCount - 1);
      }
    },
    setUnreadCount: (state, action) => {
      state.unreadCount = action.payload;
    },
  },
});

export const { setNotifications, addOneNotification, markAsReadLocal, setUnreadCount } = notificationSlice.actions;
export default notificationSlice.reducer;