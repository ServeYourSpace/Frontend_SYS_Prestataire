import React, { useEffect, useState } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
} from "react-native";

/**
 * Conteneur d'écran qui garde les champs texte visibles quand le clavier
 * s'ouvre, sur Android comme sur iOS.
 *
 * Depuis Expo SDK 54 l'application Android est « edge-to-edge » : la fenêtre
 * n'est plus redimensionnée par le clavier, donc un KeyboardAvoidingView est
 * nécessaire aussi sur Android (behavior "padding" sur les deux plateformes ;
 * si la fenêtre est malgré tout redimensionnée, le padding calculé vaut 0).
 *
 * - scroll (true par défaut) : le contenu est dans un ScrollView pour pouvoir
 *   atteindre les champs du bas quand la place manque.
 * - offset : hauteur d'un en-tête de navigation éventuel au-dessus de l'écran.
 */
export default function KeyboardSafeView({
  children,
  style,
  contentContainerStyle,
  scroll = true,
  offset = 0,
  scrollRef,
  ...scrollProps
}) {
  return (
    <KeyboardAvoidingView
      style={[styles.flex, style]}
      behavior="padding"
      keyboardVerticalOffset={offset}
    >
      {scroll ? (
        <ScrollView
          ref={scrollRef}
          style={styles.flex}
          contentContainerStyle={[styles.grow, contentContainerStyle]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={Platform.OS === "ios" ? "interactive" : "on-drag"}
          showsVerticalScrollIndicator={false}
          {...scrollProps}
        >
          {children}
        </ScrollView>
      ) : (
        children
      )}
    </KeyboardAvoidingView>
  );
}

/** true tant que le clavier est affiché (pour réduire un logo, etc.). */
export function useKeyboardVisible() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const showEvt =
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvt =
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";
    const s = Keyboard.addListener(showEvt, () => setVisible(true));
    const h = Keyboard.addListener(hideEvt, () => setVisible(false));
    return () => {
      s.remove();
      h.remove();
    };
  }, []);
  return visible;
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  grow: { flexGrow: 1 },
});
