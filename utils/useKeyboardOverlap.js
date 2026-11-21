import { useEffect, useState } from "react";
import { Keyboard, Platform } from "react-native";

/**
 * De combien de pixels le clavier recouvre le bas d'une vue (bottom sheet du chat).
 *
 * Mesure la vue au moment où le clavier s'ouvre et la compare au haut du clavier :
 * marche que la fenêtre Android soit redimensionnée (adjustResize) ou non
 * (edge-to-edge, Modal), sans dépendance native en plus.
 * La vue doit appliquer `bottom: overlap` pour remonter au-dessus du clavier.
 */
export default function useKeyboardOverlap(viewRef) {
  const [overlap, setOverlap] = useState(0);

  useEffect(() => {
    const showEvt = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvt = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    const onShow = (e) => {
      const kb = e?.endCoordinates;
      if (!kb) return;
      const node = viewRef?.current;
      if (!node || typeof node.measureInWindow !== "function" || kb.screenY == null) {
        setOverlap(Math.round(kb.height || 0));
        return;
      }
      node.measureInWindow((x, y, w, h) => {
        // y + h = bas actuel de la vue ; + prev = bas "au repos" (avant le décalage)
        setOverlap((prev) => Math.max(0, Math.round(y + h + prev - kb.screenY)));
      });
    };
    const onHide = () => setOverlap(0);

    const s = Keyboard.addListener(showEvt, onShow);
    const h = Keyboard.addListener(hideEvt, onHide);
    return () => {
      s.remove();
      h.remove();
    };
  }, [viewRef]);

  return overlap;
}
