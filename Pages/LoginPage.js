import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useDispatch, useSelector } from "react-redux";
import { loginUser, setNormalLogin } from "../Features/user/userSlice";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { showError, showSuccess } from "../utils/toast";
import SYS from "../assets/images/SYS.png";

const LoginPage = ({ navigation }) => {
  const dispatch = useDispatch();
  const { isLoading } = useSelector((state) => state.user);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async () => {
    if (!email || !password) {
      showError("Champs requis", "Veuillez remplir tous les champs.");
      return;
    }

    const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;
    if (!emailRegex.test(email)) {
      showError("Email invalide", "Veuillez entrer une adresse email valide.");
      return;
    }

    dispatch(setNormalLogin());

    try {
      const response = await dispatch(
        loginUser({ email, motDePasse: password }),
      ).unwrap();

      // 🔹 Backend Spring renvoie seulement accessToken si tout va bien
      const { accessToken } = response;

      if (!accessToken) {
        showError("Erreur serveur", "Aucun token reçu.");
        return;
      }

      await AsyncStorage.setItem("isLoggedIn", "true");
      await AsyncStorage.setItem("token", accessToken);
      await AsyncStorage.setItem("email", email);

      showSuccess("Connexion réussie", "Bienvenue sur serveyourspace");

      setTimeout(() => {
        // navigation.replace("DashboardMain"); // the main after having services
        navigation.replace("Dashboard"); // before having services
      }, 800);
    } catch (err) {
      // 🔹 Ici err est exactement ce que tu as passé à rejectWithValue
      const message = err || "Erreur de connexion, veuillez réessayer.";

      // 🔹 Si tu veux, tu peux parser le message pour 401/402
      if (message.includes("Compte n'existe pas")) {
        showError("Compte inexistant", message);
      } else if (message.includes("Mot de passe incorrect")) {
        showError("Mot de passe incorrect", message);
      } else {
        showError("Erreur de connexion", message);
      }
    }
  };
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <Text style={styles.title}>Log IN</Text>

      <View style={styles.whiteContainer}>
        {/* <Text style={styles.logo}>
          <Text style={{ fontWeight: "bold" }}>Serve</Text>
          <Text style={{ color: "#5E17EB", fontWeight: "bold" }}>You</Text>
          <Text style={{ fontWeight: "bold" }}>Space</Text>
        </Text> */}
        <Image source={SYS} style={styles.logo} resizeMode="contain" />

        <Text style={styles.loginText}>Login</Text>

        {/* Email Input */}
        <View style={styles.inputContainer}>
          <Ionicons name="mail-outline" size={20} color="#5E17EB" />
          <TextInput
            placeholder="Email"
            placeholderTextColor="#aaa"
            value={email}
            onChangeText={setEmail}
            style={styles.input}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>

        {/* Password Input */}
        <View style={styles.inputContainer}>
          <Ionicons name="lock-closed-outline" size={20} color="#5E17EB" />
          <TextInput
            placeholder="Mot de passe"
            placeholderTextColor="#aaa"
            secureTextEntry={!showPassword}
            value={password}
            onChangeText={setPassword}
            style={styles.input}
          />
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
            <Ionicons
              name={showPassword ? "eye-outline" : "eye-off-outline"}
              size={20}
              color="#5E17EB"
            />
          </TouchableOpacity>
        </View>

        {/* Error Message */}
        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        {/* Forgot Password */}
        <TouchableOpacity>
          <Text style={styles.forgotPassword}>Mot de passe oublié ?</Text>
        </TouchableOpacity>

        {/* Login Button */}
        <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
          <Text style={styles.loginText}>
            {isLoading ? "Connexion..." : "Se connecter"}
          </Text>
        </TouchableOpacity>

        {/* Sign Up Link */}
        <Text style={styles.signInText}>
          Vous n'avez pas de compte ?{" "}
          <Text
            style={{ color: "#5E17EB", fontWeight: "bold" }}
            onPress={() => navigation.navigate("Register")}
          >
            S'inscrire
          </Text>
        </Text>

        {/* Footer */}
        <Text style={styles.footer}>© ServeYourSpace 2025</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#5E17EB",
    alignItems: "center",
    justifyContent: "flex-end",
  },
  whiteContainer: {
    backgroundColor: "#FFF",
    width: "100%",
    height: "80%",
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingHorizontal: 20,
    paddingTop: 40,
    alignItems: "center",
    elevation: 10,
  },
  title: {
    position: "absolute",
    top: 0,
    left: 0,
    marginLeft: "8%",
    marginTop: "25%",
    color: "#FFF",
    fontWeight: "bold",
    fontSize: 28,
  },
  logo: {
    width: 140,
    height: 140,
    marginBottom: 15,
    transform: [{ scale: 3 }],
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#5E17EB",
    borderRadius: 10,
    paddingHorizontal: 15,
    width: "100%",
    height: 50,
    marginBottom: 15,
  },
  input: {
    flex: 1,
    height: "100%",
    color: "#333",
    marginLeft: 10,
  },
  errorText: {
    color: "red",
    marginBottom: 10,
    fontWeight: "bold",
  },
  forgotPassword: {
    alignSelf: "flex-end",
    color: "#5E17EB",
    marginBottom: 20,
  },
  loginButton: {
    backgroundColor: "#5E17EB",
    paddingVertical: 15,
    width: "100%",
    alignItems: "center",
    borderRadius: 10,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
  },
  loginText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  signInText: {
    marginTop: 10,
    color: "#5E17EB",
  },
  footer: {
    marginTop: "auto",
    color: "#aaa",
    fontSize: 13,
    textAlign: "center",
    padding: 10,
  },
});

export default LoginPage;
