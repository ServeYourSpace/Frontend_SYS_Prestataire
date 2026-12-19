// Petits composants partagés par les écrans de modification du compte
// (EditProfile, ChangeEmail, ChangePassword).
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export const FormHeader = ({ title, onBack, colors }) => {
  // Encoche / caméra : on descend l'en-tête de la hauteur réelle de la barre d'état
  const insets = useSafeAreaInsets();
  return (
  <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
    <TouchableOpacity
      onPress={onBack}
      style={[styles.backBtn, { backgroundColor: colors.surface }]}
      activeOpacity={0.8}
      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
    >
      <Ionicons name="chevron-back" size={20} color={colors.text} />
    </TouchableOpacity>
    <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
    <View style={{ width: 38 }} />
  </View>
  );
};

export const FormField = ({ label, icon, colors, secure, ...inputProps }) => {
  const [hidden, setHidden] = useState(true);
  return (
    <View style={styles.field}>
      <Text style={[styles.label, { color: colors.textSecondary }]}>
        {label}
      </Text>
      <View
        style={[
          styles.inputWrap,
          { backgroundColor: colors.surface, borderColor: colors.border },
          inputProps.editable === false && { opacity: 0.6 },
        ]}
      >
        <Ionicons name={icon} size={17} color={colors.purple} />
        <TextInput
          style={[styles.input, { color: colors.text }]}
          placeholderTextColor={colors.textMuted}
          secureTextEntry={secure && hidden}
          autoCapitalize={secure ? "none" : inputProps.autoCapitalize}
          {...inputProps}
        />
        {secure && (
          <TouchableOpacity onPress={() => setHidden((h) => !h)}>
            <Ionicons
              name={hidden ? "eye-outline" : "eye-off-outline"}
              size={18}
              color={colors.textSecondary}
            />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

export const PrimaryButton = ({ label, onPress, loading, colors, icon }) => (
  <TouchableOpacity
    style={[
      styles.btn,
      { backgroundColor: colors.purple, opacity: loading ? 0.7 : 1 },
    ]}
    activeOpacity={0.85}
    onPress={onPress}
    disabled={loading}
  >
    {loading ? (
      <ActivityIndicator color="#fff" />
    ) : (
      <Ionicons name={icon ?? "checkmark"} size={18} color="#fff" />
    )}
    <Text style={styles.btnText}>{label}</Text>
  </TouchableOpacity>
);

export const ErrorText = ({ message }) =>
  message ? <Text style={styles.error}>{message}</Text> : null;

// Ligne cliquable « E-mail : x  ›  Modifier »
export const LinkRow = ({ icon, label, value, onPress, colors }) => (
  <TouchableOpacity
    activeOpacity={0.7}
    onPress={onPress}
    style={[
      styles.linkRow,
      { backgroundColor: colors.surface, borderColor: colors.border },
    ]}
  >
    <View style={[styles.linkIcon, { backgroundColor: colors.surfaceAlt }]}>
      <Ionicons name={icon} size={17} color={colors.purple} />
    </View>
    <View style={{ flex: 1 }}>
      <Text style={[styles.linkLabel, { color: colors.text }]}>{label}</Text>
      {value ? (
        <Text
          style={[styles.linkValue, { color: colors.textSecondary }]}
          numberOfLines={1}
        >
          {value}
        </Text>
      ) : null}
    </View>
    <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
  </TouchableOpacity>
);

export const formStyles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 16, paddingBottom: 40 },
  section: { fontSize: 12.5, fontWeight: "700", marginBottom: 8, marginTop: 8 },
  hint: { fontSize: 12.5, lineHeight: 18, marginBottom: 16 },
});

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontSize: 17, fontWeight: "800" },
  field: { marginBottom: 14 },
  label: { fontSize: 12.5, fontWeight: "700", marginBottom: 6 },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 48,
  },
  input: { flex: 1, fontSize: 14.5 },
  btn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 50,
    borderRadius: 16,
    marginTop: 8,
  },
  btnText: { color: "#fff", fontSize: 15, fontWeight: "800" },
  error: {
    color: "#EF4444",
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 10,
  },
  linkRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
  },
  linkIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  linkLabel: { fontSize: 14.5, fontWeight: "700" },
  linkValue: { fontSize: 12.5, marginTop: 1 },
});
