import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  ActivityIndicator,
  Share,
  useWindowDimensions,
  Modal,
  FlatList,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useDispatch, useSelector } from "react-redux";
import { useNavigation } from "@react-navigation/native";
import { useTranslation } from "react-i18next";
import { fetchUser } from "../Features/user/userSlice";
import customFetch, { url as API_BASE_URL } from "../utils/axios";
import useAppTheme from "../Features/theme/Useapptheme";
import ReportModal from "../Components/moderation/ReportModal";
import { getCatalogue, serviceImageSource } from "../Features/onboarding/onboardingApi";

// ── Palette de marque (couleurs fixes, indépendantes du thème) ───────────
const PURPLE_DARK = "#4C1D95";
const PURPLE = "#7C3AED";
const PURPLE_LIGHT = "#A78BFA";
const GOLD = "#F5A623";
const GREEN = "#16A34A";

const TINTS = {
  phone: "#6366F1",
  email: "#0EA5E9",
  address: "#F97316",
  birthday: "#EC4899",
  genre: "#14B8A6",
  id: PURPLE,
};

const PROFILE_IMAGE_BASE = `${API_BASE_URL}/assets/userProfile/`;

// ── Helpers ─────────────────────────────────────────────────────────────
const formatDate = (value) => {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  return `${day}-${month}-${d.getFullYear()}`;
};

const formatReviewDate = (value) => {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
};

// t est injecté par le composant pour rester traduisible
const genreLabel = (g, t) => {
  if (!g) return null;
  const v = g.toLowerCase();
  if (v.startsWith("f")) return { label: t("profile.female"), icon: "female" };
  if (v.startsWith("m") || v.startsWith("h"))
    return { label: t("profile.male"), icon: "male" };
  return { label: g, icon: "person" };
};

const initialsFromName = (prenom = "", nom = "") =>
  `${prenom?.[0] ?? ""}${nom?.[0] ?? ""}`.toUpperCase();

// ── Watermark logo, discret, en fond du hero ───────────────────────────────
const BrandWatermark = ({ size }) => (
  <Image
    pointerEvents="none"
    source={require("../assets/images/SYS_white.png")}
    style={[
      styles.watermarkImg,
      { width: size, height: size, top: -size * 0.3, right: -size * 0.32 },
    ]}
  />
);

// ── Étoiles ─────────────────────────────────────────────────────────────
const RatingStars = ({ note = 0, max = 5, size = 13, color = GOLD }) => (
  <View style={{ flexDirection: "row" }}>
    {Array.from({ length: max }).map((_, i) => (
      <Ionicons
        key={i}
        name={i + 1 <= Math.round(note) ? "star" : "star-outline"}
        size={size}
        color={color}
        style={{ marginRight: 1 }}
      />
    ))}
  </View>
);

