import "./i18n";
import React from "react";
import { Provider } from "react-redux";
import { store } from "./store";
import MainApp from "./MainApp";
import ThemeSync from "./Components/Themesync";

export default function App() {
  return (
    <Provider store={store}>
      <ThemeSync />
      <MainApp />
    </Provider>
  );
}
