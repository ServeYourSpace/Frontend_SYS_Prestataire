import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Animated,
  Dimensions,
  Easing,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import AsyncStorage from "@react-native-async-storage/async-storage";
import customFetch from "../../utils/axios";
import useAppTheme from "../../Features/theme/Useapptheme";

/**
 * Visite guidée de la 1re connexion.
 *
 *  <TourProvider> autour de l'app (une seule fois, dans App.js).
 *  <TourTarget id="recherche"> autour d'un élément à montrer.
 *  const { startTour } = useTour();
 *  startTour({ welcome: {title, text}, steps: [{target, icon, title, text}], onDone });
 *
 * D'abord une carte « Bienvenue », puis chaque étape assombrit l'écran sauf
 * l'élément visé (entouré d'un anneau qui pulse) avec une bulle d'explication.
 */

const TourContext = createContext(null);
const PAD = 8;

export const useTour = () => useContext(TourContext) || { startTour: () => {}, register: () => {} };

// Une seule visite par compte : mémorisée sur le téléphone ET sur le serveur
// (visiteGuideeVue), pour ne pas la revoir après une réinstallation ou sur
// un autre téléphone. "rejouer" (bouton des Paramètres) l'emporte sur le serveur.
export const tourDejaVu = async (cle, vueSurServeur = false) => {
  try {
    const local = await AsyncStorage.getItem(cle);
    if (local === "rejouer") return false;
    return local === "1" || !!vueSurServeur;
  } catch {
    return !!vueSurServeur;
  }
};
export const marquerTourVu = (cle) => {
  AsyncStorage.setItem(cle, "1").catch(() => {});
  customFetch.put("/api/users/me/visite-guidee").catch(() => {});
};
// Clé par compte : la visite n'est montrée qu'une fois (rejouable depuis Paramètres).
export const cleTourPrestataire = (id) => `tour_prestataire_vu_${id}`;
export const oublierTour = (cle) => AsyncStorage.setItem(cle, "rejouer").catch(() => {});

export const TourTarget = ({ id, children, style }) => {
  const { register } = useTour();
  const ref = useRef(null);
  useEffect(() => {
    register(id, ref);
    return () => register(id, null);
  }, [id, register]);
  return (
    <View ref={ref} collapsable={false} style={style}>
      {children}
    </View>
  );
};

export function TourProvider({ children }) {
  const registry = useRef(new Map());
  const rootRef = useRef(null);
  const [size, setSize] = useState(() => Dimensions.get("window"));
  const [tour, setTour] = useState(null); // { welcome, steps, onDone }
  const [index, setIndex] = useState(-1); // -1 = carte de bienvenue
  const [rect, setRect] = useState(null); // dernière mesure (gardée pendant la suivante)
  const [mesure, setMesure] = useState(0); // incrémenté à chaque nouvelle mesure

  const register = useCallback((id, ref) => {
    if (ref) registry.current.set(id, ref);
    else registry.current.delete(id);
  }, []);

  const startTour = useCallback((config) => {
    setRect(null);
    setIndex(config?.welcome ? -1 : 0);
    setTour(config);
  }, []);

  const finir = useCallback(() => {
    const done = tour?.onDone;
    setTour(null);
    setIndex(-1);
    setRect(null);
    done && done();
  }, [tour]);

  // Mesure de l'élément visé avec measure() (pageX/pageY, transformations
  // comprises), relative à la racine de l'overlay : le cadre tombe pile dessus.
  useEffect(() => {
    if (!tour || index < 0) return;
    const ref = registry.current.get(tour.steps[index]?.target);
    const publier = (r) => {
      if (r.none && tour.steps[index]?.optional) {
        if (index + 1 >= tour.steps.length) finir();
        else setIndex(index + 1);
        return;
      }
      setRect(r);
      setMesure((n) => n + 1);
    };
    if (!ref?.current || !rootRef.current) {
      publier({ none: true });
      return;
    }
    const t = setTimeout(() => {
      rootRef.current?.measure((_a, _b, _c, _d, rx, ry) => {
        ref.current?.measure((_x, _y, w, h, px, py) => {
          if (!w || !h) publier({ none: true });
          else publier({ x: px - rx, y: py - ry, w, h });
        });
      });
    }, 60);
    return () => clearTimeout(t);
  }, [tour, index]); // eslint-disable-line react-hooks/exhaustive-deps

  const suivant = () => {
    if (!tour) return;
    if (index + 1 >= tour.steps.length) finir();
    else setIndex(index + 1);
  };

  const value = useMemo(() => ({ register, startTour }), [register, startTour]);

  return (
    <TourContext.Provider value={value}>
      <View
        ref={rootRef}
        collapsable={false}
        style={{ flex: 1 }}
        onLayout={(e) => setSize(e.nativeEvent.layout)}
      >
        {children}
        {tour ? (
          <Overlay
            tour={tour}
            index={index}
            rect={rect}
            mesure={mesure}
            W={size.width}
            H={size.height}
            onStart={() => (tour.steps.length ? setIndex(0) : finir())}
            onNext={suivant}
            onSkip={finir}
          />
        ) : null}
      </View>
    </TourContext.Provider>
  );
}

