import React, { useState, useEffect } from "react";
import {
  View,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Text,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useDispatch, useSelector } from "react-redux";
import { searchPlaces } from "../Features/location/locationSlice";

export default function PositionSelector({ onSelectLocation, onOpenMap }) {
  const [query, setQuery] = useState("");
  const dispatch = useDispatch();
  const { searchResults = [], isLoading } = useSelector(
    (state) => state.localisation
  );
  //   console.log(searchResults);

  // Debounce pour recherche dynamique
  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      if (query.length >= 1) {
        // dès 1 lettre
        dispatch(searchPlaces(query));
      }
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [query]);

  return (
    <View>
      <View style={styles.container}>
        <Ionicons name="navigate-outline" size={18} color="#6c3af0" />
        <TextInput
          placeholder="Où êtes-vous ?"
          value={query}
          onChangeText={setQuery}
          style={styles.input}
        />
        <TouchableOpacity style={styles.button} onPress={onOpenMap}>
          <Text style={styles.buttonText}>Carte</Text>
        </TouchableOpacity>
      </View>

      {isLoading && (
        <ActivityIndicator style={{ margin: 10 }} color="#6c3af0" />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderColor: "#6c3af0",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  input: { flex: 1, marginLeft: 10, color: "#333" },
  button: {
    backgroundColor: "#ede3ff",
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  buttonText: { color: "#6c3af0", fontWeight: "600" },
  resultItem: {
    padding: 10,
    borderBottomWidth: 1,
    borderColor: "#ddd",
    backgroundColor: "#fff",
  },
});
