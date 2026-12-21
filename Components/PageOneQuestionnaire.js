import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Modal,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Calendar, LocaleConfig } from "react-native-calendars";
import { useTranslation } from "react-i18next";
import CalendarQuickNav from "./CalendarQuickNav";
import useAppTheme from "../Features/theme/Useapptheme";

const Field = ({
  icon,
  focused,
  hasError,
  colors,
  errorColor,
  inputBg,
  ...props
}) => (
  <View
    style={[
      styles.inputBox,
      { borderColor: colors.border, backgroundColor: inputBg },
      focused && {
        borderColor: colors.purple,
        backgroundColor: colors.surface,
      },
      hasError && { borderColor: errorColor, backgroundColor: colors.surface },
    ]}
  >
    <Ionicons
      name={icon}
      size={18}
      color={
        hasError ? errorColor : focused ? colors.purple : colors.purpleLight
      }
    />
    <TextInput
      style={[styles.input, { color: colors.text }]}
      placeholderTextColor={colors.purpleLight}
      {...props}
    />
  </View>
);

const PageOneQuestionnaire = ({ formData, setFormData, setStep }) => {
  const { t, i18n } = useTranslation();
  const { colors, isDark } = useAppTheme();
  const [errors, setErrors] = useState({});
  const [focusedField, setFocusedField] = useState(null);

  // Couleurs dérivées non exposées par le thème messagerie de référence
  const errorColor = isDark ? "#F87171" : "#EF4444";
  const inputBg = isDark ? colors.surface : "#F5F3FF";
  const modalOverlay = isDark ? "rgba(0,0,0,0.7)" : "rgba(10,5,30,0.55)";

  const today = new Date();
  const pad = (n) => String(n).padStart(2, "0");

  const maxDate = `${today.getFullYear() - 16}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;
  const minDate = `${today.getFullYear() - 100}-01-01`;

  const normalizeDate = (date) => {
    if (!date) return null;
    if (/^\d{4}-\d{2}-\d{2}$/.test(date)) return date;
    if (/^\d{2}-\d{2}-\d{4}$/.test(date)) {
      const [day, month, year] = date.split("-");
      return `${year}-${month}-${day}`;
    }
    return null;
  };

  const initialDate = normalizeDate(formData.dateNaissance);

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [tempDate, setTempDate] = useState(initialDate);
  const [visibleMonth, setVisibleMonth] = useState(initialDate || maxDate);

  useEffect(() => {
    // Une locale absente de LocaleConfig fait planter <Calendar> ("dayNamesShort").
    LocaleConfig.defaultLocale = LocaleConfig.locales[i18n.language]
      ? i18n.language
      : "fr";
  }, [i18n.language]);

  const formatDisplayDate = (dateString) => {
    if (!dateString) return null;
    const parts = dateString.split("-");
    if (parts.length !== 3) return null;
    const [year, month, day] = parts;

    // Les libellés de mois viennent du fichier de traduction (auth.months)
    const months = t("auth.months", { returnObjects: true });
    const monthIndex = Number(month) - 1;

    if (!year || !month || !day || monthIndex < 0 || monthIndex > 11) {
      return null;
    }
    return `${Number(day)} ${months[monthIndex]} ${year}`;
  };

  const openDatePicker = () => {
    const initial = normalizeDate(formData.dateNaissance) || maxDate;
    setTempDate(normalizeDate(formData.dateNaissance));
    setVisibleMonth(initial);
    setShowDatePicker(true);
  };

  const confirmDate = () => {
    if (!tempDate) return;
    setFormData({ ...formData, dateNaissance: tempDate });
    setShowDatePicker(false);
  };

  const validateForm = () => {
    const newErrors = {};
    const phoneRegex = /^[0-9]{10}$/;

    if (!formData.telephone || !phoneRegex.test(formData.telephone)) {
      newErrors.telephone = t("auth.pageOne.invalidPhone");
    }
    if (
      !formData.dateNaissance ||
      !/\d{4}-\d{2}-\d{2}/.test(formData.dateNaissance)
    ) {
      newErrors.dateNaissance = t("auth.pageOne.selectBirthdate");
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const isButtonDisabled = () => {
    return (
      !formData.prenom ||
      !formData.nom ||
      !formData.genre ||
      !formData.telephone ||
      !/^[0-9]{10}$/.test(formData.telephone) ||
      !formData.dateNaissance ||
      !/\d{4}-\d{2}-\d{2}/.test(formData.dateNaissance)
    );
  };

  const handleNextStep = () => {
    if (validateForm()) setStep(2);
  };

  return (
    <View>
      <Text style={[styles.title, { color: colors.text }]}>
        {t("auth.pageOne.title")}
      </Text>
      <Text style={[styles.subtitle, { color: colors.textMuted }]}>
        {t("auth.pageOne.subtitle")}
      </Text>

      <Field
        icon="person-outline"
        placeholder={t("auth.pageOne.firstNamePlaceholder")}
        value={formData.prenom}
        onChangeText={(text) => setFormData({ ...formData, prenom: text })}
        focused={focusedField === "prenom"}
        hasError={!!errors.prenom}
        onFocus={() => setFocusedField("prenom")}
        onBlur={() => setFocusedField(null)}
        colors={colors}
        errorColor={errorColor}
        inputBg={inputBg}
      />

      <Field
        icon="person-outline"
        placeholder={t("auth.pageOne.lastNamePlaceholder")}
        value={formData.nom}
        onChangeText={(text) => setFormData({ ...formData, nom: text })}
        focused={focusedField === "nom"}
        hasError={!!errors.nom}
        onFocus={() => setFocusedField("nom")}
        onBlur={() => setFocusedField(null)}
        colors={colors}
        errorColor={errorColor}
        inputBg={inputBg}
      />

      <Field
        icon="call-outline"
        placeholder={t("auth.pageOne.phonePlaceholder")}
        keyboardType="phone-pad"
        value={formData.telephone}
        onChangeText={(text) => setFormData({ ...formData, telephone: text })}
        focused={focusedField === "telephone"}
        hasError={!!errors.telephone}
        onFocus={() => setFocusedField("telephone")}
        onBlur={() => setFocusedField(null)}
        colors={colors}
        errorColor={errorColor}
        inputBg={inputBg}
      />
      {errors.telephone && (
        <Text style={[styles.errorText, { color: errorColor }]}>
          {errors.telephone}
        </Text>
      )}

      <Text style={[styles.label, { color: colors.purple }]}>
        {t("auth.pageOne.genderLabel")}
      </Text>
      <View style={styles.genreRow}>
        {[
          {
            value: "Male",
            label: t("auth.pageOne.male"),
            icon: "male-outline",
          },
          {
            value: "Femelle",
            label: t("auth.pageOne.female"),
            icon: "female-outline",
          },
        ].map((g) => {
          const selected = formData.genre === g.value;
          return (
            <TouchableOpacity
              key={g.value}
              style={[
                styles.genrePill,
                { borderColor: colors.border, backgroundColor: inputBg },
                selected && {
                  backgroundColor: colors.purple,
                  borderColor: colors.purple,
                },
              ]}
              onPress={() => setFormData({ ...formData, genre: g.value })}
              activeOpacity={0.8}
            >
              <Ionicons
                name={g.icon}
                size={18}
                color={selected ? "#fff" : colors.purple}
              />
              <Text
                style={[
                  styles.genrePillText,
                  { color: colors.purple },
                  selected && { color: "#fff" },
                ]}
              >
                {g.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <Text style={[styles.label, { color: colors.purple }]}>
        {t("auth.pageOne.birthdateLabel")}
      </Text>
      <TouchableOpacity
        style={[
          styles.inputBox,
          { borderColor: colors.border, backgroundColor: inputBg },
          errors.dateNaissance && {
            borderColor: errorColor,
            backgroundColor: colors.surface,
          },
        ]}
        onPress={openDatePicker}
        activeOpacity={0.8}
      >
        <Ionicons
          name="calendar-outline"
          size={18}
          color={errors.dateNaissance ? errorColor : colors.purple}
        />
        <Text
          style={[
            styles.dateText,
            { color: colors.text },
            !formData.dateNaissance && {
              color: colors.purpleLight,
              fontWeight: "400",
            },
          ]}
        >
          {formatDisplayDate(formData.dateNaissance) ||
            t("auth.pageOne.selectDate")}
        </Text>
        <Ionicons name="chevron-down" size={16} color={colors.purpleLight} />
      </TouchableOpacity>
      {errors.dateNaissance && (
        <Text style={[styles.errorText, { color: errorColor }]}>
          {errors.dateNaissance}
        </Text>
      )}

      <Modal visible={showDatePicker} transparent animationType="fade">
        <View
          style={[styles.calModalOverlay, { backgroundColor: modalOverlay }]}
        >
          <View
            style={[styles.calModalCard, { backgroundColor: colors.surface }]}
          >
            <View
              style={[
                styles.calModalTopStripe,
                { backgroundColor: colors.purple },
              ]}
            />

            <View style={styles.calModalHeader}>
              <View
                style={[
                  styles.calModalIconWrap,
                  { backgroundColor: colors.purple },
                ]}
              >
                <Ionicons name="calendar" size={20} color="#fff" />
              </View>
              <Text style={[styles.calModalTitle, { color: colors.text }]}>
                {t("auth.pageOne.calendarTitle")}
              </Text>
              <Text style={[styles.calModalSubtitle, { color: colors.purple }]}>
                {tempDate
                  ? formatDisplayDate(tempDate)
                  : t("auth.pageOne.calendarSubtitle")}
              </Text>
            </View>

            {visibleMonth && (
              <CalendarQuickNav
                current={visibleMonth}
                onChange={setVisibleMonth}
                minYear={Number(minDate.split("-")[0])}
                maxYear={Number(maxDate.split("-")[0])}
              />
            )}

            {visibleMonth && (
              <Calendar
                key={visibleMonth + (isDark ? "-dark" : "-light")}
                current={visibleMonth}
                // locale={i18n.language}
                maxDate={maxDate}
                minDate={minDate}
                onDayPress={(day) => {
                  setTempDate(day.dateString);
                  setVisibleMonth(day.dateString);
                }}
                onMonthChange={(m) => setVisibleMonth(m.dateString)}
                markedDates={
                  tempDate
                    ? {
                        [tempDate]: {
                          selected: true,
                          selectedColor: colors.purple,
                        },
                      }
                    : {}
                }
                theme={{
                  backgroundColor: colors.surface,
                  calendarBackground: colors.surface,
                  textSectionTitleColor: colors.purple,
                  selectedDayBackgroundColor: colors.purple,
                  selectedDayTextColor: "#fff",
                  todayTextColor: colors.purple,
                  dayTextColor: colors.text,
                  textDisabledColor: isDark ? "#4B4560" : "#D9D2F5",
                  dotColor: colors.purple,
                  arrowColor: colors.purple,
                  monthTextColor: colors.text,
                  indicatorColor: colors.purple,
                  textDayFontWeight: "600",
                  textMonthFontWeight: "800",
                  textDayHeaderFontWeight: "700",
                  textDayFontSize: 14,
                  textMonthFontSize: 15,
                  textDayHeaderFontSize: 12,
                }}
                style={styles.calendar}
              />
            )}

            <View
              style={[styles.calModalFooter, { borderTopColor: colors.border }]}
            >
              <TouchableOpacity
                style={[styles.calModalCancelBtn, { backgroundColor: inputBg }]}
                onPress={() => setShowDatePicker(false)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.calModalCancelText,
                    { color: colors.textMuted },
                  ]}
                >
                  {t("auth.pageOne.cancel")}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.calModalConfirmBtn,
                  { backgroundColor: colors.purple },
                  !tempDate && {
                    backgroundColor: isDark ? "#3D3560" : "#D9D2F5",
                  },
                ]}
                onPress={confirmDate}
                disabled={!tempDate}
                activeOpacity={0.85}
              >
                <Ionicons name="checkmark" size={17} color="#fff" />
                <Text style={styles.calModalConfirmText}>
                  {t("auth.pageOne.confirm")}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <TouchableOpacity
        style={[
          styles.button,
          { backgroundColor: colors.purple, shadowColor: colors.purple },
          isButtonDisabled() && {
            backgroundColor: isDark ? "#3D3560" : "#D9D2F5",
            shadowOpacity: 0,
            elevation: 0,
          },
        ]}
        disabled={isButtonDisabled()}
        onPress={handleNextStep}
        activeOpacity={0.85}
      >
        <Text style={styles.buttonText}>{t("auth.pageOne.next")}</Text>
        <Ionicons name="arrow-forward" size={18} color="#fff" />
      </TouchableOpacity>
    </View>
  );
};

export default PageOneQuestionnaire;

const styles = StyleSheet.create({
  title: { fontWeight: "800", fontSize: 19, marginBottom: 2 },
  subtitle: { fontSize: 13, marginBottom: 18 },
  label: {
    marginBottom: 8,
    marginTop: 2,
    fontWeight: "700",
    fontSize: 12,
    letterSpacing: 0.3,
  },
  inputBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1.5,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 12,
  },
  input: {
    flex: 1,
    fontSize: 15,
    fontWeight: "500",
    padding: 0,
  },
  dateText: { flex: 1, fontSize: 15, fontWeight: "500" },
  calModalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  calModalCard: {
    width: "100%",
    maxWidth: 380,
    borderRadius: 26,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 12,
  },
  calModalTopStripe: { height: 5 },
  calModalHeader: {
    alignItems: "center",
    paddingTop: 18,
    paddingBottom: 14,
    paddingHorizontal: 20,
  },
  calModalIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  calModalTitle: { fontSize: 17, fontWeight: "800" },
  calModalSubtitle: {
    fontSize: 13,
    fontWeight: "600",
    marginTop: 3,
  },
  calendar: { paddingHorizontal: 8, paddingBottom: 4 },
  calModalFooter: {
    flexDirection: "row",
    gap: 10,
    padding: 16,
    borderTopWidth: 1,
  },
  calModalCancelBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  calModalCancelText: { fontWeight: "700", fontSize: 14 },
  calModalConfirmBtn: {
    flex: 1,
    flexDirection: "row",
    gap: 6,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  calModalConfirmText: { color: "#fff", fontWeight: "800", fontSize: 14 },
  genreRow: { flexDirection: "row", gap: 10, marginBottom: 14 },
  genrePill: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1.5,
    borderRadius: 14,
    paddingVertical: 12,
  },
  genrePillText: { fontWeight: "700", fontSize: 13 },
  button: {
    flexDirection: "row",
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 12,
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  buttonText: { color: "#fff", fontWeight: "800", fontSize: 15 },
  errorText: {
    fontSize: 12,
    marginTop: -6,
    marginBottom: 10,
    marginLeft: 4,
  },
});