// ── Carte badge : identité + vérification + localisation ──────────────────
const IdentityBadge = ({
  userInfos,
  avatarUri,
  isOnline,
  isVerified,
  t,
  colors,
}) => {
  return (
    <View style={[styles.badgeCard, { backgroundColor: colors.surface }]}>
      {isVerified && (
        <View style={styles.verifiedRibbon}>
          <Ionicons name="shield-checkmark" size={12} color="#fff" />
          <Text style={styles.verifiedRibbonText}>{t("profile.verified")}</Text>
        </View>
      )}

      <View style={styles.badgeTopRow}>
        <View style={styles.avatarRing}>
          {avatarUri ? (
            <Image source={{ uri: avatarUri }} style={styles.avatarImg} />
          ) : (
            <View style={styles.avatarFallback}>
              <Text style={styles.avatarInitials}>
                {initialsFromName(userInfos?.prenom, userInfos?.nom)}
              </Text>
            </View>
          )}
          <View
            style={[
              styles.onlineDot,
              {
                backgroundColor: isOnline ? GREEN : "#C4C4D1",
                borderColor: colors.surface,
              },
            ]}
          />
        </View>

        <View style={{ flex: 1, marginLeft: 14 }}>
          <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
            {userInfos ? `${userInfos.prenom} ${userInfos.nom}` : "—"}
          </Text>

          <View style={[styles.rolePill, { backgroundColor: `${PURPLE}15` }]}>
            <Ionicons name="construct" size={12} color={PURPLE} />
            <Text style={[styles.rolePillText, { color: PURPLE }]}>
              {t("profile.roleProvider")}
            </Text>
          </View>

          {userInfos?.ville && (
            <View style={styles.locationRow}>
              <Ionicons
                name="location"
                size={12}
                color={colors.textSecondary}
              />
              <Text
                style={[styles.locationText, { color: colors.textSecondary }]}
                numberOfLines={1}
              >
                {userInfos.ville}
              </Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
};

// ── Chips de compétences (issues des vrais services du prestataire) ───────
const SkillsRow = ({ services, t, colors }) => {
  if (!services?.length) return null;
  return (
    <View style={styles.section}>
      <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>
        {t("profile.skills")}
      </Text>
      <View style={styles.skillsWrap}>
        {services.map((s, i) => (
          <View
            key={s.idService ?? i}
            style={[
              styles.skillChip,
              {
                backgroundColor: colors.surfaceAlt,
                borderColor: colors.border,
              },
            ]}
          >
            {/* Photo du métier (même image que dans l'onboarding) + son nom */}
            <Image
              source={serviceImageSource(s)}
              style={[styles.skillChipImg, { borderColor: colors.purple }]}
            />
            <Text style={[styles.skillChipText, { color: colors.text }]}>
              {s.nom ?? s.nomService ?? s}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
};

// ── Stats bento (services / avis / statut) ─────────────────────────────────
const StatTile = ({ icon, tint, value, label, colors }) => (
  <View style={[styles.statTile, { backgroundColor: `${tint}1A` }]}>
    <View style={[styles.statTileIcon, { backgroundColor: tint }]}>
      <Ionicons name={icon} size={16} color="#fff" />
    </View>
    <Text style={[styles.statTileValue, { color: colors.text }]}>{value}</Text>
    <Text style={[styles.statTileLabel, { color: colors.textSecondary }]}>
      {label}
    </Text>
  </View>
);

// ── Avis clients ────────────────────────────────────────────────────────
// full = carte de la liste complète : pleine largeur, commentaire en entier
const ReviewCard = ({ avis, t, colors, full = false, onPress, onReport }) => (
  <TouchableOpacity
    activeOpacity={onPress ? 0.8 : 1}
    disabled={!onPress}
    onPress={onPress}
    style={[
      styles.reviewCard,
      full && styles.reviewCardFull,
      { backgroundColor: colors.surface, borderColor: colors.border },
    ]}
  >
    <View style={styles.reviewAccent} />
    <View style={styles.reviewBody}>
      <View style={styles.reviewHeader}>
        <View
          style={[styles.reviewAvatar, { backgroundColor: colors.surfaceAlt }]}
        >
          {avis.auteurImage ? (
            <Image
              source={{ uri: `${PROFILE_IMAGE_BASE}${avis.auteurImage}` }}
              style={styles.reviewAvatarImg}
            />
          ) : (
            <Text
              style={[styles.reviewAvatarInitials, { color: colors.purple }]}
            >
              {initialsFromName(avis.auteurNom)}
            </Text>
          )}
        </View>
        <View style={{ flex: 1 }}>
          <Text
            style={[styles.reviewAuthor, { color: colors.text }]}
            numberOfLines={1}
          >
            {avis.auteurNom || t("profile.defaultReviewer")}
          </Text>
          <RatingStars note={avis.note} size={11} />
        </View>
        <Text style={[styles.reviewDate, { color: colors.textSecondary }]}>
          {formatReviewDate(avis.date)}
        </Text>
      </View>
      <Text
        style={[styles.reviewComment, { color: colors.textSecondary }]}
        numberOfLines={full ? undefined : 3}
      >
        {avis.commentaire}
      </Text>
      {/* Signaler un avis abusif (exigence App Store / Google Play) */}
      {onReport && (
        <TouchableOpacity
          style={styles.reviewReport}
          onPress={() => onReport(avis)}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityLabel={t("safety.report")}
        >
          <Ionicons name="flag-outline" size={12} color={colors.textSecondary} />
          <Text style={[styles.reviewReportText, { color: colors.textSecondary }]}>
            {t("safety.report")}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  </TouchableOpacity>
);

// ── Tous les avis : note, répartition et commentaires en entier ─────────────
const AllReviewsModal = ({ visible, onClose, reputation, t, colors, onReport }) => {
  const note = Number(reputation?.note ?? 0);
  const avisCount = reputation?.avisCount ?? 0;
  const avis = reputation?.avis ?? [];
  const repartition = reputation?.repartition ?? {};
  const max = Math.max(1, ...[5, 4, 3, 2, 1].map((n) => Number(repartition[n] ?? 0)));

  const entete = (
    <View>
      <View
        style={[
          styles.ratingSummaryCard,
          { backgroundColor: colors.surface, borderColor: colors.border, alignItems: "flex-start" },
        ]}
      >
        <View style={{ alignItems: "center", minWidth: 70 }}>
          <Text style={[styles.ratingBigNumber, { color: colors.text }]}>{note.toFixed(1)}</Text>
          <RatingStars note={note} size={13} />
          <Text style={[styles.ratingCountText, { color: colors.textSecondary }]}>
            {avisCount} {t("profile.reviews")}
          </Text>
        </View>
        <View style={{ flex: 1, gap: 5 }}>
          {[5, 4, 3, 2, 1].map((n) => {
            const nb = Number(repartition[n] ?? 0);
            return (
              <View key={n} style={styles.repartRow}>
                <Text style={[styles.repartLabel, { color: colors.textSecondary }]}>{n}</Text>
                <Ionicons name="star" size={10} color={GOLD} />
                <View style={[styles.repartTrack, { backgroundColor: colors.surfaceAlt }]}>
                  <View style={[styles.repartFill, { width: `${(nb / max) * 100}%` }]} />
                </View>
                <Text style={[styles.repartCount, { color: colors.textSecondary }]}>{nb}</Text>
              </View>
            );
          })}
        </View>
      </View>
      {avisCount > avis.length && (
        <Text style={[styles.reviewsNote, { color: colors.textSecondary }]}>
          {t("profile.latestReviewsOnly", { count: avis.length })}
        </Text>
      )}
    </View>
  );

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={["top", "bottom"]}>
        <View style={[styles.allReviewsHeader, { borderBottomColor: colors.border }]}>
          <TouchableOpacity
            onPress={onClose}
            style={[styles.allReviewsBack, { backgroundColor: colors.surfaceAlt }]}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={20} color={colors.purple} />
          </TouchableOpacity>
          <Text style={[styles.allReviewsTitle, { color: colors.text }]}>
            {t("profile.customerReviews")}
          </Text>
        </View>
        <FlatList
          data={avis}
          keyExtractor={(item) => String(item.idAvis)}
          ListHeaderComponent={entete}
          renderItem={({ item }) => <ReviewCard avis={item} t={t} colors={colors} full onReport={onReport} />}
          ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
          contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
        />
      </SafeAreaView>
    </Modal>
  );
};

const ReviewsEmptyState = ({ t, colors }) => (
  <View
    style={[
      styles.reviewsEmpty,
      { backgroundColor: colors.surface, borderColor: colors.border },
    ]}
  >
    <View
      style={[styles.reviewsEmptyIcon, { backgroundColor: colors.surfaceAlt }]}
    >
      <Ionicons
        name="chatbox-ellipses-outline"
        size={20}
        color={colors.purple}
      />
    </View>
    <View style={{ flex: 1 }}>
      <Text style={[styles.reviewsEmptyTitle, { color: colors.text }]}>
        {t("profile.noReviewsYet")}
      </Text>
      <Text style={[styles.reviewsEmptyText, { color: colors.textSecondary }]}>
        {t("profile.noReviewsText")}
      </Text>
    </View>
  </View>
);

const ReviewsSection = ({ note, avisCount, avis, t, colors, onSeeAll, onReport }) => (
  <View style={styles.section}>
    <View style={styles.sectionHeaderRow}>
      <Text
        style={[
          styles.sectionLabel,
          { color: colors.textSecondary, marginBottom: 0 },
        ]}
      >
        {t("profile.customerReviews")}
      </Text>
      {avisCount > 0 && (
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={onSeeAll}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text style={[styles.sectionLink, { color: colors.purple }]}>
            {t("common.seeAll")}
          </Text>
        </TouchableOpacity>
      )}
    </View>

    {avisCount > 0 ? (
      <>
        <View
          style={[
            styles.ratingSummaryCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.ratingBigNumber, { color: colors.text }]}>
            {note.toFixed(1)}
          </Text>
          <View>
            <RatingStars note={note} size={15} />
            <Text
              style={[styles.ratingCountText, { color: colors.textSecondary }]}
            >
              {avisCount} {t("profile.reviews")}
            </Text>
          </View>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 12, paddingRight: 20 }}
        >
          {avis.map((item) => (
            <ReviewCard key={item.idAvis} avis={item} t={t} colors={colors} onPress={onSeeAll} onReport={onReport} />
          ))}
        </ScrollView>
      </>
    ) : (
      <ReviewsEmptyState t={t} colors={colors} />
    )}
  </View>
);

// ── Bento d'informations personnelles ──────────────────────────────────────
const InfoTile = ({ icon, tint, label, value, notProvided, colors }) => (
  <View style={[styles.infoTile, { backgroundColor: `${tint}1A` }]}>
    <View style={[styles.infoTileIcon, { backgroundColor: tint }]}>
      <Ionicons name={icon} size={15} color="#fff" />
    </View>
    <Text style={[styles.infoTileLabel, { color: colors.textSecondary }]}>
      {label}
    </Text>
    <Text
      style={[styles.infoTileValue, { color: colors.text }]}
      numberOfLines={2}
    >
      {value ?? notProvided}
    </Text>
  </View>
);

const ProfileScreen = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const { width } = useWindowDimensions();
  const { colors, isDark } = useAppTheme(); // 👈 le thème courant, se met à jour tout seul
  const insets = useSafeAreaInsets();

  const { userInfos, isLoading, error } = useSelector((state) => state.user);

  useEffect(() => {
    if (!userInfos) dispatch(fetchUser());
  }, []);

  // userInfos.services ne contient que des ids (ex. [5, 6, 4]) :
  // on charge le catalogue pour afficher le nom de chaque métier.
  const [catalogue, setCatalogue] = useState([]);
  useEffect(() => {
    getCatalogue()
      .then((cat) => setCatalogue(Array.isArray(cat) ? cat : []))
      .catch(() => {});
  }, []);
  const metiers = useMemo(
    () =>
      (userInfos?.services || []).map((s) => {
        if (s && typeof s === "object") return s;
        const found = catalogue.find((c) => String(c.id) === String(s));
        return found ? { ...found, idService: found.id } : null;
      }).filter(Boolean),
    [userInfos?.services, catalogue],
  );

  // Note moyenne + avis clients (proposition-service), comme sur le profil public
  const [reputation, setReputation] = useState(null);
  const [avisSignale, setAvisSignale] = useState(null);
  const [tousLesAvis, setTousLesAvis] = useState(false);
  useEffect(() => {
    const id = userInfos?.idUtilisateur;
    if (!id) return;
    customFetch
      .get(`/api/v1/avis/prestataire/${id}/resume`)
      .then(({ data }) => setReputation(data))
      .catch(() => {});
  }, [userInfos?.idUtilisateur]);

  const avatarUri = useMemo(() => {
    if (!userInfos?.userImage) return null;
    if (userInfos.userImage.startsWith("http")) return userInfos.userImage;
    return `${PROFILE_IMAGE_BASE}${userInfos.userImage}`;
  }, [userInfos?.userImage]);

  const servicesCount = userInfos?.services?.length ?? 0;
  const isOnline = !!userInfos?.is_online;
  const isVerified = !!userInfos?.carteNationale; // relation OneToOne réelle côté Prestataire

  const note = Number(reputation?.note ?? 0);
  const avisCount = reputation?.avisCount ?? 0;
  const avisList = reputation?.avis ?? [];
  const genre = useMemo(
    () => genreLabel(userInfos?.genre, t),
    [userInfos?.genre, t],
  );

  const handleShare = () => {
    if (!userInfos) return;
    Share.share({
      message: t("profile.shareMessage", {
        prenom: userInfos.prenom,
        nom: userInfos.nom,
      }),
    });
  };

  // ── État chargement ──────────────────────────────────────────────────
  if (isLoading && !userInfos) {
    return (
      <View
        style={[
          styles.screen,
          styles.centerAll,
          { backgroundColor: colors.background },
        ]}
      >
        <StatusBar barStyle={colors.statusBar} />
        <ActivityIndicator size="large" color={colors.purple} />
        <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
          {t("profile.loading")}
        </Text>
      </View>
    );
  }

  // ── État erreur ──────────────────────────────────────────────────────
  if (error && !userInfos) {
    return (
      <View
        style={[
          styles.screen,
          styles.centerAll,
          { paddingHorizontal: 32, backgroundColor: colors.background },
        ]}
      >
        <StatusBar barStyle={colors.statusBar} />
        <Ionicons
          name="cloud-offline-outline"
          size={40}
          color={colors.textSecondary}
        />
        <Text style={[styles.errorTitle, { color: colors.text }]}>
          {t("profile.unavailableTitle")}
        </Text>
        <Text style={[styles.errorText, { color: colors.textSecondary }]}>
          {t("profile.unavailableText")}
        </Text>
        <TouchableOpacity
          style={[styles.retryBtn, { backgroundColor: colors.purple }]}
          onPress={() => dispatch(fetchUser())}
        >
          <Text style={styles.retryBtnText}>{t("common.retry")}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" backgroundColor={PURPLE_DARK} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {/* ── Hero compact (dégradé violet, identique dans les deux thèmes) ── */}
        <LinearGradient
          colors={[PURPLE_DARK, PURPLE, PURPLE_LIGHT]}
          start={{ x: 0.1, y: 0 }}
          end={{ x: 0.9, y: 1 }}
          style={[styles.hero, { paddingTop: insets.top + 16 }]}
        >
          <BrandWatermark size={width * 0.7} />
          <View style={styles.heroTopBar}>
            <View>
              <Text style={styles.headerTitle}>{t("profile.title")}</Text>
            </View>
            <View style={{ flexDirection: "row", gap: 8 }}>
              <TouchableOpacity
                style={styles.roundBtn}
                onPress={handleShare}
                activeOpacity={0.7}
              >
                <Ionicons name="share-social-outline" size={17} color="#fff" />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.roundBtn}
                onPress={() => navigation.navigate("SettingsScreen")}
                activeOpacity={0.7}
              >
                <Ionicons name="settings-outline" size={17} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>
        </LinearGradient>

        {/* ── Badge d'identité, flottant sur le hero ───────────────── */}
        <View style={styles.badgeWrap}>
          <IdentityBadge
            userInfos={userInfos}
            avatarUri={avatarUri}
            isOnline={isOnline}
            isVerified={isVerified}
            t={t}
            colors={colors}
          />
        </View>

        {/* ── Mon badge QR ───────────────────────────────────────── */}
        <View style={styles.section}>
          <TouchableOpacity
            style={styles.badgeCta}
            onPress={() => navigation.navigate("Badge")}
            activeOpacity={0.85}
          >
            <View style={styles.badgeCtaIcon}>
              <Ionicons name="qr-code" size={22} color="#fff" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.badgeCtaTitle}>{t("badge.cta")}</Text>
              <Text style={styles.badgeCtaText}>{t("badge.ctaText")}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* ── Compétences ───────────────────────────────────────────  */}
        <SkillsRow services={metiers} t={t} colors={colors} />

        {/* ── Stats ─────────────────────────────────────────────────  */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>
            {t("profile.activity")}
          </Text>
          <View style={styles.statsGrid}>
            <StatTile
              icon="briefcase"
              tint="#6366F1"
              value={servicesCount}
              label={t("profile.servicesLabel")}
              colors={colors}
            />
            <StatTile
              icon="star"
              tint={GOLD}
              value={avisCount > 0 ? note.toFixed(1) : "—"}
              label={
                avisCount > 0
                  ? `${avisCount} ${t("profile.reviews")}`
                  : t("profile.noReviews")
              }
              colors={colors}
            />
            <StatTile
              icon={isOnline ? "flash" : "moon"}
              tint={isOnline ? GREEN : "#94A3B8"}
              value={isOnline ? t("profile.active") : t("profile.inactive")}
              label={t("profile.status")}
              colors={colors}
            />
          </View>
        </View>

        {/* ── Avis clients ─────────────────────────────────────────── */}
        <ReviewsSection
          note={note}
          avisCount={avisCount}
          avis={avisList}
          t={t}
          colors={colors}
          onSeeAll={() => setTousLesAvis(true)}
          onReport={setAvisSignale}
        />

        {/* ── Informations personnelles ────────────────────────────── */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>
            {t("profile.personalInfo")}
          </Text>
          <View style={styles.infoGrid}>
            <InfoTile
              icon="call"
              tint={TINTS.phone}
              label={t("profile.phone")}
              value={userInfos?.telephone}
              notProvided={t("profile.notProvided")}
              colors={colors}
            />
            <InfoTile
              icon="mail"
              tint={TINTS.email}
              label={t("profile.email")}
              value={userInfos?.email}
              notProvided={t("profile.notProvided")}
              colors={colors}
            />
            <InfoTile
              icon="location"
              tint={TINTS.address}
              label={t("profile.address")}
              value={userInfos?.ville}
              notProvided={t("profile.notProvided")}
              colors={colors}
            />
            <InfoTile
              icon="gift"
              tint={TINTS.birthday}
              label={t("profile.birthdayShort")}
              value={formatDate(userInfos?.dateNaissance)}
              notProvided={t("profile.notProvided")}
              colors={colors}
            />
            {genre && (
              <InfoTile
                icon={genre.icon}
                tint={TINTS.genre}
                label={t("profile.gender")}
                value={genre.label}
                notProvided={t("profile.notProvided")}
                colors={colors}
              />
            )}
            <InfoTile
              icon="finger-print"
              tint={TINTS.id}
              label={t("profile.userId")}
              value={
                userInfos?.idUtilisateur ? `#${userInfos.idUtilisateur}` : null
              }
              notProvided={t("profile.notProvided")}
              colors={colors}
            />
          </View>
        </View>

        {/* ── Actions ──────────────────────────────────────────────── */}
        <View style={[styles.section, { flexDirection: "row", gap: 10 }]}>
          <TouchableOpacity
            style={[
              styles.primaryBtn,
              { backgroundColor: colors.purple, shadowColor: colors.purple },
            ]}
            activeOpacity={0.85}
            onPress={() => navigation.navigate("SettingsScreen")}
          >
            <Ionicons name="create-outline" size={16} color="#fff" />
            <Text style={styles.primaryBtnText}>
              {t("profile.editProfile")}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <AllReviewsModal
        visible={tousLesAvis}
        onClose={() => setTousLesAvis(false)}
        reputation={reputation}
        t={t}
        colors={colors}
        onReport={(a) => {
          // Une modale à la fois (iOS) : on ferme la liste puis on ouvre le signalement
          setTousLesAvis(false);
          setTimeout(() => setAvisSignale(a), 350);
        }}
      />
      <ReportModal
        visible={!!avisSignale}
        onClose={() => setAvisSignale(null)}
        title={t("profile.reportReviewTitle")}
        ticket={
          avisSignale && {
            categorie: "PROBLEME_CLIENT",
            sujet: t("profile.reportReviewSubject"),
            contexte: `Avis #${avisSignale.idAvis} (${avisSignale.note}/5) reçu par le prestataire #${userInfos?.idUtilisateur}, par ${avisSignale.auteurNom || "?"} :\n« ${avisSignale.commentaire || ""} »`,
          }
        }
      />
    </View>
  );
};

export default ProfileScreen;

const styles = StyleSheet.create({
  reviewReport: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-end",
    gap: 4,
    marginTop: 6,
  },
  reviewReportText: { fontSize: 11 },
  badgeCta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 18,
    backgroundColor: "#5B17EB",
  },
  badgeCtaIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
  },
  badgeCtaTitle: { color: "#fff", fontWeight: "800", fontSize: 15 },
  badgeCtaText: { color: "rgba(255,255,255,0.85)", fontSize: 12, marginTop: 2 },
  screen: { flex: 1 },
  centerAll: { alignItems: "center", justifyContent: "center", gap: 10 },
  loadingText: { fontSize: 13, fontWeight: "600" },
  errorTitle: { fontSize: 16, fontWeight: "800", marginTop: 4 },
  errorText: {
    fontSize: 13,
    textAlign: "center",
    lineHeight: 18,
  },
  retryBtn: {
    marginTop: 8,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
  },
  headerTitle: { fontSize: 28, fontWeight: "900", color: "#fff" },
  retryBtnText: { color: "#fff", fontWeight: "700", fontSize: 13 },

  hero: {
    paddingBottom: 68,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    overflow: "hidden",
  },
  watermarkImg: {
    position: "absolute",
    resizeMode: "contain",
    tintColor: "rgba(255,255,255,0.14)",
  },
  heroTopBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  roundBtn: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },

  badgeWrap: { paddingHorizontal: 20, marginTop: -52 },
  badgeCard: {
    borderRadius: 22,
    padding: 18,
    shadowColor: PURPLE_DARK,
    shadowOpacity: 0.14,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
  verifiedRibbon: {
    position: "absolute",
    top: 14,
    right: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: GREEN,
    borderRadius: 20,
    paddingVertical: 4,
    paddingHorizontal: 9,
  },
  verifiedRibbonText: { color: "#fff", fontSize: 10.5, fontWeight: "800" },

  badgeTopRow: { flexDirection: "row", alignItems: "center" },
  avatarRing: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 2,
    borderColor: PURPLE,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarImg: { width: 66, height: 66, borderRadius: 33 },
  avatarFallback: {
    width: 66,
    height: 66,
    borderRadius: 33,
    backgroundColor: PURPLE,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitials: { color: "#fff", fontWeight: "800", fontSize: 22 },
  onlineDot: {
    position: "absolute",
    bottom: 2,
    right: 2,
    width: 15,
    height: 15,
    borderRadius: 8,
    borderWidth: 2,
  },

  name: { fontSize: 17.5, fontWeight: "800" },
  rolePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    alignSelf: "flex-start",
    borderRadius: 20,
    paddingVertical: 3,
    paddingHorizontal: 8,
    marginTop: 5,
  },
  rolePillText: { fontSize: 11, fontWeight: "700" },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    marginTop: 6,
  },
  locationText: { fontSize: 12, fontWeight: "600" },

  section: { paddingHorizontal: 20, marginTop: 22 },
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionLabel: {
    fontSize: 11.5,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 0.6,
    marginBottom: 12,
  },
  sectionLink: { fontSize: 12.5, fontWeight: "700" },

  skillsWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  skillChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderRadius: 20,
    paddingVertical: 5,
    paddingLeft: 5,
    paddingRight: 14,
  },
  skillChipImg: { width: 28, height: 28, borderRadius: 14, borderWidth: 1.5 },
  skillChipText: { fontSize: 13.5, fontWeight: "700" },

  statsGrid: { flexDirection: "row", gap: 10 },
  statTile: {
    flex: 1,
    borderRadius: 16,
    padding: 12,
    alignItems: "flex-start",
  },
  statTileIcon: {
    width: 28,
    height: 28,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  statTileValue: { fontSize: 15, fontWeight: "800" },
  statTileLabel: {
    fontSize: 10.5,
    fontWeight: "600",
    marginTop: 1,
  },

  ratingSummaryCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    marginBottom: 12,
  },
  ratingBigNumber: { fontSize: 30, fontWeight: "900" },
  ratingCountText: {
    fontSize: 12,
    fontWeight: "600",
    marginTop: 4,
  },

  reviewCard: {
    width: 236,
    flexDirection: "row",
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
  },
  reviewCardFull: { width: "100%" },
  reviewAccent: { width: 4, backgroundColor: GOLD },
  repartRow: { flexDirection: "row", alignItems: "center", gap: 5 },
  repartLabel: { fontSize: 11, fontWeight: "700", width: 10, textAlign: "right" },
  repartTrack: { flex: 1, height: 6, borderRadius: 3, overflow: "hidden" },
  repartFill: { height: 6, borderRadius: 3, backgroundColor: GOLD },
  repartCount: { fontSize: 11, fontWeight: "600", minWidth: 18, textAlign: "right" },
  reviewsNote: { fontSize: 11.5, marginBottom: 12, textAlign: "center" },
  allReviewsHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  allReviewsBack: { width: 38, height: 38, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  allReviewsTitle: { fontSize: 17, fontWeight: "800" },
  reviewBody: { flex: 1, padding: 13 },
  reviewHeader: { flexDirection: "row", alignItems: "center", gap: 9 },
  reviewAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  reviewAvatarImg: { width: 32, height: 32 },
  reviewAvatarInitials: { fontWeight: "800", fontSize: 11 },
  reviewAuthor: { fontSize: 12.5, fontWeight: "700" },
  reviewDate: { fontSize: 10, fontWeight: "600" },
  reviewComment: {
    fontSize: 12,
    lineHeight: 17,
    marginTop: 9,
  },

  reviewsEmpty: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 18,
    borderWidth: 1,
    borderStyle: "dashed",
    padding: 16,
  },
  reviewsEmptyIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  reviewsEmptyTitle: { fontSize: 13, fontWeight: "800" },
  reviewsEmptyText: {
    fontSize: 11.5,
    lineHeight: 16,
    marginTop: 2,
  },

  infoGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  infoTile: {
    flexBasis: "47.5%",
    borderRadius: 16,
    padding: 13,
  },
  infoTileIcon: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 9,
  },
  infoTileLabel: {
    fontSize: 10,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.3,
    marginBottom: 2,
  },
  infoTileValue: { fontSize: 13.5, fontWeight: "700" },

  primaryBtn: {
    flex: 1,
    flexDirection: "row",
    gap: 7,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 5,
  },
  primaryBtnText: { color: "#fff", fontWeight: "800", fontSize: 14 },
});