const EASE = Easing.bezier(0.22, 1, 0.36, 1); // ease-out doux, sans rebond

function Overlay({ tour, index, rect, mesure, W, H, onStart, onNext, onSkip }) {
  const { t } = useTranslation();
  const { colors, isDark } = useAppTheme();
  const fade = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;
  const pop = useRef(new Animated.Value(0)).current;
  // Le « trou » glisse d'un élément à l'autre (au lieu de sauter).
  const hx = useRef(new Animated.Value(W / 2)).current;
  const hy = useRef(new Animated.Value(H / 2)).current;
  const hw = useRef(new Animated.Value(0)).current;
  const hh = useRef(new Animated.Value(0)).current;
  const bulleAnim = useRef(new Animated.Value(0)).current;
  const [bulleIndex, setBulleIndex] = useState(index); // texte affiché (change bulle cachée)
  const [cible, setCible] = useState(null); // trou affiché, pour placer la bulle

  useEffect(() => {
    Animated.timing(fade, { toValue: 1, duration: 280, easing: EASE, useNativeDriver: true }).start();
    const loop = Animated.loop(
      Animated.timing(pulse, { toValue: 1, duration: 1600, easing: Easing.out(Easing.quad), useNativeDriver: true }),
    );
    loop.start();
    return () => loop.stop();
  }, [fade, pulse]);

  // Carte de bienvenue : petite entrée en douceur.
  useEffect(() => {
    if (index >= 0) return;
    pop.setValue(0);
    Animated.timing(pop, { toValue: 1, duration: 360, easing: EASE, useNativeDriver: true }).start();
  }, [index, pop]);

  // Nouvelle étape : la bulle s'efface pendant qu'on mesure la cible suivante.
  useEffect(() => {
    if (index < 0) return;
    Animated.timing(bulleAnim, { toValue: 0, duration: 140, easing: EASE, useNativeDriver: true }).start();
  }, [index, bulleAnim]);

  // Mesure reçue : le cadre glisse vers la cible, puis la bulle réapparaît.
  useEffect(() => {
    if (index < 0 || !rect) return;
    const h = rect.none
      ? { x: W / 2, y: H * 0.42, w: 0, h: 0 }
      : {
          x: Math.max(4, rect.x - PAD),
          y: Math.max(4, rect.y - PAD),
          w: Math.min(W - 8, rect.w + PAD * 2),
          h: Math.min(H * 0.5, rect.h + PAD * 2),
        };
    const cfg = (v, to) => Animated.timing(v, { toValue: to, duration: 420, easing: EASE, useNativeDriver: false });
    Animated.parallel([cfg(hx, h.x), cfg(hy, h.y), cfg(hw, h.w), cfg(hh, h.h)]).start();
    const timer = setTimeout(() => {
      setBulleIndex(index);
      setCible(rect.none ? null : h);
      Animated.timing(bulleAnim, { toValue: 1, duration: 300, easing: EASE, useNativeDriver: true }).start();
    }, 260);
    return () => clearTimeout(timer);
  }, [mesure]); // eslint-disable-line react-hooks/exhaustive-deps

  const voile = isDark ? "rgba(0,0,0,0.78)" : "rgba(18,10,40,0.72)";

  // ── Carte de bienvenue ──
  if (index < 0) {
    const card = {
      backgroundColor: colors.surface,
      borderColor: colors.border,
      opacity: pop,
      transform: [
        { translateY: pop.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) },
        { scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1] }) },
      ],
    };
    return (
      <Animated.View style={[StyleSheet.absoluteFill, styles.center, styles.dessus, { backgroundColor: voile, opacity: fade }]}>
        <Animated.View style={[styles.welcome, card]}>
          {/* Logo de marque dans un médaillon avec un halo qui respire */}
          <View style={styles.badgeWrap}>
            <Animated.View
              style={[
                styles.halo,
                {
                  backgroundColor: colors.purple,
                  opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.25, 0] }),
                  transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.45] }) }],
                },
              ]}
            />
            <View style={[styles.badge, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}>
              {tour.welcome.logo ? (
                <Image
                  source={tour.welcome.logo}
                  style={[styles.logo, tour.welcome.logoTint ? { tintColor: tour.welcome.logoTint } : null]}
                  resizeMode="contain"
                />
              ) : (
                <Ionicons name="sparkles" size={34} color={colors.purple} />
              )}
            </View>
          </View>
          <Text style={[styles.welcomeTitle, { color: colors.text }]}>{tour.welcome.title}</Text>
          <Text style={[styles.welcomeText, { color: colors.textSecondary }]}>{tour.welcome.text}</Text>
          {tour.steps.length ? (
            <TouchableOpacity style={[styles.primary, { backgroundColor: colors.purple }]} onPress={onStart} activeOpacity={0.85}>
              <Text style={styles.primaryTxt}>{t("tour.commencer")}</Text>
              <Ionicons name="arrow-forward" size={18} color="#fff" style={{ marginLeft: 6 }} />
            </TouchableOpacity>
          ) : null}
          <TouchableOpacity onPress={onSkip} style={styles.skipBtn}>
            <Text style={[styles.skipTxt, { color: colors.textSecondary }]}>
              {tour.steps.length ? t("tour.plusTard") : t("tour.cestParti")}
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </Animated.View>
    );
  }

  const step = tour.steps[bulleIndex] || tour.steps[index];
  const total = tour.steps.length;
  const dernier = bulleIndex === total - 1;
  const enBas = cible ? cible.y + cible.h / 2 < H / 2 : false;
  const placeBulle = cible
    ? enBas
      ? { top: Math.min(cible.y + cible.h + 14, H - 230) }
      : { bottom: Math.max(H - cible.y + 14, 20) }
    : { top: H * 0.32 };
  const bulleStyle = {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    opacity: bulleAnim,
    transform: [{ translateY: bulleAnim.interpolate({ inputRange: [0, 1], outputRange: [enBas ? -10 : 10, 0] }) }],
  };
  const bas = Animated.add(hy, hh);
  const droite = Animated.add(hx, hw);
  const sombre = { position: "absolute", backgroundColor: voile };

  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.dessus, { opacity: fade }]}>
      {/* Voile en 4 morceaux autour du trou, qui suivent le trou en direct */}
      <Animated.View style={[sombre, { left: 0, right: 0, top: 0, height: hy }]} />
      <Animated.View style={[sombre, { left: 0, right: 0, top: bas, bottom: 0 }]} />
      <Animated.View style={[sombre, { left: 0, width: hx, top: hy, height: hh }]} />
      <Animated.View style={[sombre, { left: droite, right: 0, top: hy, height: hh }]} />
      {/* Cadre violet, exactement sur le trou */}
      <Animated.View
        pointerEvents="none"
        style={{ position: "absolute", left: hx, top: hy, width: hw, height: hh, borderRadius: 14, borderWidth: 2, borderColor: colors.purpleLight || colors.purple }}
      />
      {/* Bloque les touches sur l'app pendant la visite */}
      <View style={StyleSheet.absoluteFill} />

      <Animated.View style={[styles.bulle, placeBulle, bulleStyle]}>
        <View style={styles.bulleHead}>
          <View style={[styles.icon, { backgroundColor: colors.surfaceAlt }]}>
            <Ionicons name={step.icon || "sparkles-outline"} size={20} color={colors.purple} />
          </View>
          <Text style={[styles.bulleTitle, { color: colors.text }]}>{step.title}</Text>
          <Text style={[styles.compteur, { color: colors.textMuted || colors.textSecondary }]}>
            {bulleIndex + 1}/{total}
          </Text>
        </View>
        <Text style={[styles.bulleText, { color: colors.textSecondary }]}>{step.text}</Text>
        <View style={styles.bulleFoot}>
          <View style={styles.dots}>
            {tour.steps.map((_, i) => (
              <View
                key={i}
                style={[
                  styles.dot,
                  { backgroundColor: i === bulleIndex ? colors.purple : colors.border, width: i === bulleIndex ? 18 : 7 },
                ]}
              />
            ))}
          </View>
          {!dernier ? (
            <TouchableOpacity onPress={onSkip} style={{ marginRight: 14 }}>
              <Text style={[styles.skipTxt, { color: colors.textSecondary }]}>{t("tour.passer")}</Text>
            </TouchableOpacity>
          ) : null}
          <TouchableOpacity style={[styles.next, { backgroundColor: colors.purple }]} onPress={onNext} activeOpacity={0.85}>
            <Text style={styles.primaryTxt}>{dernier ? t("tour.cestParti") : t("tour.suivant")}</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  // Au-dessus de tout : sur Android les View de mise en page sont aplaties, donc
  // le zIndex du footer (99) et de ServiBot (999) passaient devant le voile.
  dessus: { zIndex: 10000, elevation: 10000 },
  center: { alignItems: "center", justifyContent: "center", padding: 24 },
  welcome: { width: "100%", maxWidth: 380, borderRadius: 26, borderWidth: 1, padding: 24, alignItems: "center" },
  badgeWrap: { width: 96, height: 96, alignItems: "center", justifyContent: "center", marginBottom: 14 },
  halo: { position: "absolute", width: 96, height: 96, borderRadius: 48 },
  badge: { width: 84, height: 84, borderRadius: 42, borderWidth: 1, alignItems: "center", justifyContent: "center", overflow: "hidden" },
  // Le PNG a beaucoup de marge transparente : on l'affiche en grand, centré et rogné.
  logo: { position: "absolute", width: 240, height: 240, left: -78, top: -80 },
  welcomeTitle: { fontSize: 24, fontWeight: "800", textAlign: "center" },
  welcomeText: { fontSize: 15, lineHeight: 22, textAlign: "center", marginTop: 8, marginBottom: 20 },
  primary: { flexDirection: "row", alignItems: "center", justifyContent: "center", alignSelf: "stretch", height: 52, borderRadius: 26 },
  primaryTxt: { color: "#fff", fontWeight: "800", fontSize: 15 },
  skipBtn: { marginTop: 14, padding: 4 },
  skipTxt: { fontWeight: "700", fontSize: 14 },
  bulle: { position: "absolute", left: 16, right: 16, borderRadius: 20, borderWidth: 1, padding: 16 },
  bulleHead: { flexDirection: "row", alignItems: "center", marginBottom: 8 },
  icon: { width: 36, height: 36, borderRadius: 11, alignItems: "center", justifyContent: "center", marginRight: 10 },
  bulleTitle: { flex: 1, fontSize: 17, fontWeight: "800" },
  compteur: { fontSize: 12, fontWeight: "700", marginLeft: 8 },
  bulleText: { fontSize: 14, lineHeight: 20 },
  bulleFoot: { flexDirection: "row", alignItems: "center", marginTop: 14 },
  dots: { flexDirection: "row", flex: 1, alignItems: "center" },
  dot: { height: 7, borderRadius: 4, marginRight: 4 },
  next: { paddingHorizontal: 18, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
});
