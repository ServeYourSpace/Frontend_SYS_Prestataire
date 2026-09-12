import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  FlatList,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";

const PURPLE = "#7C3AED";
const PURPLE_BG = "#F5F3FF";
const BORDER = "#E4DEFB";

// current: "YYYY-MM-DD" (le mois affiché par le calendrier)
// onChange: (newCurrent: string) => void
// minYear / maxYear: bornes autorisées
const CalendarQuickNav = ({ current, onChange, minYear, maxYear }) => {
  const { t } = useTranslation();
  const months = t("auth.months", { returnObjects: true });
  const monthsShort = t("auth.monthsShort", { returnObjects: true });

  const [pickerOpen, setPickerOpen] = useState(null); // "year" | "month" | null

  const [year, month] = current.split("-").map(Number); // month: 1-12

  const years = useMemo(() => {
    const arr = [];
    for (let y = maxYear; y >= minYear; y--) arr.push(y); // ordre décroissant, plus pratique
    return arr;
  }, [minYear, maxYear]);

  const jumpTo = (newYear, newMonth) => {
    const pad = (n) => String(n).padStart(2, "0");
    onChange(`${newYear}-${pad(newMonth)}-01`);
  };

  return (
    <View style={styles.navRow}>
      <TouchableOpacity
        style={styles.navPill}
        onPress={() => setPickerOpen("month")}
        activeOpacity={0.7}
      >
        <Text style={styles.navPillText}>{months[month - 1]}</Text>
        <Ionicons name="chevron-down" size={14} color={PURPLE} />
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.navPill}
        onPress={() => setPickerOpen("year")}
        activeOpacity={0.7}
      >
        <Text style={styles.navPillText}>{year}</Text>
        <Ionicons name="chevron-down" size={14} color={PURPLE} />
      </TouchableOpacity>

      <Modal visible={!!pickerOpen} transparent animationType="fade">
        <TouchableOpacity
          style={styles.pickerOverlay}
          activeOpacity={1}
          onPress={() => setPickerOpen(null)}
        >
          <View style={styles.pickerCard}>
            {pickerOpen === "year" ? (
              <FlatList
                data={years}
                keyExtractor={(y) => String(y)}
                initialScrollIndex={Math.max(0, years.indexOf(year))}
                getItemLayout={(_, i) => ({
                  length: 48,
                  offset: 48 * i,
                  index: i,
                })}
                renderItem={({ item: y }) => (
                  <TouchableOpacity
                    style={[
                      styles.pickerItem,
                      y === year && styles.pickerItemSelected,
                    ]}
                    onPress={() => {
                      jumpTo(y, month);
                      setPickerOpen(null);
                    }}
                  >
                    <Text
                      style={[
                        styles.pickerItemText,
                        y === year && styles.pickerItemTextSelected,
                      ]}
                    >
                      {y}
                    </Text>
                  </TouchableOpacity>
                )}
              />
            ) : (
              <View style={styles.monthGrid}>
                {months.map((m, i) => {
                  const mIndex = i + 1;
                  const selected = mIndex === month;
                  return (
                    <TouchableOpacity
                      key={m}
                      style={[
                        styles.monthCell,
                        selected && styles.pickerItemSelected,
                      ]}
                      onPress={() => {
                        jumpTo(year, mIndex);
                        setPickerOpen(null);
                      }}
                    >
                      <Text
                        style={[
                          styles.pickerItemText,
                          selected && styles.pickerItemTextSelected,
                        ]}
                      >
                        {monthsShort[i]}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  navRow: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 16,
    marginBottom: 4,
  },
  navPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: PURPLE_BG,
    borderWidth: 1.5,
    borderColor: BORDER,
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  navPillText: { fontWeight: "700", color: "#1a1a2e", fontSize: 13 },
  pickerOverlay: {
    flex: 1,
    backgroundColor: "rgba(10,5,30,0.55)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  pickerCard: {
    width: "100%",
    maxWidth: 320,
    maxHeight: 420,
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 12,
  },
  pickerItem: {
    height: 48,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 10,
  },
  pickerItemSelected: { backgroundColor: PURPLE },
  pickerItemText: { fontSize: 15, fontWeight: "600", color: "#1a1a2e" },
  pickerItemTextSelected: { color: "#fff" },
  monthGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  monthCell: {
    width: "30%",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: PURPLE_BG,
  },
});

export default CalendarQuickNav;
